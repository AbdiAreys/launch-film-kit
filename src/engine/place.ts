// One place, one camera: the arithmetic of a film that is a single world somebody travels through (docs/native.md). World pixels: a
// view is the point in the middle of the frame and how large things are there.
import {lerp, ramp, ease} from './motion.ts';

export type View = {x: number; y: number; z: number};
const [W, H] = [1920, 1080];

/** From one view to another. Size changes evenly to the eye, and the frame turns round one still point, so a dive never swings. */
export const between = (a: View, b: View, t: number): View => {
  const z = a.z * (b.z / a.z) ** t;
  const w = Math.abs(Math.log(b.z / a.z)) < 0.02 ? t : (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z);
  return {x: lerp(a.x, b.x, w), y: lerp(a.y, b.y, w), z};
};

/** A path through keyed values, [frame, value...], that passes through every key and never turns back between two of them. It slows for a
 * thing and does not stop. (`track` in motion.ts can swing a little past a key; for a camera over a long line that shows.) */
export const glide = (f: number, keys: readonly (readonly number[])[]): number[] => {
  const n = keys.length;
  if (f <= keys[0][0]) return keys[0].slice(1);
  if (f >= keys[n - 1][0]) return keys[n - 1].slice(1);
  const i = keys.findIndex((k, j) => f >= k[0] && f < keys[j + 1][0]);
  return keys[0].slice(1).map((_, d) => {
    const v = (j: number) => keys[j][d + 1];
    const slope = (j: number) => (v(j + 1) - v(j)) / (keys[j + 1][0] - keys[j][0]);
    const at = (j: number) => {
      if (j === 0 || j === n - 1) return 0;
      const [a, b] = [slope(j - 1), slope(j)];
      return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
    };
    const span = keys[i + 1][0] - keys[i][0];
    const t = (f - keys[i][0]) / span;
    const [t2, t3] = [t * t, t * t * t];
    return (2 * t3 - 3 * t2 + 1) * v(i) + (t3 - 2 * t2 + t) * span * at(i) + (-2 * t3 + 3 * t2) * v(i + 1) + (t3 - t2) * span * at(i + 1);
  });
};

/** A camera that rests at views: [from frame, to frame, view], in order. Between two of them it travels, and it is on its way until it lands. */
export const visits = (f: number, first: View, moves: readonly (readonly [number, number, View, ((t: number) => number)?])[]): View =>
  moves.reduce((v, [a, b, to, e]) => between(v, to, ramp(f, a, b, e ?? ease.travel)), first);

/** Where a point of the world is in the frame, and the CSS that puts the whole world there. */
export const see = (c: View, x: number, y: number) => ({x: W / 2 + (x - c.x) * c.z, y: H / 2 + (y - c.y) * c.z});
export const worldAt = (c: View) => `translate(${W / 2 - c.x * c.z}px, ${H / 2 - c.y * c.z}px) scale(${c.z})`;
