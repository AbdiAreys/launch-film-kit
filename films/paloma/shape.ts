// THE SHAPE: the chevron that Git writes seven times on each side of a conflict, as one strip of folded paper with its crease at the point.
// Pure maths. A strip is a handful of numbers, so any strip in the film can turn into any other by going from one set of numbers to the next.
import {lerp} from '../../src/engine/motion.ts';

export type P = [number, number];
/** One folded strip. (x, y) is the point where it is folded. `u` and `l` are the ways its upper and its lower arm go, in degrees (0 is right, 90 is down), `ul` and `ll` how long they are, `w` how wide the strip is.
 *  `bu`, `bl`: how far each arm bows, as a part of its length. `tip`: 0 the upper arm is cut off straight, 1 it ends like a feather. `end` is the same for the lower arm. `cut`: which way the ends are cut, as in a letter (1) or square to the arm (0). */
export type Strip = {x: number; y: number; u: number; ul: number; l: number; ll: number; w: number; bu: number; bl: number; tip: number; end?: number; cut: number};
export const N = 20;
const RAD = Math.PI / 180;
const KEYS = ['x', 'y', 'u', 'ul', 'l', 'll', 'w', 'bu', 'bl', 'tip', 'end', 'cut'] as const;
export const between = (a: Strip, b: Strip, t: number): Strip => Object.fromEntries(KEYS.map((k) => [k, lerp(a[k] ?? 0, b[k] ?? 0, t)])) as Strip;
/** "<" as a letter: `h` is half its height, `w` how wide the strip is, `open` the angle of each arm. */
export const mark = (x: number, y: number, h: number, w: number, open = 50): Strip => ({x, y, u: -open, ul: h / Math.sin(open * RAD), l: open, ll: h / Math.sin(open * RAD), w, bu: 0, bl: 0, tip: 0, cut: 1});
/** The same strip somewhere else, larger, turned. */
export const put = (s: Strip, x: number, y: number, k = 1, turn = 0): Strip => {
  const [c, n] = [Math.cos(turn * RAD), Math.sin(turn * RAD)];
  return {...s, x: x + k * (s.x * c - s.y * n), y: y + k * (s.x * n + s.y * c), u: s.u + turn, l: s.l + turn, ul: s.ul * k, ll: s.ll * k, w: s.w * k};
};
/** ">" is "<" in a mirror: the x of every point is turned round `about`. */
export const mirrored = (arms: Arms, about = 0): Arms => ({upper: arms.upper.map(([x, y]): P => [2 * about - x, y]), lower: arms.lower.map(([x, y]): P => [2 * about - x, y]), lines: arms.lines.map((q) => q.map(([x, y]): P => [2 * about - x, y])), crease: arms.crease.map(([x, y]): P => [2 * about - x, y]) as [P, P]});

export type Arms = {upper: P[]; lower: P[]; lines: P[][]; crease: [P, P]};
/** The outline of each arm, the fine lines that run along the strip, and its crease. `lines` is how many. */
export const arms = (s: Strip, lines = 5): Arms => {
  const o: P = [s.x, s.y];
  const du: P = [Math.cos(s.u * RAD), Math.sin(s.u * RAD)], dl: P = [Math.cos(s.l * RAD), Math.sin(s.l * RAD)];
  // across each arm, to the side that lies inside the fold
  const nu: P = [-du[1], du[0]], nl: P = [dl[1], -dl[0]];
  const half = ((s.l - s.u) / 2) * RAD;
  const slip = (s.w * Math.cos(half)) / Math.max(0.2, Math.sin(half));           // how much further on the inside of the crease is. Past 180 degrees it is less, and the strip bends the other way
  // cut like a letter: the ends of "<" are level, so the inner edge goes further on by this much
  const ends = (d: P, n: P) => (s.cut * -s.w * n[1]) / (Math.abs(d[1]) < 0.2 ? 0.2 * Math.sign(d[1] || 1) : d[1]);
  const [eu, el] = [Math.max(-s.ul * 0.7, Math.min(s.w * 2.4, ends(du, nu))), Math.max(-s.ll * 0.7, Math.min(s.w * 2.4, ends(dl, nl)))];
  // `a` runs along an arm from the crease (0) to its end (1), `v` across it from the outside (0) to the inside (1)
  const at = (d: P, n: P, len: number, end: number, a: number, v: number, off: number, across: number): P => {
    const l = lerp(slip * v, len + end * v, a);
    return [o[0] + l * d[0] + (across + off * len) * n[0], o[1] + l * d[1] + (across + off * len) * n[1]];
  };
  // a feather is widest in the middle and ends in a soft point, nearer to its outer edge
  const plume = (tip: number, a: number, v: number) => {
    const t = tip * Math.max(0, (a - 0.45) / 0.55) ** 1.5;
    return s.w * (1 + 0.42 * tip * Math.sin(Math.PI * Math.min(1, a * 1.15))) * (0.34 + (v - 0.34) * Math.sqrt(Math.max(0, 1 - t * t)));
  };
  const tl = s.end ?? 0;
  const U = (a: number, v: number) => at(du, nu, s.ul, eu, a, v, s.bu * (1.2 * a - 1.9 * a * a), plume(s.tip, a, v));
  const L = (a: number, v: number) => at(dl, nl, s.ll, el, a, v, tl ? s.bl * (1.2 * a - 1.9 * a * a) : s.bl * 4 * a * (1 - a), plume(tl, a, v));
  const run = Array.from({length: N}, (_, i) => i / (N - 1));
  // the tip needs more points where it goes round
  const fine = run.map((a) => (s.tip || s.end ? 1 - (1 - a) ** 2.6 : a));
  return {
    upper: [...[...fine].reverse().map((a) => U(a, 0)), ...fine.map((a) => U(a, 1))],
    lower: [...(tl ? fine : run).map((a) => L(a, 0)), ...[...(tl ? fine : run)].reverse().map((a) => L(a, 1))],
    lines: Array.from({length: lines}, (_, j) => (j + 1) / (lines + 1)).map((v) => [...[0.965, 0.9, 0.8, 0.68, 0.52, 0.34, 0.16, 0].map((a) => U(a, v)), ...[0, 0.33, 0.66, 1].map((a) => L(a, v))]),
    crease: [o, U(0, 1)],
  };
};
export const path = (pts: readonly P[]) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
export const line = (pts: readonly P[]) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;

export const SEVEN = 7;
/** Strip `i` of the left wing, 0 the inmost and 6 the outmost. A raised wing already is a "<": from the body out to the wrist, and from the wrist up to its tip. All the lower arms end on the middle line of the bird (x = 0), where they meet those of the other wing.
 *  `up` 1 is raised, 0 is spread, -0.6 is the end of the stroke. `drag` is the air: how many degrees the feathers lag behind. */
export const feather = (i: number, up = 1, drag = 0): Strip => {
  const t = i / (SEVEN - 1);
  const root = lerp(-20, 232, t), r = lerp(96, 500, t ** 0.9);
  const rise = lerp(lerp(24, 30, t), lerp(52, 56, t), up);                        // how steeply the arm goes up from the body
  const a = (180 + rise) * RAD;
  const fan = lerp(lerp(-118, -168, t), lerp(-84, -112, t), up) - drag * lerp(0.35, 1, t);
  return {x: r * Math.cos(a), y: root + r * Math.sin(a), u: fan, ul: lerp(150, 560, t ** 0.85), l: rise, ll: r, w: lerp(54, 66, t), bu: lerp(-0.02, -0.1, t) + 0.004 * drag, bl: lerp(0.04, 0.13, t), tip: 1, cut: 0};
};
/** Plank `i` of "=======", 0 to 6 from left to right: the tail. `wide` 0 is closed, 1 is spread. Two strips lie side by side in each. */
export const plank = (i: number, wide = 1): {turn: number; long: number} => ({turn: (i - 3) * -lerp(3, 11, wide), long: 250 - Math.abs(i - 3) * 14});
