// Plant technical faults in a copy of a film so an impartial reviewer can be tested on whether they notice them.
// The choices are pure (given a rand function), the ffmpeg graph is pure, and only plant() runs ffmpeg.
import path from 'node:path';
import {ensureDir, ffmpegOk} from '../study/lib.mjs';

export const PLANTS = {
  block: {area: 'picture', seconds: 0.9, accept: ['covered', 'flash', 'cut-off', 'broken', 'jump']},
  hold: {area: 'picture', seconds: 0.7, accept: ['frozen', 'jump']},
  flash: {area: 'picture', seconds: 0.1, accept: ['flash', 'jump', 'covered', 'broken']},
  dropout: {area: 'sound', seconds: 0.45, accept: ['sound-missing', 'sound-wrong']},
  buzz: {area: 'sound', seconds: 0.25, accept: ['sound-wrong', 'sound-loud']},
};

const EDGE_START = 1.5;
const EDGE_END = 3;
const GAP = 2.5;
const GRID = 0.1;
const MIN_DURATION = 14;
const CUT_REACH = 0.6;
const SOURCE_GAP = 6;

const clean = (n) => Math.round(n * 1e6) / 1e6;
const fmt = (n) => String(Number(Number(n).toFixed(6)));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const round3 = (v) => Math.round(v * 1000) / 1000;

const median = (values) => {
  if (!values || !values.length) return 0;
  const s = Array.from(values, Number).sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

const meanSlice = (values, from, to) => {
  const n = values.length;
  const a = clamp(from, 0, n);
  const b = clamp(to, a, n);
  if (b <= a) return 0;
  let sum = 0;
  for (let i = a; i < b; i++) sum += values[i];
  return sum / (b - a);
};

const motionMean = (motion, from, to, fps) => {
  const a = Math.round(from * fps);
  const b = Math.round(to * fps);
  return meanSlice(motion, a, b);
};

const rmsMean = (rms, rmsStep, from, to) => {
  if (!rms.length || !(rmsStep > 0)) return 0;
  const a = Math.floor(from / rmsStep);
  const b = Math.ceil(to / rmsStep);
  return meanSlice(rms, a, b);
};

const hasCutNear = (cuts, from, to) => cuts.some((c) => c >= from - CUT_REACH && c <= to + CUT_REACH);

const gridStarts = (duration, seconds) => {
  const maxStart = duration - EDGE_END - seconds;
  const out = [];
  if (maxStart < EDGE_START) return out;
  const steps = Math.floor((maxStart - EDGE_START) / GRID + 1e-9);
  for (let k = 0; k <= steps; k++) out.push(clean(EDGE_START + k * GRID));
  return out;
};

const gapOk = (a, b) => {
  if (a.to <= b.from) return b.from - a.to >= GAP;
  if (b.to <= a.from) return a.from - b.to >= GAP;
  return false;
};

const pickSource = (from, to, duration, rnd) => {
  const maxT = Math.max(0, duration - PLANTS.flash.seconds);
  const leftHi = from - SOURCE_GAP;
  const rightLo = to + SOURCE_GAP;
  const ranges = [];
  if (leftHi >= 0) ranges.push([0, leftHi]);
  if (rightLo <= maxT) ranges.push([rightLo, maxT]);
  if (ranges.length) {
    const total = ranges.reduce((sum, [a, b]) => sum + Math.max(0, b - a), 0);
    if (total <= 0) return ranges[0][0];
    let pick = rnd() * total;
    for (const [a, b] of ranges) {
      const len = Math.max(0, b - a);
      if (pick <= len) return a + pick;
      pick -= len;
    }
    return ranges[ranges.length - 1][1];
  }
  // The film is too short for a full 6 s gap: use the farthest end of the film instead.
  const leftDist = from;
  const rightDist = Math.max(0, maxT - to);
  return leftDist >= rightDist ? 0 : maxT;
};

/**
 * Pick the plants for a film or a stretch of one: the `types` asked for, or a block, one of hold or flash, and with sound one of dropout or buzz.
 * Starts live on a 0.1 s grid and are rounded to whole frames. If a type's last rule (motion, cut distance or
 * loudness) leaves no valid start, only that rule is dropped; edges and spacing always hold.
 */
export function choosePlants({
  duration,
  fps,
  motion = [],
  cuts = [],
  rms = [],
  rmsStep = 0.05,
  hasAudio = false,
  types: wanted,
  rand = Math.random,
} = {}) {
  if (!(duration >= MIN_DURATION)) {
    throw new Error('The film is too short to plant faults: it must be at least 14 seconds long.');
  }
  if (!(fps > 0)) throw new Error('The film needs a positive frame rate to plant faults.');

  const rnd = () => {
    const v = Number(rand());
    return Number.isFinite(v) ? clamp(v, 0, 1) : 0;
  };
  const shuffle = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.min(i, Math.max(0, Math.floor(rnd() * (i + 1))));
      const t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  };

  const types = wanted ? [...wanted] : ['block', rnd() < 0.5 ? 'hold' : 'flash'];
  if (!wanted && hasAudio) types.push(rnd() < 0.5 ? 'dropout' : 'buzz');

  const motionMed = median(motion);
  const rmsMed = median(rms);

  const specs = types.map((type) => {
    const def = PLANTS[type];
    const all = [];
    for (const x of gridStarts(duration, def.seconds)) {
      const from = Math.round(x * fps) / fps;
      const to = Math.round((from + def.seconds) * fps) / fps;
      if (from < EDGE_START || to > duration - EDGE_END) continue;
      all.push({from, to});
    }
    let rule = null;
    if (type === 'hold') rule = (o) => motionMean(motion, o.from, o.to, fps) >= motionMed;
    else if (type === 'block' || type === 'flash') rule = (o) => !hasCutNear(cuts, o.from, o.to);
    else if (type === 'dropout') rule = (o) => rmsMean(rms, rmsStep, o.from, o.to) >= rmsMed;
    const primary = rule ? all.filter(rule) : all;
    return {type, all, primary};
  });

  const search = (lists) => {
    const chosen = new Array(lists.length);
    const fits = (opt, count) => {
      for (let j = 0; j < count; j++) if (!gapOk(chosen[j], opt)) return false;
      return true;
    };
    const go = (i) => {
      if (i === lists.length) return true;
      const opts = shuffle(lists[i].filter((o) => fits(o, i)));
      for (const o of opts) {
        chosen[i] = o;
        if (go(i + 1)) return true;
      }
      chosen[i] = undefined;
      return false;
    };
    return go(0) ? chosen.slice() : null;
  };

  // Try keeping every last rule, then relaxing as few of them as possible.
  const masks = [];
  for (let mask = 0; mask < 1 << specs.length; mask++) masks.push(mask);
  const pop = (m) => {
    let n = 0;
    while (m) {
      n += m & 1;
      m >>= 1;
    }
    return n;
  };
  masks.sort((a, b) => pop(a) - pop(b) || a - b);

  let chosen = null;
  for (const mask of masks) {
    const lists = specs.map((s, i) => ((mask >> i) & 1 ? s.all : s.primary));
    chosen = search(lists);
    if (chosen) break;
  }
  if (!chosen) {
    throw new Error('No room for the plants: the film is too short for the spacing they need.');
  }

  const plants = specs.map((s, i) => ({
    type: s.type,
    area: PLANTS[s.type].area,
    from: chosen[i].from,
    to: chosen[i].to,
  }));

  for (const p of plants) {
    if (p.type === 'block') {
      const x = clamp(round3(0.15 + rnd() * 0.4), 0.15, 0.55);
      const y = clamp(round3(0.15 + rnd() * 0.45), 0.15, 0.6);
      p.box = {x, y, w: 0.3, h: 0.22};
    } else if (p.type === 'flash') {
      p.source = pickSource(p.from, p.to, duration, rnd);
    }
  }
  plants.sort((a, b) => a.from - b.from);
  return plants;
}

/** Build the ffmpeg filter_complex that applies plants, plus how many -i copies of the source it needs. */
export function plantGraph(plants, {width, height, fps, duration, hasAudio = false}) {
  const list = Array.isArray(plants) ? plants : [];
  const freezes = list.filter((p) => p.type === 'hold' || p.type === 'flash');
  const blocks = list.filter((p) => p.type === 'block');
  const dropouts = list.filter((p) => p.type === 'dropout');
  const buzzes = list.filter((p) => p.type === 'buzz');
  const inputs = 1 + freezes.length;
  const parts = [];

  for (let i = 0; i < inputs; i++) {
    parts.push(`[${i}:v]fps=${fmt(fps)},scale=${width}:${height},setsar=1[s${i}]`);
  }

  let cur = '[s0]';
  let n = 0;
  for (let j = 0; j < freezes.length; j++) {
    const p = freezes[j];
    const first = Math.round(p.from * fps);
    const last = Math.max(first, Math.round(p.to * fps) - 1);
    let replace = first;
    if (p.type === 'flash') {
      const maxFrame = Math.max(0, Math.round(duration * fps) - 1);
      replace = clamp(Math.round((p.source ?? 0) * fps), 0, maxFrame);
    }
    const out = `[x${n++}]`;
    parts.push(`${cur}[s${j + 1}]freezeframes=first=${first}:last=${last}:replace=${replace}${out}`);
    cur = out;
  }

  for (const p of blocks) {
    const b = p.box ?? {x: 0.3, y: 0.3, w: 0.3, h: 0.22};
    const x = Math.round(b.x * width);
    const y = Math.round(b.y * height);
    const w = Math.max(1, Math.round(b.w * width));
    const h = Math.max(1, Math.round(b.h * height));
    const out = `[x${n++}]`;
    parts.push(
      `${cur}drawbox=x=${x}:y=${y}:w=${w}:h=${h}:color=0x8a8a8a:t=fill:enable='between(t,${fmt(p.from)},${fmt(p.to)})'${out}`,
    );
    cur = out;
  }
  parts.push(`${cur}null[v]`);

  if (hasAudio) {
    let acur = '[abase]';
    parts.push(`[0:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo${acur}`);
    dropouts.forEach((p, i) => {
      const out = `[ad${i}]`;
      parts.push(`${acur}volume=0:enable='between(t,${fmt(p.from)},${fmt(p.to)})'${out}`);
      acur = out;
    });
    const mix = [acur];
    buzzes.forEach((p, i) => {
      const out = `[bz${i}]`;
      const expr = `0.25*sgn(sin(2*PI*220*t))*between(t,${fmt(p.from)},${fmt(p.to)})`;
      parts.push(`aevalsrc='${expr}':d=${fmt(duration)}:s=48000,pan=stereo|c0=c0|c1=c0${out}`);
      mix.push(out);
    });
    if (buzzes.length) parts.push(`${mix.join('')}amix=inputs=${mix.length}:normalize=0[a]`);
    else parts.push(`${acur}anull[a]`);
  }

  return {filterComplex: parts.join(';'), inputs};
}

/** Apply plants to file and write out. Returns out. */
export async function plant(file, out, plants, {width, height, fps, duration, hasAudio = false}) {
  ensureDir(path.dirname(out));
  const graph = plantGraph(plants, {width, height, fps, duration, hasAudio});
  const args = ['-y'];
  for (let i = 0; i < graph.inputs; i++) args.push('-i', file);
  args.push('-filter_complex', graph.filterComplex, '-map', '[v]');
  if (hasAudio) args.push('-map', '[a]', '-c:a', 'aac', '-b:a', '160k');
  else args.push('-an');
  args.push(
    '-c:v', 'libx264',
    '-preset', 'veryfast',
    '-crf', '20',
    '-pix_fmt', 'yuv420p',
    '-r', fmt(fps),
    '-movflags', '+faststart',
    '-map_metadata', '-1',
    '-t', fmt(duration),
    out,
  );
  await ffmpegOk(args, 'plant');
  return out;
}

/** Match reviewer findings to plants. A plant can swallow several findings; unmatched findings stay in order. */
export function matchPlants(plants, findings, {slack = 1} = {}) {
  const list = Array.isArray(plants) ? plants : [];
  const hits = list.map(() => false);
  const rest = [];
  for (const f of findings || []) {
    let matched = false;
    list.forEach((p, i) => {
      const accept = PLANTS[p.type]?.accept ?? p.accept ?? [];
      if (f.kind == null || !accept.includes(f.kind)) return;
      if (typeof f.t !== 'number') return;
      if (f.t >= p.from - slack && f.t <= p.to + slack) {
        hits[i] = true;
        matched = true;
      }
    });
    if (!matched) rest.push(f);
  }
  return {
    found: list.filter((_, i) => hits[i]),
    missed: list.filter((_, i) => !hits[i]),
    rest,
  };
}

/** Whether a reviewer can be trusted for each area: they used the sense and found at least half the plants there. */
export function trusted({found = [], missed = []} = {}, {saw = false, heard = false} = {}) {
  const areaOf = (p) => p?.area ?? PLANTS[p?.type]?.area;
  const picFound = found.filter((p) => areaOf(p) === 'picture').length;
  const picTotal = picFound + missed.filter((p) => areaOf(p) === 'picture').length;
  const sndFound = found.filter((p) => areaOf(p) === 'sound').length;
  const sndTotal = sndFound + missed.filter((p) => areaOf(p) === 'sound').length;
  return {
    picture: Boolean(saw) && picFound * 2 >= picTotal,
    sound: Boolean(heard) && sndFound * 2 >= sndTotal,
    missed: missed.map((p) => (typeof p === 'string' ? p : p.type)),
  };
}
