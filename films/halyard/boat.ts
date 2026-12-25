// Where the boats are, at any frame. Pure maths: the picture, the wake and the camera all ask here.
import {ease, keyed, lerp, ramp} from '../../src/engine/motion.ts';
import type {Point} from '../../src/engine/stretch.ts';
import {HELM} from './timing.ts';

export type Placing = {x: number; y: number; s: number; head: number};
const START: Point = [900, 500];
const keys = (k: readonly (readonly [number, number])[]) => k.map(([f, v]) => [f, v, ease.inOut] as const);
const TURN = keys(HELM.turn);
const SPEED = keys(HELM.speed);
export const headingAt = (f: number) => keyed(f, TURN);
export const speedAt = (f: number) => keyed(f, SPEED);

const trail: Point[] = [START];
/** Tern at frame f: it goes where it points, at its speed. Worked out once, frame by frame, and remembered. */
export const tern = (f: number): Placing => {
  const n = Math.max(0, f);
  while (trail.length <= Math.ceil(n) + 1) {
    const i = trail.length - 1;
    const a = (headingAt(i + 0.5) * Math.PI) / 180;
    trail.push([trail[i][0] + Math.cos(a) * speedAt(i + 0.5), trail[i][1] + Math.sin(a) * speedAt(i + 0.5)]);
  }
  const k = Math.floor(n);
  return {x: lerp(trail[k][0], trail[k + 1][0], n - k), y: lerp(trail[k][1], trail[k + 1][1], n - k), s: 1, head: headingAt(n)};
};
/** A point of a boat, in the world. */
export const aboard = (b: Placing, [x, y]: Point): Point => {
  const a = (b.head * Math.PI) / 180;
  return [b.x + (x * Math.cos(a) - y * Math.sin(a)) * b.s, b.y + (x * Math.sin(a) + y * Math.cos(a)) * b.s];
};
export const PLACES = {helm: [-232, 6] as Point, trim: [-108, -62] as Point, bow: [214, 0] as Point, mast: [94, 0] as Point};

/** The wake, from the stern back: where the stern has been, and while the boat is slow the water it has run through. */
export const wakeOf = (f: number): Point[] => {
  const run = 38 * (1 - ramp(f, HELM.speed[1][0], HELM.speed[3][0], ease.inOut));
  return Array.from({length: 40}, (_, i) => {
    const b = tern(f - i * 1.6);
    return aboard(b, [-306 - i * run, 14 * Math.sin((i * 1.3 - f / 4) / 2.2) * Math.min(1, i / 6)]);
  });
};
