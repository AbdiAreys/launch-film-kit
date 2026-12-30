// What the picture checks measure on small frames (raw 8-bit RGB, w x h). Ideas ported from the one-off scripts this
// replaces: onsets (does a tile change when something should happen), satscan (did a fill load), and a plain
// "are these two frames the same picture".

const gray = (rgb) => {
  const out = new Float32Array(rgb.length / 3);
  for (let i = 0; i < out.length; i++) out[i] = 0.299 * rgb[i * 3] + 0.587 * rgb[i * 3 + 1] + 0.114 * rgb[i * 3 + 2];
  return out;
};

/** The largest mean absolute difference, in 0..255, between the same tile of two frames (tiles x tiles of them). A
 * word landing or a card sliding in lights up a tile; a frame that did not change anywhere scores near 0. */
export const maxTileDiff = (a, b, w, h, tiles = 8) => {
  const [ga, gb] = [gray(a), gray(b)];
  const [tw, th] = [Math.floor(w / tiles), Math.floor(h / tiles)];
  let worst = 0;
  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      let sum = 0;
      for (let y = ty * th; y < (ty + 1) * th; y++) for (let x = tx * tw; x < (tx + 1) * tw; x++) sum += Math.abs(ga[y * w + x] - gb[y * w + x]);
      worst = Math.max(worst, sum / (tw * th));
    }
  }
  return worst;
};

export const meanAbsDiff = (a, b) => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
  return sum / a.length;
};

/** Spread of brightness over the frame: 0 for one flat colour. */
export const lumaStd = (rgb) => {
  const g = gray(rgb);
  const mean = g.reduce((s, v) => s + v, 0) / g.length;
  return Math.sqrt(g.reduce((s, v) => s + (v - mean) ** 2, 0) / g.length);
};

/** Mean of (max - min) over R, G and B: how coloured the frame is. A fill that failed to load drops it to 0. */
export const saturation = (rgb) => {
  let sum = 0;
  for (let i = 0; i < rgb.length; i += 3) sum += Math.max(rgb[i], rgb[i + 1], rgb[i + 2]) - Math.min(rgb[i], rgb[i + 1], rgb[i + 2]);
  return sum / (rgb.length / 3);
};

const CONTINUOUS = new Set(['carry', 'seam', 'bands', 'front', 'pixels']);
/** The picture findings for a set of small frames. `frame(n)` gives the RGB bytes of film frame n (clamped). */
export const pictureFindings = ({events, shots, total, frame, size: [w, h]}) => {
  const out = [];
  const clamp = (n) => Math.max(0, Math.min(total - 1, n));
  for (const [name, at] of Object.entries(events)) {
    const [before, after] = [frame(clamp(at - 2)), frame(clamp(at + 2))];
    if (maxTileDiff(before, after, w, h) < 1.5) out.push({level: 'warn', msg: `Nothing changes on screen around ${name} (frame ${at}). Fine for a sound-only event; otherwise the picture is not doing what the sound will.`});
    const [s0, s1] = [saturation(before), saturation(after)];
    if (s0 > 8 && s1 < s0 * 0.15 && lumaStd(after) < 6) out.push({level: 'warn', msg: `The picture goes grey and flat at ${name} (frame ${at}): a fill or image may not have loaded.`});
  }
  const list = Object.entries(shots).sort((a, b) => a[1].from - b[1].from);
  list.forEach(([id, s], i) => {
    const mid = clamp(Math.floor((s.from + s.to) / 2));
    if (lumaStd(frame(mid)) < 0.5) out.push({level: 'error', msg: `Shot "${id}" is one flat colour in the middle (frame ${mid}). Something did not load, or nothing is drawn.`});
    const next = list[i + 1];
    if (!next) return;
    // a carry or a handoff starts on the picture it takes over, so the two sides of the cut are meant to match
    if (!CONTINUOUS.has(next[1].join?.how) && meanAbsDiff(frame(clamp(s.to - 1)), frame(clamp(next[1].from))) < 2) out.push({level: 'warn', msg: `The cut from "${id}" to "${next[0]}" (frame ${s.to}) changes almost nothing.`});
    else if (meanAbsDiff(frame(mid), frame(clamp(Math.floor((next[1].from + next[1].to) / 2)))) < 4) out.push({level: 'warn', msg: `"${id}" and "${next[0]}" look the same in the middle: two shots in a row should not.`});
  });
  return out;
};

/** Every film frame pictureFindings will ask for, so they can all be rendered first. */
/** Words that sit wrong and stay there. `reads` is [{f, words}] in frame order, from src/engine/words.ts. A fault counts when the same
 * words have it on three readings in a row and have hardly moved: a line on its way in or out, and a join passing over it, are left alone.
 * Words that are on the frame twice are one line cut into strips on purpose. */
export const wordFindings = (reads, near = 16) => {
  const same = (a, b) => a.text === b.text && a.box.every((v, k) => Math.abs(v - b.box[k]) <= near);
  const out = new Map();
  for (let i = 2; i < reads.length; i++) {
    for (const w of reads[i].words) {
      if (reads[i].words.filter((x) => x.text === w.text).length > 1) continue;
      const before = [reads[i - 2], reads[i - 1]].map((r) => r.words.find((b) => same(b, w)));
      for (const fault of w.faults) {
        if (!before.every((b) => b?.faults.includes(fault))) continue;
        const key = `${w.text}|${fault}`;
        if (!out.has(key)) out.set(key, {text: w.text, fault, from: reads[i - 2].f});
        out.get(key).to = reads[i].f;
      }
    }
  }
  return [...out.values()].map((x) => ({level: 'warn', msg: `"${x.text}" ${x.fault} (frames ${x.from} to ${x.to}). Look at frame ${x.from + 10} at full size.`}));
};

/** How many words somebody has in front of them. `reads` as above. Half of Press has two words on screen or fewer and half of Moons four; a film that was called sloppy had nineteen. */
export const crowdFindings = (reads, most = 10) => {
  const counts = reads.map((r) => ({f: r.f, n: r.words.reduce((sum, w) => sum + w.text.split(/\s+/).filter(Boolean).length, 0)}));
  if (!counts.length) return [];
  const sorted = [...counts].sort((a, b) => a.n - b.n);
  const half = sorted[Math.floor((sorted.length - 1) / 2)].n;
  if (half <= most) return [];
  const worst = sorted.at(-1);
  return [{level: 'warn', msg: `For half of the film there are ${half} words or more on screen at once (${worst.n} at frame ${worst.f}). That is a page to read, not a picture. One sentence at a time, and let the picture do the rest (docs/pictures/explain.md).`}];
};

export const pictureFrames = ({events, shots, total}) => {
  const clamp = (n) => Math.max(0, Math.min(total - 1, n));
  const set = new Set();
  for (const at of Object.values(events)) [at - 2, at + 2].forEach((n) => set.add(clamp(n)));
  for (const s of Object.values(shots)) [s.from, s.to - 1, Math.floor((s.from + s.to) / 2)].forEach((n) => set.add(clamp(n)));
  return [...set].sort((a, b) => a - b);
};
