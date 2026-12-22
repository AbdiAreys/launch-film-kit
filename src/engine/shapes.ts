// Outlines that turn into other outlines, and edges that carry a new picture in. Points in, SVG paths and CSS clip-paths out:
// no colours, no timing. How to use them, with a scene for each: docs/parts.md.
import {lerp} from './motion.ts';
import type {Point} from './stretch.ts';

/** `n` points evenly along a line, first and last included. Two outlines can only turn into each other with as many points. */
export const along = (pts: readonly Point[], n: number): Point[] => {
  const d = pts.reduce<number[]>((s, p, i) => [...s, i ? s[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0], []);
  return Array.from({length: n}, (_, k) => {
    const v = (k / (n - 1)) * d[d.length - 1];
    const i = Math.max(1, d.findIndex((x) => x >= v - 1e-6));
    const u = (v - d[i - 1]) / (d[i] - d[i - 1] || 1);
    return [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)];
  });
};

/** One outline on its way to another. `turn(u)` is how far the point at `u` (0 at the start of the line, 1 at its end) has gone, so
 * the change can run along the shape instead of happening everywhere at once: `(u) => ramp(f, 20 + 6 * u, 30 + 6 * u, ease.inOut)`.
 * Both lines start at the same place on the shape (the top) and go the same way round. */
export const morph = (from: readonly Point[], to: readonly Point[], turn: (u: number) => number): Point[] => {
  if (from.length !== to.length) throw new Error(`morph needs as many points in both outlines (${from.length} and ${to.length}): put both through along(points, n).`);
  return from.map((p, k) => {
    const t = turn(k / Math.max(1, from.length - 1));
    return [lerp(p[0], to[k][0], t), lerp(p[1], to[k][1], t)];
  });
};

/** Points as an SVG path. Join two with + and fill with evenodd to make a hole. */
export const outline = (pts: readonly Point[], closed = true) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}${closed ? 'Z' : ''}`;

/** A size that grows from `a` to `b` at a steady rate to the eye: each frame is the same share bigger than the last. For a window
 * that opens over the frame and for any zoom. A plain lerp crawls at one end and leaps at the other. */
export const zoomed = (a: number, b: number, t: number) => Math.exp(lerp(Math.log(a), Math.log(b), t));

/** The edges a new picture can come in behind. `slope` is the height of a chevron or a slant, `wave` the size of a rolling edge. */
export type Edge = {shape?: 'straight' | 'chevron' | 'slant' | 'roll'; from?: 'top' | 'bottom' | 'left' | 'right'; slope?: number; ahead?: number; runUp?: number; f?: number};

/** A CSS clip-path for a layer that comes in from one side: 0 none of it, 1 all of it. `ahead` (px) puts an edge in front of
 * another one, for a band of colour that runs before the picture; `runUp` is the largest `ahead` of the set, so that they all move as
 * one. `roll` moves with `f`. */
export const behind = (p: number, w: number, h: number, {shape = 'straight', from = 'top', slope = 0.5, ahead = 0, runUp = ahead, f = 0}: Edge = {}) => {
  const flat = from === 'left' || from === 'right';
  const [len, span] = flat ? [w, h] : [h, w];
  const deep = shape === 'straight' ? 0 : shape === 'roll' ? len * 0.05 : slope * len;
  // how far the edge is ahead of its last point, across the frame
  const lead = (u: number) => (shape === 'chevron' ? deep * Math.abs(2 * u - 1) : shape === 'slant' ? deep * u : shape === 'roll' ? (deep * (1 + Math.sin(u * 21 + f * 0.6))) / 2 : 0);
  const y = lerp(-deep - 4 - runUp, len + 4, p) + ahead;
  const n = shape === 'roll' ? 32 : 2;
  const edge = Array.from({length: n + 1}, (_, i): Point => [(i / n) * span, y + lead(i / n)]);
  const put = ([a, b]: Point): Point => (from === 'top' ? [a, b] : from === 'bottom' ? [a, len - b] : from === 'left' ? [b, a] : [len - b, a]);
  const far = -deep - 4000;
  return `polygon(${([[0, far], [span, far], ...edge.reverse()] as Point[]).map(put).map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join(',')})`;
};
