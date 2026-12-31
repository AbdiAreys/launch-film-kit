// How deep a picture is, as numbers: one light, how fast a thing passes, and the outline that the next world is seen through. world.tsx draws with them, and docs/parts.md shows how.
import type {Point} from './stretch.ts';
import {zoomed} from './shapes.ts';

/** Where shadows fall, right and down. One light for the whole film: a second one makes paper out of a room and a room out of paper. */
export const LIGHT = [0.35, 1] as const;
/** The shadow of a thing that is `lift` pixels above what lies under it, as a CSS filter: it has the outline of the thing, whatever that is. High up it is wide and pale. */
export const cast = (lift: number, dark = 0.42) => (lift > 0.2 ? `drop-shadow(${(LIGHT[0] * lift).toFixed(1)}px ${(LIGHT[1] * lift).toFixed(1)}px ${(0.9 * lift).toFixed(1)}px rgba(0,0,0,${dark}))` : undefined);

/** How large a layer is about the shape. `z` is how near it is: 0 the ground, 1 the shape, 2 and more in front of it. `come` 0 to 1 brings it from behind to its place, `leave` 0 to 1 takes it past us.
 *  Always the same way, and always faster the nearer it is: that difference is the depth. At `come` 1 and `leave` 0 it is exactly 1, so in a rest nothing drifts. */
export const pass = (z: number, come: number, leave = 0, reach = 1.6) => reach ** (z * (come - 1 + leave));

/** A circle as points. Any other outline round (0, 0) will do as well: the product's button, its mark, a letter (shapes.ts, letters.ts). */
export const round = (r: number, n = 96): Point[] => Array.from({length: n}, (_, i) => [r * Math.cos((2 * Math.PI * i) / n), r * Math.sin((2 * Math.PI * i) / n)]);
/** How near the outline comes to its own middle. */
const least = (pts: readonly Point[]) => Math.min(...pts.map(([x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; const [a, b] = [u - x, v - y]; const t = Math.min(1, Math.max(0, -(x * a + y * b) / (a * a + b * b || 1))); return Math.hypot(x + t * a, y + t * b); }));
export type Opening = {x: number; y: number; w: number; h: number; turn?: number};
/** The outline on its way from the shape itself (0) to one that holds the whole frame (1). It stands round (x, y) in a frame of w by h, and turns by `turn` degrees while it grows. */
export const opened = (shape: readonly Point[], p: number, {x, y, w, h, turn = 0}: Opening): Point[] => {
  const far = Math.max(...[0, w].flatMap((a) => [0, h].map((b) => Math.hypot(a - x, b - y))));
  const k = zoomed(1, Math.max(1, (1.02 * far) / least(shape)), p);
  const [c, s] = [Math.cos((p * turn * Math.PI) / 180), Math.sin((p * turn * Math.PI) / 180)];
  return shape.map(([a, b]) => [x + k * (a * c - b * s), y + k * (a * s + b * c)]);
};
