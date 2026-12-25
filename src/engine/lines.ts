import {clamp01, lerp, rand} from './motion.ts';
import {rgb} from './passes.ts';

// One set of lines that draws every picture of a film (docs/tastes/engraved.md). A `Lay` says where each thread is and how thick it is
// there. A tangle, a ruled page, a room cut free for a word, an engraved portrait and a woven seal are all lays, so any of them turns
// into any other and no thread is ever added, cut or faded out. Pure maths: the tests run it in Node. Threads.tsx draws it.

/** Where a thread is at one point of its length, and how thick it is there, in pixels. */
export type At = readonly [x: number, y: number, thick: number];
/** `i` is the thread, 0 to n - 1; `u` runs along it from 0 to 1. */
export type Lay = (i: number, u: number) => At;
export type Room = {x: number; y: number; w: number; h: number};

const TAU = Math.PI * 2;
/** 0 to 1 with no hurry at either end, and nothing outside it. */
export const soft = (t: number) => {
  const k = clamp01(t);
  return k * k * (3 - 2 * k);
};
/** max(0, z) with a round corner `r` wide. */
const over = (z: number, r: number) => (z / r > 30 ? z : r * Math.log1p(Math.exp(z / r)));

/** One picture on its way to another. `turn` is asked for every point, so the change can run along the threads or go out from a place. */
export const between = (a: Lay, b: Lay, turn: (i: number, u: number) => number): Lay => (i, u) => {
  const t = turn(i, u);
  if (t <= 0) return a(i, u);
  if (t >= 1) return b(i, u);
  const [p, q] = [a(i, u), b(i, u)];
  return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)];
};

/** A change that runs along every thread. `p` goes 0 to 1, `long` is the share of the thread that is changing at once, `from` the end it starts at. */
export const along = (p: number, long = 0.4, from: 'start' | 'end' = 'start') => (_i: number, u: number) => {
  const d = from === 'start' ? u : 1 - u;
  return soft((p * (1 + long) - d) / long);
};

/** Loose threads that wander and cross. Each keeps its own height as a rule and leaves it by up to `sway`. `t` is the frame: they never
 * stand still, and `pace` is how fast they go. `thick` is what each one carries. */
export const loose = ({box: b, n, t, thick, sway = b.h * 0.2, pace = 1, seed = 1}: {box: Room; n: number; t: number; thick: (i: number) => number; sway?: number; pace?: number; seed?: number}): Lay => {
  const own = Array.from({length: n}, (_, i) => [0, 1, 2, 3, 4].map((k) => rand(seed * 97 + i * 5 + k)));
  return (i, u) => {
    const [a, c, d, e, g] = own[i];
    const s = t * 0.012 * pace;
    const y =
      Math.sin(TAU * (u * (0.7 + 0.5 * a) + c) + s * (0.7 + 0.6 * d)) * 0.62 +
      Math.sin(TAU * (u * (1.5 + 0.9 * d) + e) - s * (0.9 + 0.8 * a)) * 0.28 +
      Math.sin(TAU * (u * (3.1 + 1.4 * g) + a) + s * (1.4 + c)) * 0.1;
    return [b.x + b.w * u, b.y + (b.h * (i + 0.5)) / n + y * sway, thick(i)];
  };
};

/** Threads that come in from the left, cross to the row they belong to, and lie there side by side: a list, a ledger, a timetable. `row(i)`
 * is the height of the thread's row and its place in the bundle, so a row that got more, or thicker, threads is a thicker rule. */
export const rows = ({box: b, n, row, meet = 0.35, thick, gap = 1.6}: {box: Room; n: number; row: (i: number) => {y: number; place: number}; meet?: number; thick: (i: number) => number; gap?: number}): Lay => (i, u) => {
  const r = row(i);
  const t = soft(u / meet);
  return [b.x + b.w * u, lerp(b.y + (b.h * (i + 0.5)) / n, r.y + r.place * gap, t), thick(i)];
};

/** The crowd goes to both sides of a gap that runs across the whole frame: `gap` is where it is, from and to. The first half goes above it, the rest
 * below, and each keeps `calm` of its own waves, so the gap has two uneven shores and no outline. This is the way to make room for a line of words.
 * `box` is the one `loose` was given; `shore` is how far from the gap the nearest thread lies when it is still. */
export const split = (lay: Lay, {box: b, n, gap, open = 1, calm = 0.35, shore = 60}: {box: Room; n: number; gap: readonly [number, number]; open?: number; calm?: number; shore?: number}): Lay => {
  if (open <= 0) return lay;
  const half = Math.ceil(n / 2);
  return (i, u) => {
    const [x, y, w] = lay(i, u);
    const [near, rank] = i < half ? [gap[0], (i + 0.5) / half] : [gap[1], 1 - (i - half + 0.5) / (n - half)];
    const far = i < half ? b.y : b.y + b.h;
    // the nearer to the gap, the smaller the wave: held back by force instead, they would all lie along its edge
    const wave = (y - b.y - (b.h * (i + 0.5)) / n) * calm * (1 - 0.6 * rank);
    const at = lerp(far, near + (i < half ? -shore : shore), rank) + wave;
    const to = i < half ? near - over(near - at, 12) : near + over(at - near, 12);
    return [x, lerp(y, to, open), w];
  };
};

/** The threads give way to a word or a control, as water does to a stone. Thread `i` keeps to its side: above when `side(i)` is negative,
 * below when it is positive, and the number is its rank from the middle. `open` goes 0 to 1. */
export const giveWay = (lay: Lay, box: Room, side: (i: number) => number, {open = 1, pad = 40, ease = 260, corner = 60, gap = 4}: {open?: number; pad?: number; ease?: number; corner?: number; gap?: number} = {}): Lay => {
  if (open <= 0) return lay;
  return (i, u) => {
    const [x, y, w] = lay(i, u);
    const out = Math.max(box.x - x, x - box.x - box.w, 0);
    const near = open * (1 - soft(out / ease));
    if (near <= 0) return [x, y, w];
    const s = side(i);
    const up = s < 0 ? 1 : -1;
    const edge = up > 0 ? box.y - pad - Math.abs(s) * gap : box.y + box.h + pad + Math.abs(s) * gap;
    return [x, y - up * near * over(up * (y - edge), corner), w];
  };
};

/** One ring of a woven seal: threads `from` to `to` go round at `r`, swing `swing` to either side `petals` times, and each is turned a
 * little against its neighbour, so together they weave a net. `lift` bends the whole ring in the same number of petals or another. */
export type Ring = {from: number; to: number; r: number; swing: number; petals: number; lift?: number; lobes?: number; turn?: number; shift?: number; thick?: number};
export const woven = ({x, y, rings, start = -Math.PI / 2}: {x: number; y: number; rings: readonly Ring[]; start?: number}): Lay => (i, u) => {
  const g = rings.find((ring) => i >= ring.from && i < ring.to);
  if (!g) throw new Error(`Thread ${i} is in no ring of the seal. The rings have to share out all the threads: from 0 to the first one's "to", on from there, up to n.`);
  const a = start + TAU * u;
  const own = (TAU * (i - g.from)) / (g.to - g.from);
  const r = g.r + g.swing * Math.cos(g.petals * a + own + (g.shift ?? 0)) + (g.lift ?? 0) * Math.cos((g.lobes ?? g.petals) * a);
  const b = a + (g.turn ?? 0);
  return [x + r * Math.cos(b), y + r * Math.sin(b), g.thick ?? 1];
};

/** Threads being wound onto a shape, as onto a reel. `off(i)` is the share of a thread that is not on it yet, 1 to 0; that part runs in from
 * `from(i)` and meets the shape where the shape begins. The last of it is drawn in after the rest. */
export const reeled = (onto: Lay, off: (i: number) => number, from: (i: number) => readonly [number, number]): Lay => (i, u) => {
  const left = clamp01(off(i));
  if (u >= left) return onto(i, u - left);
  const [x, y, w] = onto(i, 0);
  const [fx, fy] = from(i);
  const tail = soft(left / 0.3);
  const q = u / left;
  return [lerp(lerp(x, fx, tail), x, q), lerp(lerp(y, fy, tail), y, soft(q)), w];
};

/** A picture cut into the threads: they swell where it is dark and thin out where it is light, and bend a little over its shape, as an
 * engraver does it. `dark(x, y)` is 0 to 1 at a place in the frame. `thick` is the thinnest and the thickest, `lift` how far a dark place
 * raises a thread. */
export const engraved = (lay: Lay, dark: (x: number, y: number) => number, {thick = [0.8, 9], lift = 0}: {thick?: readonly [number, number]; lift?: number} = {}): Lay => (i, u) => {
  const [x, y] = lay(i, u);
  const d = clamp01(dark(x, y));
  return [x, y - lift * d, lerp(thick[0], thick[1], d)];
};

/** `dark` for `engraved` out of a grid of lights (`cells` in passes.ts), laid over `box`. Soft between the cells; paper outside. */
export const darkOf = ({cols, rows: high, light}: {cols: number; rows: number; light: ArrayLike<number>}, box: Room) => (x: number, y: number) => {
  const [cx, cy] = [((x - box.x) / box.w) * cols - 0.5, ((y - box.y) / box.h) * high - 0.5];
  if (cx < -0.5 || cy < -0.5 || cx > cols - 0.5 || cy > high - 0.5) return 0;
  const [x0, y0] = [Math.floor(cx), Math.floor(cy)];
  const at = (c: number, r: number) => light[Math.min(high - 1, Math.max(0, r)) * cols + Math.min(cols - 1, Math.max(0, c))];
  return 1 - lerp(lerp(at(x0, y0), at(x0 + 1, y0), cx - x0), lerp(at(x0, y0 + 1), at(x0 + 1, y0 + 1), cx - x0), cy - y0);
};

/** Some threads take another way than the rest: the one the film follows, the one that was missing. */
export const except = (lay: Lay, others: Record<number, Lay>): Lay => (i, u) => (others[i] ?? lay)(i, u);

/** The eye: the point of the drawing in the middle of the frame, and how close. */
export type Eye = {x: number; y: number; k: number};

export type Stroke = {/** left edge then right edge back, x and y in turn */ edge: Float32Array; /** the middle: x, y, thickness on screen, length so far in drawing pixels */ mid: Float32Array; points: number};

/** One thread as the frame sees it: the outline to fill. Null when none of it is in the frame. `points` is how many samples it gets; close
 * up they all go to the part that is in view, so a curve stays round at any size. */
export const strokeOf = (lay: Lay, i: number, eye: Eye, width: number, height: number, points = 160): Stroke | null => {
  const seen = (u: number) => {
    const [x, y, w] = lay(i, u);
    return [(x - eye.x) * eye.k + width / 2, (y - eye.y) * eye.k + height / 2, Math.max(0, w) * eye.k, x, y];
  };
  const rough = 96;
  const [us, lengths] = [[] as number[], [0]];
  let [first, last] = [-1, -1];
  let before = seen(0);
  for (let s = 0; s <= rough; s++) {
    const p = s ? seen(s / rough) : before;
    us.push(s / rough);
    if (s) {
      lengths.push(lengths[s - 1] + Math.hypot(p[3] - before[3], p[4] - before[4]));
      const pad = Math.max(p[2], before[2]) + 4;
      const inside = Math.max(p[0], before[0]) > -pad && Math.min(p[0], before[0]) < width + pad && Math.max(p[1], before[1]) > -pad && Math.min(p[1], before[1]) < height + pad;
      if (inside) {
        if (first < 0) first = s - 1;
        last = s;
      }
    }
    before = p;
  }
  if (first < 0) return null;
  const [ua, ub] = [us[first], us[last]];
  const n = points + 1;
  const mid = new Float32Array(n * 4);
  for (let s = 0; s < n; s++) {
    const u = lerp(ua, ub, s / points);
    const p = seen(u);
    const c = Math.min(rough - 1, Math.floor(u * rough));
    mid.set([p[0], p[1], p[2], lerp(lengths[c], lengths[c + 1], u * rough - c)], s * 4);
  }
  const edge = new Float32Array(n * 4);
  for (let s = 0; s < n; s++) {
    const [a, b] = [Math.max(0, s - 1) * 4, Math.min(points, s + 1) * 4];
    const [dx, dy] = [mid[b] - mid[a], mid[b + 1] - mid[a + 1]];
    const d = Math.hypot(dx, dy) || 1;
    const half = mid[s * 4 + 2] / 2;
    const [nx, ny] = [(-dy / d) * half, (dx / d) * half];
    edge.set([mid[s * 4] + nx, mid[s * 4 + 1] + ny], s * 2);
    edge.set([mid[s * 4] - nx, mid[s * 4 + 1] - ny], (2 * n - 1 - s) * 2);
  }
  return {edge, mid, points: n};
};

/** How much of a thread shows as its small print and not as a line, for the height its letters have on screen: nothing under `from`, all over `to`. */
export const printShows = (tall: number, from = 5, to = 11) => soft((tall - from) / (to - from));

/** An ink that is one colour, or changes from one colour to the next from left to right, the way a banknote is printed. */
export type ThreadInk = string | readonly string[];
/** The ink at a place across the frame, 0 to 1. */
export const inkAt = (ink: ThreadInk, x: number): string => {
  if (typeof ink === 'string') return ink;
  const t = clamp01(x) * (ink.length - 1);
  const k = Math.min(ink.length - 2, Math.floor(t));
  if (k < 0) return ink[0];
  const [a, b] = [rgb(ink[k]), rgb(ink[k + 1])];
  return `rgb(${a.map((v, c) => Math.round(lerp(v, b[c], t - k))).join(' ')})`;
};
