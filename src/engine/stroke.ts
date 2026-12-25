// One line that is everything: it bends without shrinking, carries words, and is wide enough to go into. Pure maths, points in and points
// out, so the tests run it without a browser. Ribbon.tsx draws it. How to use it, with a scene for each: docs/tastes/one-line.md.
import {clamp01, lerp} from './motion.ts';
import type {Point} from './stretch.ts';

const {cos, sin, hypot, atan2, PI} = Math;
const NUMBER = /-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi;

/** `n` pieces of one length each, so n + 1 points, evenly along a line. */
export const even = (pts: readonly Point[], n = 400): Point[] => {
  const far = [0];
  for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const long = far[far.length - 1];
  if (!(long > 0)) throw new Error('This line has no length: give it at least two different points.');
  let i = 1;
  return Array.from({length: n + 1}, (_, k) => {
    const d = (k / n) * long;
    while (i < far.length - 1 && far[i] < d) i++;
    const u = clamp01((d - far[i - 1]) / (far[i] - far[i - 1] || 1));
    return [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)];
  });
};

const TAKES: Record<string, number> = {M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4};
/** The middle line of a drawing, from an SVG path of one piece (M, L, H, V, C, Q; capitals or small letters). A mark or a word drawn with one line. */
export const centreline = (d: string, steps = 40): Point[] => {
  const out: Point[] = [];
  let at: Point = [0, 0];
  for (const [, op, rest] of d.matchAll(/([a-z])([^a-df-z]*)/gi)) {
    const kind = op.toUpperCase();
    const size = TAKES[kind];
    if (!size) throw new Error(`centreline reads M, L, H, V, C and Q. This path has "${op}": export it as one open line of curves.`);
    if (kind === 'M' && out.length) throw new Error('This path has more than one piece. One line means one line: join them, or draw each as its own.');
    const v = (rest.match(NUMBER) ?? []).map(Number);
    if (!v.length || v.length % size) throw new Error(`"${op}" needs ${size} numbers at a time; it has ${v.length}.`);
    for (let i = 0; i < v.length; i += size) {
      const [x, y] = op === kind ? [0, 0] : at;
      const p: Point[] = kind === 'H' ? [[x + v[i], at[1]]] : kind === 'V' ? [[at[0], y + v[i]]] : Array.from({length: size / 2}, (_, k): Point => [x + v[i + 2 * k], y + v[i + 2 * k + 1]]);
      const all = [at, ...p];
      const n = p.length > 1 ? steps : 1;
      for (let k = 1; k <= n; k++) {
        let row = p.length > 1 ? all : p;
        while (row.length > 1) row = row.slice(1).map((b, j): Point => [lerp(row[j][0], b[0], k / n), lerp(row[j][1], b[1], k / n)]);
        out.push(row[0]);
      }
      at = p[p.length - 1];
    }
  }
  return out;
};

/** Straight runs with round corners: a route, a chart, the edge of a screen. A corner that has no room for `r` takes what there is. */
export const rounded = (pts: readonly Point[], r: number): Point[] => {
  const out: Point[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const [ab, bc] = [hypot(b[0] - a[0], b[1] - a[1]), hypot(c[0] - b[0], c[1] - b[1])];
    const h = atan2(b[1] - a[1], b[0] - a[0]);
    let by = atan2(c[1] - b[1], c[0] - b[0]) - h;
    by -= 2 * PI * Math.round(by / (2 * PI));
    if (Math.abs(by) < 1e-4) {
      out.push(b);
      continue;
    }
    const half = Math.abs(Math.tan(by / 2));
    // the first and the last run have only one corner to share their length with
    const cut = Math.min(r * half, ab * (i === 1 ? 0.98 : 0.49), bc * (i === pts.length - 2 ? 0.98 : 0.49));
    const [round, side] = [cut / half, Math.sign(by)];
    const from: Point = [b[0] - cos(h) * cut, b[1] - sin(h) * cut];
    const mid: Point = [from[0] - sin(h) * round * side, from[1] + cos(h) * round * side];
    const n = Math.max(2, Math.ceil(Math.abs(by) / 0.06));
    for (let k = 0; k <= n; k++) {
      const g = h + (by * k) / n;
      out.push([mid[0] + sin(g) * round * side, mid[1] - cos(g) * round * side]);
    }
  }
  return [...out, pts[pts.length - 1]];
};

/** One soft line through all the points: a hill, a sleeper, a voice. */
export const curved = (pts: readonly Point[], steps = 24): Point[] => {
  const at = (i: number) => pts[Math.min(pts.length - 1, Math.max(0, i))];
  const out: Point[] = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    // knots by the root of the distance, so that points standing close together make no loop
    const gap = (a: Point, b: Point) => Math.sqrt(hypot(a[0] - b[0], a[1] - b[1])) || 1e-3;
    const [d1, d2, d3] = [gap(p0, p1), gap(p1, p2), gap(p2, p3)];
    const m = (k: 0 | 1): [number, number] => {
      const chord = p2[k] - p1[k];
      const a = i ? chord + d2 * ((p1[k] - p0[k]) / d1 - (p2[k] - p0[k]) / (d1 + d2)) : chord;
      const b = i < pts.length - 2 ? chord + d2 * ((p3[k] - p2[k]) / d3 - (p3[k] - p1[k]) / (d2 + d3)) : chord;
      return [a, b];
    };
    const [mx, my] = [m(0), m(1)];
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const [t2, t3] = [t * t, t * t * t];
      const mix = (a: number, b: number, [ma, mb]: [number, number]) => (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * ma + (3 * t2 - 2 * t3) * b + (t3 - t2) * mb;
      out.push([mix(p1[0], p2[0], mx), mix(p1[1], p2[1], my)]);
    }
  }
  return out;
};

/** Which way each piece of a line points. It counts whole turns, so a loop is 360 degrees more and not nothing. */
export const headings = (pts: readonly Point[]): number[] => {
  const out: number[] = [];
  for (let i = 1; i < pts.length; i++) {
    let h = atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
    if (i > 1) h -= 2 * PI * Math.round((h - out[i - 2]) / (2 * PI));
    out.push(h);
  }
  return out;
};

/** A line that knows its shape as length and direction. Make each once, outside the component. */
export type Bendable = {pts: Point[]; way: number[]; long: number[]};
export const bendable = (pts: readonly Point[], n = 400): Bendable => {
  const p = even(pts, n);
  return {pts: p, way: headings(p), long: p.slice(1).map(([x, y], i) => hypot(x - p[i][0], y - p[i][1]))};
};

/** One line bent into another. `morph` (shapes.ts) moves every point straight to its new place, and halfway through a turn the line is short and
 * crumpled. This turns every piece and keeps its length, so each frame between is a line somebody could have drawn, and nothing
 * folds flat. (To make loops in a line, take `strung`.) `turn(u)` is how far the piece at `u` (0 to 1 along the line) has gone. `hold` is the point of the line that travels
 * straight from its old place to its new one; the rest swings from it. Hold it where the camera looks. */
export const bend = (a: Bendable, b: Bendable, turn: (u: number) => number, hold = 0.5): Point[] => {
  const n = a.way.length;
  if (b.way.length !== n) throw new Error(`bend needs as many pieces in both lines (${n} and ${b.way.length}): make both with bendable(points, n) and the same n.`);
  const h = Math.min(n, Math.max(0, Math.round(hold * n)));
  const at = Math.min(n - 1, h);
  const over = 2 * PI * Math.round((b.way[at] - a.way[at]) / (2 * PI)); // the nearer way round, measured where it is held
  const steps = a.way.map((w, i): Point => {
    const t = turn((i + 0.5) / n);
    const [g, l] = [lerp(w, b.way[i] - over, t), lerp(a.long[i], b.long[i], t)];
    return [cos(g) * l, sin(g) * l];
  });
  const t = turn(h / n);
  const out: Point[] = new Array(n + 1);
  out[h] = [lerp(a.pts[h][0], b.pts[h][0], t), lerp(a.pts[h][1], b.pts[h][1], t)];
  for (let i = h; i < n; i++) out[i + 1] = [out[i][0] + steps[i][0], out[i][1] + steps[i][1]];
  for (let i = h; i > 0; i--) out[i - 1] = [out[i][0] - steps[i - 1][0], out[i][1] - steps[i - 1][1]];
  return out;
};

/** Loops that grow out of a straight line: a word written with one line, a knot, a coil. The line runs from `from` to `to` at height `y`, and the bits stand on it one after the
 * other from `x`. Each starts and ends on the line, going right (its first point is where it begins). At `size` 0 a bit is still the straight line. `bend` cannot do this: for one
 * loop everything after it would have to spin round once. `at` says where each bit is, in lengths, and `used` how much line the loops have taken up: move what rides
 * behind them by that much, and they pull it in. */
export const strung = (bits: readonly {pts: readonly Point[]; size: number}[], {from, x: first, to, y}: {from: number; x: number; to: number; y: number}) => {
  const pts: Point[] = [[from, y], [first, y]];
  let [x, d, used] = [first, first - from, 0];
  const at = bits.map(({pts: p, size}) => {
    const start = d;
    if (size > 0) {
      const [x0, y0] = p[0];
      for (const [px, py] of p.slice(1)) pts.push([x + (px - x0) * size, y + (py - y0) * size]);
      const [long, wide] = [longOf(p) * size, (p[p.length - 1][0] - x0) * size];
      [x, d, used] = [x + wide, d + long, used + long - wide];
    }
    return [start, d] as const;
  });
  if (to > x) pts.push([to, y]);
  return {pts, at, used, end: x};
};

/** How far along a line each of its points is. */
const lengths = (pts: readonly Point[]) => pts.reduce<number[]>((s, p, i) => [...s, i ? s[i - 1] + hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0], []);
export const longOf = (pts: readonly Point[]) => pts.reduce((s, p, i) => (i ? s + hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);

/** The place `d` along a line, and which way the line goes there. Past either end it goes straight on. */
export const placeAt = (pts: readonly Point[], d: number): {x: number; y: number; way: number} => {
  let left = d;
  for (let i = 1; i < pts.length; i++) {
    const [dx, dy] = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]];
    const l = hypot(dx, dy);
    if (l > 0 && (left <= l || i === pts.length - 1)) return {x: pts[i - 1][0] + (dx * left) / l, y: pts[i - 1][1] + (dy * left) / l, way: atan2(dy, dx)};
    left -= l;
  }
  return {x: pts[0][0], y: pts[0][1], way: 0};
};

/** The first place where a line reaches a given x: for something on it that has a time. */
export const lengthAtX = (pts: readonly Point[], x: number): number => {
  let d = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if ((pts[i - 1][0] <= x && pts[i][0] >= x) || (pts[i - 1][0] >= x && pts[i][0] <= x)) return d + (pts[i][0] === pts[i - 1][0] ? 0 : (l * (x - pts[i - 1][0])) / (pts[i][0] - pts[i - 1][0]));
    d += l;
  }
  return d;
};

/** The part of a line between two lengths. */
export const part = (pts: readonly Point[], from: number, to: number): Point[] => {
  const far = lengths(pts);
  const long = far[far.length - 1];
  const [a, b] = [Math.max(0, from), Math.min(long, to)];
  if (b <= a) return [];
  const end = (d: number): Point => {
    const p = placeAt(pts, d);
    return [p.x, p.y];
  };
  return [end(a), ...pts.filter((_, i) => far[i] > a && far[i] < b), end(b)];
};

/** Where the camera is: the point in the middle of the frame, how large things are, and how far it is turned. */
export type Eye = {x: number; y: number; zoom: number; roll?: number};

/** From one camera to another. The zoom grows by the same share each frame, and the point it goes to stays on its way to the middle, so a dive of 1 to 20 is one move and not a lurch. */
export const eyeBetween = (a: Eye, b: Eye, t: number): Eye => {
  const zoom = Math.exp(lerp(Math.log(a.zoom), Math.log(b.zoom), t));
  // the share of the way that keeps the target moving evenly on the screen while the size changes
  const u = Math.abs(a.zoom - b.zoom) < 1e-6 ? t : (1 / a.zoom - 1 / zoom) / (1 / a.zoom - 1 / b.zoom);
  return {x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), zoom, roll: lerp(a.roll ?? 0, b.roll ?? 0, t)};
};

/** The camera that stands inside the line at `d`: there the line is the whole frame, and its colour is the new ground. `weight` is how thick the line is.
 * Choose a place where the line is straight for a while: `straightFor` tells how long it must be. */
export const insideAt = (pts: readonly Point[], d: number, weight: number, H = 1080, over = 1.12): Eye => {
  const p = placeAt(pts, d);
  return {x: p.x, y: p.y, zoom: (H * over) / weight, roll: p.way};
};
/** How much straight line `insideAt` needs, half of it either side of the place. */
export const straightFor = (weight: number, W = 1920, H = 1080, over = 1.12) => (W * weight) / (H * over);

const n4 = (v: number) => +v.toFixed(4);
/** The SVG transform for everything a camera looks at. */
export const seenBy = ({x, y, zoom, roll = 0}: Eye, W = 1920, H = 1080) => `translate(${W / 2} ${H / 2}) scale(${n4(zoom)}) rotate(${n4((-roll * 180) / PI)}) translate(${n4(-x)} ${n4(-y)})`;
/** The SVG transform of the next place, which waits inside the line, tiny. When the camera arrives at `eye` it is exactly the frame, so the film goes on in it with no cut. */
export const waitingIn = ({x, y, zoom, roll = 0}: Eye, W = 1920, H = 1080) => `translate(${n4(x)} ${n4(y)}) rotate(${n4((roll * 180) / PI)}) scale(${+(1 / zoom).toFixed(8)}) translate(${-W / 2} ${-H / 2})`;
