// How the shape was drawn for the three ideas. The film draws it anew (../shape.ts): as strips with a fold.
// THE SHAPE: the chevron that Git writes seven times on each side of a conflict. Pure maths, so that every picture in the film is cut from the same outline.
// (0, 0) is the point of the chevron. It opens to the right, like a "<". Everything that faces the other way is mirrored.
import {lerp} from '../../../src/engine/motion.ts';
import {along} from '../../../src/engine/shapes.ts';

export type P = [number, number];
/** Points along each side of an outline. Every outline here has 2 * N of them, so any can turn into any other. */
export const N = 40;
export const path = (pts: readonly P[]) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
export const mixed = (a: readonly P[], b: readonly P[], t: number): P[] => a.map(([x, y], i) => [lerp(x, b[i][0], t), lerp(y, b[i][1], t)]);
export const moved = (pts: readonly P[], x: number, y: number, k = 1, turn = 0, flip = 1): P[] => {
  const [c, s] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)];
  return pts.map(([a, b]) => { const u = a * k * flip, v = b * k; return [x + u * c - v * s, y + u * s + v * c]; });
};

/** "<": `h` is half its height, `w` how thick it is from left to right, `k` how far its arms go back for each pixel they go up. Down its front edge, and back up behind. */
export const chevron = (h: number, w: number, k = 0.62): P[] => {
  const ys = Array.from({length: N}, (_, i) => lerp(-h, h, i / (N - 1)));
  // the point itself has to be one of the points, or the tip is blunt
  ys[N / 2 - 1] = -0.001; ys[N / 2] = 0.001;
  const front = ys.map((y): P => [k * Math.abs(y), y]);
  return [...front, ...front.map(([x, y]): P => [x + w, y]).reverse()];
};

const bez = (a: P, b: P, c: P, d: P, t: number): P => { const u = 1 - t; return [0, 1].map((i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]) as P; };
const curve = (pts: readonly (readonly [P, P, P, P])[], n: number) => along(pts.flatMap(([a, b, c, d], k) => Array.from({length: 25}, (_, i) => bez(a, b, c, d, i / 24)).slice(k ? 1 : 0)), n) as P[];

export const WING = 7;
/** Feather `i` of the left wing, 0 at the tip of the wing and 6 next to the body: the same bent band as "<", with its upper arm along the edge of the wing and its lower arm grown long. (0, 0) is the shoulder. */
export const feather = (i: number): P[] => {
  const u = i / (WING - 1);
  const wrist: P = [lerp(-520, -128, u), lerp(-285, -96, u)];                    // where the arm bends
  const root: P = [lerp(-6, 6, u), lerp(-112, 34, u)];
  const a = lerp(193, 112, u ** 0.92) * (Math.PI / 180);                         // which way the lower arm points
  const long = lerp(430, 270, u ** 0.8), wide = lerp(104, 92, u);
  const d: P = [Math.cos(a), Math.sin(a)], s: P = [d[1], -d[0]];                 // along the lower arm, and across it to the inside of the wing
  const at = (l: number, w: number): P => [wrist[0] + l * long * d[0] + w * wide * s[0], wrist[1] + l * long * d[1] + w * wide * s[1]];
  const bone = (t: number, off: number): P => [lerp(root[0], wrist[0], t), lerp(root[1], wrist[1], t) - off];
  // it goes round the wrist without a corner: the way in and the way out share one direction
  const len = Math.hypot(wrist[0], wrist[1]), e: P = [wrist[0] / len + d[0], wrist[1] / len + d[1]], m = Math.hypot(e[0], e[1]);
  const turn = (l: number): P => { const [x, y] = at(0, -0.12); return [x + (l * e[0]) / m, y + (l * e[1]) / m]; };
  const front = curve([
    [root, bone(0.35, lerp(64, 20, u)), turn(-0.34 * len), turn(0)],
    [turn(0), turn(0.3 * long), at(1.0, -0.42), at(1.0, 0.3)],
  ], N);
  const back = curve([
    [at(1.0, 0.3), at(1.0, 0.95), at(0.6, 1.14), at(0.32, 0.98)],
    [at(0.32, 0.98), at(0.1, 0.86), bone(0.6, -96), [root[0], root[1] + lerp(66, 58, u)]],
  ], N);
  return [...front, ...back];
};

/** The wing beats: every point turns about the shoulder, and the further out it is the later it hears of it, so the tip is dragged through the air. `beat` counts wing beats, `lift` is degrees up and down. */
export const beaten = (pts: readonly P[], beat: number, lift = 14, late = 0.16): P[] =>
  pts.map(([x, y]) => {
    const r = Math.hypot(x, y) / 950;
    const a = ((lift * Math.sin(2 * Math.PI * (beat - late * r)) * Math.min(1, 0.35 + 0.9 * r)) * Math.PI) / 180;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return [x * c - y * s, x * s + y * c];
  });
