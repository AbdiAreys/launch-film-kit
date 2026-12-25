// A ground that is made of the product's own numbers. A land is a function: a place in, a height from 0 to 1 out. This file turns one into
// flat layers of ink with an edge and a shadow, finds the low way through it, and finds the line that runs round it at one height.
// Pure maths, no browser and no graphics card, so the tests run it and every computer draws the same picture. Relief.tsx puts it on the frame.
import type {Point} from './stretch.ts';

/** The height at a place: x and y in the land, and where that is on the frame (for a shelf that stays put while the camera moves). */
export type Land = (x: number, y: number, sx: number, sy: number) => number;
/** The place in the land at the middle of the frame, and how close. */
export type Eye = {x: number; y: number; zoom: number};

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smooth = (t: number) => t * t * (3 - 2 * t);

// ---------------------------------------------------------------- shapes to build a land from

/** 1 at the top, half way down at 0.83 of `r`, next to nothing at twice `r`. */
export const hill = (x: number, y: number, cx: number, cy: number, r: number) => {
  const d = ((x - cx) ** 2 + (y - cy) ** 2) / (r * r);
  return d > 9 ? 0 : Math.exp(-d);
};
/** The same along a line from a to b. The second number is how far along it the nearest point is, 0 to 1: use it to make the ridge uneven. */
export const ridge = (x: number, y: number, [ax, ay]: Point, [bx, by]: Point, r: number): [number, number] => {
  const [ux, uy] = [bx - ax, by - ay];
  const t = clamp(((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy));
  return [hill(x, y, ax + t * ux, ay + t * uy, r), t];
};
const dot = (i: number, j: number, seed: number) => {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(seed + 1, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
/** Soft uneven ground, 0 to 1. One bump is about one unit wide, so divide: rough(x / 160, y / 160). */
export const rough = (x: number, y: number, seed = 0) => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [smooth(x - i), smooth(y - j)];
  const a = dot(i, j, seed) * (1 - u) + dot(i + 1, j, seed) * u;
  const b = dot(i, j + 1, seed) * (1 - u) + dot(i + 1, j + 1, seed) * u;
  return a * (1 - v) + b * v;
};
/** A level shelf: 1 inside the box, falling to 0 over `slope` pixels round it. Put an interface on it. */
export const shelf = (x: number, y: number, box: {x: number; y: number; w: number; h: number}, round = 40, slope = 80) => {
  const dx = Math.abs(x - box.x - box.w / 2) - box.w / 2 + round;
  const dy = Math.abs(y - box.y - box.h / 2) - box.h / 2 + round;
  const d = Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - round;
  return d <= 0 ? 1 : d >= slope ? 0 : 1 - smooth(d / slope);
};

/** Squared distance to the nearest zero, along one row (Felzenszwalb and Huttenlocher's lower envelope). */
const envelope = (f: Float64Array, n: number, out: Float64Array, v: Int32Array, z: Float64Array) => {
  let k = 0;
  v[0] = 0;
  z[0] = -Infinity;
  z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]);
    while (s <= z[k]) {
      k--;
      s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]);
    }
    v[++k] = q;
    z[k] = s;
    z[k + 1] = Infinity;
  }
  for (let q = 0, i = 0; q < n; q++) {
    while (z[i + 1] < q) i++;
    out[q] = (q - v[i]) ** 2 + f[v[i]];
  }
};
const distance = (inside: (i: number) => boolean, w: number, h: number) => {
  const d = Float64Array.from({length: w * h}, (_, i) => (inside(i) ? 0 : 1e12));
  const n = Math.max(w, h);
  const [f, out, v, z] = [new Float64Array(n), new Float64Array(n), new Int32Array(n), new Float64Array(n + 1)];
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = d[y * w + x];
    envelope(f, h, out, v, z);
    for (let y = 0; y < h; y++) d[y * w + x] = out[y];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = d[y * w + x];
    envelope(f, w, out, v, z);
    for (let x = 0; x < w; x++) d[y * w + x] = out[x];
  }
  return d;
};
/** How far every place is from the edge of a painted shape, in cells: more than 0 outside it, less than 0 inside. `alpha` is 0 to 255, one for
 * each cell. This is how a word becomes land: its letters are a valley or a height, and the layers run round them. Read it with `lookUp`. */
export const farFrom = (alpha: ArrayLike<number>, w: number, h: number): Float32Array => {
  const [to, from] = [distance((i) => alpha[i] > 127, w, h), distance((i) => alpha[i] <= 127, w, h)];
  return Float32Array.from({length: w * h}, (_, i) => Math.sqrt(to[i]) - Math.sqrt(from[i]) + (to[i] ? -0.5 : 0.5));
};
/** Reads a grid of numbers between its cells. `cell` is how many units of the land one cell is wide. */
export const lookUp = (v: Float32Array, w: number, h: number, cell: number) => (x: number, y: number) => {
  const [u, t] = [clamp(x / cell - 0.5, 0, w - 1.001), clamp(y / cell - 0.5, 0, h - 1.001)];
  const [i, j] = [u | 0, t | 0];
  const [a, b, k] = [u - i, t - j, j * w + i];
  return (v[k] * (1 - a) + v[k + 1] * a) * (1 - b) + (v[k + w] * (1 - a) + v[k + w + 1] * a) * b;
};

// ---------------------------------------------------------------- lines on it

type Box = {x: number; y: number; w: number; h: number};
const flat = (land: Land) => (x: number, y: number) => land(x, y, x, y);

/** The way from a to b that stays low. `mind` is how much it minds climbing: 0 is a straight line, 12 goes a long way round. */
export const lowWay = (land: Land, a: Point, b: Point, box: Box, {cell = 12, mind = 8, soften = 6} = {}): Point[] => {
  const [w, h] = [Math.ceil(box.w / cell) + 1, Math.ceil(box.h / cell) + 1];
  const at = flat(land);
  const cost = Float64Array.from({length: w * h}, (_, i) => Math.exp(mind * at(box.x + (i % w) * cell, box.y + Math.floor(i / w) * cell)));
  const cellOf = ([x, y]: Point) => clamp(Math.round((y - box.y) / cell), 0, h - 1) * w + clamp(Math.round((x - box.x) / cell), 0, w - 1);
  const [start, end] = [cellOf(a), cellOf(b)];
  const best = new Float64Array(w * h).fill(Infinity);
  const came = new Int32Array(w * h).fill(-1);
  // a heap of [cost, cell], smallest first
  const heap: [number, number][] = [[0, start]];
  best[start] = 0;
  const push = (e: [number, number]) => {
    let i = heap.push(e) - 1;
    while (i && heap[(i - 1) >> 1][0] > heap[i][0]) {
      const p = (i - 1) >> 1;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length) {
      heap[0] = last;
      for (let i = 0; ; ) {
        let m = i;
        for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i], heap[m]];
        i = m;
      }
    }
    return top;
  };
  while (heap.length) {
    const [d, i] = pop();
    if (i === end) break;
    if (d > best[i]) continue;
    const [x, y] = [i % w, Math.floor(i / w)];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if ((!dx && !dy) || x + dx < 0 || y + dy < 0 || x + dx >= w || y + dy >= h) continue;
        const j = (y + dy) * w + x + dx;
        const to = d + (Math.hypot(dx, dy) * (cost[i] + cost[j])) / 2;
        if (to < best[j]) {
          best[j] = to;
          came[j] = i;
          push([to, j]);
        }
      }
    }
  }
  let way: Point[] = [];
  for (let i = end; i !== -1; i = came[i]) way.push([box.x + (i % w) * cell, box.y + Math.floor(i / w) * cell]);
  way = way.reverse();
  way[0] = a;
  way[way.length - 1] = b;
  // steps of a grid are not a path anybody walks
  for (let n = 0; n < soften; n++) way = way.map((p, i) => (i && i < way.length - 1 ? [(way[i - 1][0] + 2 * p[0] + way[i + 1][0]) / 4, (way[i - 1][1] + 2 * p[1] + way[i + 1][1]) / 4] : p));
  return way;
};

/** The line at one height, the longest there is in the box: for words that run round a hill. It closes on itself when the hill is whole. */
export const ringAt = (land: Land, height: number, box: Box, cell = 6): Point[] => {
  const [w, h] = [Math.ceil(box.w / cell) + 1, Math.ceil(box.h / cell) + 1];
  const at = flat(land);
  const v = Float64Array.from({length: w * h}, (_, i) => at(box.x + (i % w) * cell, box.y + Math.floor(i / w) * cell) - height);
  const next = new Map<string, [string, Point, Point]>();
  // every piece is walked with the high ground on its right, so the end of one is the start of exactly one other
  const cut = (i: number, j: number): [string, Point] => {
    const t = v[i] / (v[i] - v[j]);
    const [x0, y0, x1, y1] = [i % w, Math.floor(i / w), j % w, Math.floor(j / w)];
    return [`${Math.min(i, j)}:${Math.max(i, j)}`, [box.x + (x0 + (x1 - x0) * t) * cell, box.y + (y0 + (y1 - y0) * t) * cell]];
  };
  for (let y = 0; y < h - 1; y++) {
    for (let x = 0; x < w - 1; x++) {
      const c = y * w + x;
      const round = [c, c + 1, c + w + 1, c + w];
      const high = round.map((i) => v[i] > 0);
      const [into, out]: [string, Point][][] = [[], []];
      for (let e = 0; e < 4; e++) {
        if (high[e] === high[(e + 1) % 4]) continue;
        (high[e] ? out : into).push(cut(round[e], round[(e + 1) % 4]));
      }
      out.forEach((o, k) => next.set(o[0], [into[k][0], o[1], into[k][1]]));
    }
  }
  let best: Point[] = [];
  const used = new Set<string>();
  const ends = new Set([...next.values()].map(([to]) => to));
  for (const key of [...[...next.keys()].filter((k) => !ends.has(k)), ...next.keys()]) {
    const line: Point[] = [];
    for (let k = key; next.has(k) && !used.has(k); k = next.get(k)![0]) {
      used.add(k);
      const [, p, q] = next.get(k)!;
      if (!line.length) line.push(p);
      line.push(q);
    }
    if (line.length > best.length) best = line;
  }
  return best;
};

/** The heights along a line, `n` of them: the section through the land, for a chart that is drawn from the picture itself. */
export const heightsAlong = (land: Land, line: readonly Point[], n: number): number[] => {
  const on = walk(line);
  return Array.from({length: n}, (_, i) => {
    const {x, y} = on.at((i / (n - 1)) * on.length);
    return land(x, y, x, y);
  });
};
/** A place on a line, so many units from its start, and which way it runs there. */
export const walk = (line: readonly Point[]) => {
  const d = [0];
  for (let i = 1; i < line.length; i++) d.push(d[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const length = d[d.length - 1];
  const at = (s: number) => {
    let [lo, hi] = [0, line.length - 1];
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (d[mid] <= s) lo = mid;
      else hi = mid;
    }
    const [p, q] = [line[lo], line[hi]];
    const t = (s - d[lo]) / (d[hi] - d[lo] || 1);
    return {x: p[0] + (q[0] - p[0]) * t, y: p[1] + (q[1] - p[1]) * t, turn: Math.atan2(q[1] - p[1], q[0] - p[0])};
  };
  return {at, length};
};

// ---------------------------------------------------------------- the picture

export type Rgb = readonly [number, number, number];
export const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as Rgb;

/** Something printed on the land, as the pixels of the frame. It is shaded by the layers above it, and it is only there on the layers from
 * `from` to `to`: words on layer 6 go under when layer 7 grows over them, and an interface on the top layer comes in as the shelf does. */
export type Print = {rgba: ArrayLike<number>; from?: number; to?: number};
export type Look = {
  /** one ink for each layer, the lowest first */
  inks: readonly Rgb[];
  /** where the light comes from, on the frame: [-1, -1] is the top left */
  light?: readonly [number, number];
  /** how far one layer stands off the next, in pixels of a 1920 frame: the length of its shadow */
  lift?: number;
  /** how dark a shadow is, 0 to 1 */
  dark?: number;
  /** a fine line half way up each layer, 0 to 1 */
  rule?: number;
  prints?: readonly Print[];
};

const REACH = 6; // layers: a taller step throws no longer shadow
/** Draws the land into `out`, RGBA, `pw` x `ph` pixels, for a frame `w` units wide. `step` is how many units apart the land is asked for its height. */
export const drawLand = (land: Land, eye: Eye, out: Uint8ClampedArray, pw: number, ph: number, look: Look, {w = 1920, step = 3} = {}) => {
  const {inks, lift = 5, dark = 0.5, rule = 0, prints = []} = look;
  const [lx, ly] = look.light ?? [-0.75, -0.66];
  const q = pw / w;
  const h = ph / q;
  const n = inks.length;
  const reach = lift * REACH;
  const pad = Math.ceil(reach * q) + 1;

  // 1. the heights on a coarse grid, wide enough for the shadows of what stands just outside the frame
  const m = Math.ceil((pad / q + 2) / step) + 2;
  const [gw, gh] = [Math.ceil(w / step) + 2 * m, Math.ceil(h / step) + 2 * m];
  const g = new Float32Array(gw * gh);
  for (let j = 0, k = 0; j < gh; j++) {
    const sy = (j - m) * step;
    const y = eye.y + (sy - h / 2) / eye.zoom;
    for (let i = 0; i < gw; i++, k++) {
      const sx = (i - m) * step;
      g[k] = clamp(land(eye.x + (sx - w / 2) / eye.zoom, y, sx, sy), 0, 0.9999) * n;
    }
  }

  // 2. the height at every pixel, through a smooth curve (a cubic B-spline), so no edge shows the grid
  const [aw, ah] = [pw + 2 * pad, ph + 2 * pad];
  const L = new Float32Array(aw * ah);
  const spline = (t: number): [number, number, number, number] => [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6];
  const [cell, wx] = [new Int32Array(aw), new Float32Array(aw * 4)];
  for (let i = 0; i < aw; i++) {
    const u = (i - pad + 0.5) / q / step + m;
    cell[i] = Math.floor(u) - 1;
    wx.set(spline(u - Math.floor(u)), i * 4);
  }
  const row = new Float32Array(gw);
  for (let j = 0; j < ah; j++) {
    const v = (j - pad + 0.5) / q / step + m;
    const r = (Math.floor(v) - 1) * gw;
    const [a, b, c, d] = spline(v - Math.floor(v));
    for (let i = 0; i < gw; i++) row[i] = a * g[r + i] + b * g[r + gw + i] + c * g[r + 2 * gw + i] + d * g[r + 3 * gw + i];
    for (let i = 0, k = j * aw; i < aw; i++, k++) {
      const s = cell[i];
      const e = i * 4;
      L[k] = wx[e] * row[s] + wx[e + 1] * row[s + 1] + wx[e + 2] * row[s + 2] + wx[e + 3] * row[s + 3];
    }
  }

  // 3. each pixel: its ink, what is printed on it, the edge it is near, and what stands between it and the light
  const long = Math.hypot(lx, ly) || 1;
  const [ux, uy] = [lx / long, ly / long];
  const stride = Math.max(1, 1.5 * q);
  const steps = Math.floor((reach * q) / stride);
  const reachTo = Int32Array.from({length: steps}, (_, k) => Math.round(uy * stride * (k + 1)) * aw + Math.round(ux * stride * (k + 1)));
  const soft = 2.5;
  const flatInks = Float32Array.from(inks.flat());
  for (let j = 0; j < ph; j++) {
    for (let i = 0; i < pw; i++) {
      const k = (j + pad) * aw + i + pad;
      const here = L[k];
      const layer = Math.min(n - 1, here | 0);
      const part = here - layer;
      const gx = (L[k + 1] - L[k - 1]) / 2;
      const gy = (L[k + aw] - L[k - aw]) / 2;
      const steep = Math.sqrt(gx * gx + gy * gy) + 1e-6;
      const o = (j * pw + i) * 4;
      let [r, gr, b] = [flatInks[layer * 3], flatInks[layer * 3 + 1], flatInks[layer * 3 + 2]];
      const line = rule ? rule * clamp(1.1 - Math.abs(part - 0.5) / steep / q) : 0;
      if (line) [r, gr, b] = [r * (1 - line), gr * (1 - line), b * (1 - line)];
      for (const p of prints) {
        const a = p.rgba[o + 3] / 255;
        if (!a || layer < (p.from ?? 0) || layer > (p.to ?? n)) continue;
        r += (p.rgba[o] - r) * a;
        gr += (p.rgba[o + 1] - gr) * a;
        b += (p.rgba[o + 2] - b) * a;
      }
      // the edge towards the next layer down, and up: half a pixel of the neighbour's ink
      const down = part / steep;
      const up = (1 - part) / steep;
      const mix = layer > 0 && down < 0.5 ? 0.5 - down : layer < n - 1 && up < 0.5 ? 0.5 - up : 0;
      if (mix) {
        const t = (layer + (down < 0.5 && layer > 0 ? -1 : 1)) * 3;
        r += (flatInks[t] - r) * mix;
        gr += (flatInks[t + 1] - gr) * mix;
        b += (flatInks[t + 2] - b) * mix;
      }
      let shade = 0;
      for (let s = 0; s < steps; s++) {
        const over = (L[k + reachTo[s]] | 0) - layer;
        if (over > 0) {
          const t = (over * lift - ((s + 1) * stride) / q) / soft + 0.5;
          if (t > shade) shade = t;
          if (shade >= 1) break;
        }
      }
      shade = shade > 1 ? 1 : shade;
      // the rim of a layer catches the light on the side that faces it
      const rim = layer > 0 && down < 1.6 * q ? (1 - down / (1.6 * q)) * (-(gx * ux + gy * uy) / steep) * (1 - shade) : 0;
      const light = (1 - dark * shade) * (rim < 0 ? 1 + 0.12 * rim : 1);
      const glow = rim > 0 ? 0.42 * rim : 0;
      // shadows keep a little more of the blue than of the red, as they do outdoors
      out[o] = (r + (255 - r) * glow) * light;
      out[o + 1] = (gr + (255 - gr) * glow) * (light + 0.03 * shade);
      out[o + 2] = (b + (255 - b) * glow) * (light + 0.07 * shade);
      out[o + 3] = 255;
    }
  }
};
