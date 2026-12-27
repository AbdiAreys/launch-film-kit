// Flash and glitch detection from 160x90 grey frames: WCAG 2.3.1 opposing luminance changes over at least a quarter of
// the frame, and tiny one-to-three frame shots that are not a montage. Pure functions, easy to feed made-up frames.

const round = (n, d = 3) => Math.round(n * 10 ** d) / 10 ** d;

/** Times where the mean brightness turns round, when it moved at least `swing` (of 255) since the last turn. */
const turns = (frames, fps, swing) => {
  const mean = frames.map((f) => f.reduce((s, v) => s + v, 0) / f.length);
  const out = [];
  let low = mean[0];
  let high = mean[0];
  let way = 0;
  mean.forEach((v, i) => {
    low = Math.min(low, v);
    high = Math.max(high, v);
    const next = way >= 0 && high - v >= swing ? -1 : way <= 0 && v - low >= swing ? 1 : 0;
    if (!next) return;
    out.push(i / fps);
    way = next;
    low = v;
    high = v;
  });
  return out;
};

/**
 * Opposing changes of 10% or more of full scale, on a quarter or more of the frame, where the darker image is under
 * 0.8 relative luminance. Each pair of opposing changes is one flash. More than three flashes inside any one second is
 * an error. Grain, and a camera that slides over a pattern, brighten as many pixels as they darken and are not flashes:
 * each sixteenth of the frame counts only when its changes go at least two to one the same way. A whole picture that
 * pulses by less than 10% is a warning: it is under the limit and still looks like a fault.
 */
export const detectFlashes = (frames, {fps = 30, width = 160, height = 90, area = 0.25} = {}) => {
  const pixels = width * height;
  const minChange = 0.1 * 255;
  const darkMax = 0.8 * 255;
  const transitions = [];
  for (let i = 1; i < frames.length; i++) {
    const [prev, cur] = [frames[i - 1], frames[i]];
    const ups = new Uint32Array(16);
    const downs = new Uint32Array(16);
    for (let p = 0; p < pixels; p++) {
      const diff = cur[p] - prev[p];
      if (Math.abs(diff) >= minChange - 1e-9 && Math.min(prev[p], cur[p]) < darkMax - 1e-9) {
        const part = Math.floor((Math.floor(p / width) * 4) / height) * 4 + Math.floor(((p % width) * 4) / width);
        if (diff > 0) ups[part]++;
        else downs[part]++;
      }
    }
    let up = 0;
    let down = 0;
    for (let k = 0; k < 16; k++) {
      if (ups[k] >= 2 * downs[k]) up += ups[k];
      else if (downs[k] >= 2 * ups[k]) down += downs[k];
    }
    const share = Math.max(up, down) / pixels;
    if (share >= area - 1e-9) {
      transitions.push({frame: i, time: round(i / fps), direction: up >= down ? 1 : -1});
    }
  }
  const flashes = [];
  let pending = null;
  for (const tr of transitions) {
    if (!pending) pending = tr;
    else if (tr.direction === -pending.direction) {
      flashes.push({from: pending.time, to: tr.time});
      pending = null;
    } else {
      pending = tr;
    }
  }
  // each place in the film that flashes too fast, not only the first
  const bad = [];
  for (let i = 0, j = 0; i < flashes.length; i++) {
    while (flashes[i].to - flashes[j].to > 1 + 1e-9) j++;
    const count = i - j + 1;
    if (count <= 3) continue;
    const last = bad.at(-1);
    if (last && flashes[i].to - last.until <= 1 + 1e-9) Object.assign(last, {until: flashes[i].to, count: Math.max(last.count, count)});
    else bad.push({time: flashes[i].to, until: flashes[i].to, count});
  }
  const findings = bad.map(({time, count}) => ({
    level: 'error',
    time,
    rule: 'flash',
    msg: `${count} flashes in one second (WCAG 2.3.1 allows at most three).`,
  }));
  if (!findings.length && frames.length) {
    const t = turns(frames, fps, 0.02 * 255);
    const at = t.findIndex((x, i) => i >= 8 && x - t[i - 8] <= 1 + 1e-9);
    if (at >= 0) {
      findings.push({
        level: 'warn',
        time: round(t[at - 8]),
        rule: 'pulse',
        msg: 'The whole picture gets brighter and darker more than four times in one second; it looks like a fault. Move the light across the picture instead.',
      });
    }
  }
  return {transitions, flashes, findings};
};

/** A frame's flat ground: the brightness that half or more of its pixels sit within 12 of, or null for a picture. */
export const groundOf = (frame) => {
  const hist = new Uint32Array(256);
  for (const v of frame) hist[v]++;
  let best = 0;
  let at = 0;
  for (let c = 0; c < 256; c++) {
    let n = 0;
    for (let v = Math.max(0, c - 12); v <= Math.min(255, c + 12); v++) n += hist[v];
    if (n > best) [best, at] = [n, c];
  }
  return best >= frame.length / 2 ? at : null;
};

/**
 * Card runs: three or more shots in a row, each under `maxShot` seconds, each a card on a flat ground, and the ground
 * jumping by `step` (of 255) or more at every cut. Slamming a run of full-screen cards on new grounds reads as a slide
 * deck and looks cheap. One number on one ground, or the numbers inside the picture that proves them.
 */
export const cardRunFindings = (frames, cuts, fps, {maxShot = 1.2, step = 40, run = 3} = {}) => {
  const duration = frames.length / fps;
  const edges = [0, ...cuts.filter((t) => t > 0 && t < duration), duration];
  const shots = edges.slice(1).map((to, i) => {
    const from = edges[i];
    const mid = Math.min(frames.length - 1, Math.floor(((from + to) / 2) * fps));
    return {from, to, ground: to - from <= maxShot + 1e-9 ? groundOf(frames[mid]) : null};
  });
  const out = [];
  let start = 0;
  for (let i = 1; i <= shots.length; i++) {
    const [a, b] = [shots[i - 1], shots[i]];
    const joined = b && a.ground !== null && b.ground !== null && Math.abs(a.ground - b.ground) >= step;
    if (joined) continue;
    const n = i - start;
    if (n >= run && shots[start].ground !== null) {
      out.push({
        level: 'warn',
        time: round(shots[start].from),
        rule: 'card-run',
        msg: `${n} full-screen cards in a row, each on a new flat ground, ${(shots[i - 1].to - shots[start].from).toFixed(1)} s in all: it reads as a slide deck. Keep one ground and state one number, or put the numbers in the picture that proves them.`,
      });
    }
    start = i;
  }
  return out;
};

/**
 * Glitch shots: a picture change (mean frame difference over 12 of 255) followed by another 1 to 3 frames later at 30
 * fps, unless the changes are part of a run of three or more quick cuts (a montage).
 */
export const glitchFindings = (diffs, fps, threshold = 12) => {
  const changes = [];
  for (let i = 1; i < diffs.length; i++) if (diffs[i] > threshold + 1e-9) changes.push(i);
  const quick = (a, b) => {
    const eq = ((b - a) * 30) / fps;
    return eq >= 1 - 1e-9 && eq <= 3 + 1e-9;
  };
  const runs = [];
  let run = changes.length ? [changes[0]] : [];
  for (let i = 1; i < changes.length; i++) {
    if (quick(changes[i - 1], changes[i])) run.push(changes[i]);
    else {
      runs.push(run);
      run = [changes[i]];
    }
  }
  if (run.length) runs.push(run);
  const out = [];
  for (const r of runs) {
    if (r.length !== 2) continue;
    const [a, b] = r;
    const after = diffs[b + 1] ?? 0;
    if (after > diffs[b] * 0.5) continue; // a fast pan or scroll keeps moving; a glitch shot stops
    const eq = ((b - a) * 30) / fps;
    out.push({
      level: 'warn',
      time: round(a / fps),
      rule: 'glitch',
      msg: `A ${b - a}-frame shot changes the picture twice ${eq.toFixed(1)} frames apart at 30 fps; it looks like a glitch, not a cut.`,
    });
  }
  return out;
};
