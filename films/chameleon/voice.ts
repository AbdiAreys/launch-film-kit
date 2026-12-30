// The voice: one print of twenty-four bars. The word changes its language, the print never changes its shape.
import {lerp} from '../../src/engine/motion';
import type {P} from './word';

const PRINT = [0.3, 0.62, 0.95, 0.7, 0.42, 0.78, 1, 0.58, 0.28, 0.14, 0.36, 0.72, 0.5, 0.88, 0.96, 0.64, 0.34, 0.2, 0.46, 0.82, 0.6, 0.38, 0.24, 0.12];
export const BARS = PRINT.length;
/** The bars as outlines, like letters. `say(i, x)` is how much of bar i is spoken: 0 a dot, 1 its whole height. */
export const voice = (x: number, y: number, step: number, tall: number, say: (i: number) => number): {pts: P[][]}[] => PRINT.map((h, i) => {
  const r = step * 0.3; const cx = x + r + i * step; const half = Math.max(r, lerp(r, (tall * h) / 2, say(i)));
  const arc = (cy: number, from: number): P[] => Array.from({length: 11}, (_, k) => { const a = from + (Math.PI * k) / 10; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  const side = (dx: number, a: number, b: number): P[] => Array.from({length: 7}, (_, k) => [cx + dx, lerp(a, b, (k + 1) / 8)]);
  const [top, bottom] = [y - half + r, y + half - r];
  return {pts: [[...arc(top, Math.PI), ...side(r, top, bottom), ...arc(bottom, 0), ...side(-r, bottom, top)]]};
});
