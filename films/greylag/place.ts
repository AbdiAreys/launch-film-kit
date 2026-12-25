// The table, in millimetres, as somebody sees it who stands over it: x to the right and y down, 0, 0 at the middle of the collar. Where the camera is, where
// the iron is and how much of the shirt it has done, each a pure function of the frame. No React here, so a plain script can ask it anything.
import {clamp01, ease, keyed, lerp, ramp} from '../../src/engine/motion.ts';
import {T} from './timing.ts';

const {land, first, second, whole, collar} = T;
const turn = (i: number) => whole.from + whole.events.turn[i];

/** What the film says: the first two are written by the stripes of the shirt, the rest is on the label. */
export const LINES = ['Nine hours in a suitcase.', 'One minute on a towel.'] as const;
export const NAME = 'Greylag';
export const WHAT = 'The suitcase iron';
export const ADDRESS = 'greylag.example';

/** Stripes run down the shirt, one every PITCH. Two of them turn into writing: which one, and where the writing starts. */
export const PITCH = 15;
export const STRIPE = 4.4;
export const ROWS = [{x: 60, y: 456}, {x: 120, y: 456}] as const;
export const LETTER = 14.5;

/** The camera: the point of the table in the middle, frame pixels for each millimetre, and how far it is turned. */
export type View = {x: number; y: number; z: number; r: number};
const QUARTER = -Math.PI / 2;
export const viewAt = (f: number): View => {
  const [a, b] = [second.from + second.events.pull, turn(1) + 4];
  const [c, d] = [collar.from + collar.events.lift + 4, collar.from + collar.events.rest];
  const go = (keys: [number, number, ((t: number) => number)?][]) => keyed(f, keys);
  return {
    x: go([[land.from - 6, 78], [first.from, 90, ease.arrive], [a, 90], [b, 0, ease.inOut], [c, 0], [d, 70, ease.inOut]]),
    y: go([[land.from - 6, 330], [first.from, 300, ease.arrive], [a, 300], [b, 112, ease.inOut], [c, 112], [d, -48, ease.inOut]]),
    z: Math.exp(go([[land.from - 6, Math.log(7.6)], [first.from, Math.log(5.4), ease.arrive], [a, Math.log(5.4)], [b, Math.log(3.4), ease.inOut], [c, Math.log(3.4)], [d, Math.log(6.1), ease.inOut]])),
    r: go([[a, QUARTER], [b, 0, ease.inOut]]),
  };
};
export const cssOf = (v: View) => `translate(960px, 540px) rotate(${(-v.r * 180) / Math.PI}deg) scale(${v.z}) translate(${-v.x}px, ${-v.y}px)`;

/** The shirt was packed rolled up. Where the roll touches the towel while it runs out towards the collar, how thick it still is,
 * and how much the cloth behind it still shivers: not at all by the time it is flat. */
export const rollAt = (f: number) => {
  const t = clamp01((f - land.from + 1) / (land.events.flat + 1));
  return {y: lerp(392, 62, t * (1.25 - 0.25 * t)), r: lerp(36, 24, t), shiver: 1 - t ** 3};
};

/** The iron is 84 mm wide and 150 long. A pass is one stroke along the stripes: the nose goes from `y0` to `y1` between two frames. */
export const IRON = {w: 84, long: 150};
type Pass = {x: number; a: number; b: number; y0: number; y1: number};
const UNDER = 112; // the nose stops here below the collar
const LOW = 150; // and here its heel is at the edge of the picture, so all of the stripe has been under it
const HOP = 3; // frames to each side of a beat, to get from one stroke to the next
export const PASSES: readonly Pass[] = [
  {x: 55, a: land.from + land.events.enter, b: first.from + first.events.end, y0: 482, y1: UNDER},
  {x: 122, a: second.from + second.events.back, b: second.from + second.events.end, y0: 96, y1: 505},
  {x: 189, a: turn(0) - 21, b: turn(0) - HOP, y0: 420, y1: 12},
  {x: 256, a: turn(0) + HOP, b: turn(1), y0: 34, y1: LOW},
  {x: -55, a: turn(2) - 1, b: turn(3) - HOP, y0: LOW, y1: UNDER},
  {x: -122, a: turn(3) + HOP, b: turn(4) - HOP, y0: 14, y1: LOW},
  {x: -189, a: turn(4) + HOP, b: turn(5) - HOP, y0: LOW, y1: 12},
  {x: -256, a: turn(5) + HOP, b: collar.from + collar.events.lift, y0: 34, y1: LOW},
];
const last = PASSES[PASSES.length - 1];
const noseIn = (p: Pass, f: number) => lerp(p.y0, p.y1, ramp(f, p.a, p.b, ease.inOut));

/** Where the iron rests: on its cork, beside the collar. */
export const REST = {x: 172, y: -132};
export const CORK = {x: 172, y: -58, r: 82};
/** Nose of the iron, how far it is off the cloth (0 to 1), and whether it is pushing steam. */
export const ironAt = (f: number) => {
  const [up, down, off, rest] = [collar.from + collar.events.lift, collar.from + collar.events.press, collar.from + collar.events.off, collar.from + collar.events.rest];
  if (f >= up) {
    const lift = ramp(f, up, up + 7, ease.inOut) * (1 - ramp(f, down - 7, down, ease.inOut)) + ramp(f, off, off + 7, ease.inOut) * (1 - ramp(f, rest - 8, rest, ease.in));
    return {
      x: keyed(f, [[up, last.x], [down, 0, ease.inOut], [off, 0], [rest, REST.x, ease.inOut]]),
      y: keyed(f, [[up, last.y1], [down, -84, ease.inOut], [off, -84], [rest, REST.y, ease.inOut]]),
      lift, // it breathes out once when it is put down
      steam: ramp(f, down - 1, down + 3, ease.out) * (1 - ramp(f, off, off + 5, ease.linear)) + 0.8 * ramp(f, rest - 1, rest + 1, ease.linear) * (1 - ramp(f, rest + 4, rest + 26, ease.linear)),
    };
  }
  const i = PASSES.reduce((n, p, j) => (f >= p.a ? j : n), 0);
  const p = PASSES[i];
  const next = PASSES[i + 1];
  const t = next && f > p.b ? ramp(f, p.b, next.a, ease.inOut) : 0;
  // it is picked up to get from one half of the shirt to the other
  const over = next && Math.abs(next.x - p.x) > 100 ? 0.8 * Math.sin(Math.PI * t) : 0;
  const speed = Math.abs(noseIn(p, f + 0.5) - noseIn(p, f - 0.5));
  return {x: next ? lerp(p.x, next.x, t) : p.x, y: next ? lerp(noseIn(p, f), next.y0, t) : noseIn(p, f), lift: over, steam: clamp01(speed / 7)};
};

const soft = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};
/** How creased the shirt still is at a point: 1 as it came out of the case, 0 where the iron has been. The change happens under the sole, where nobody sees it. */
export const creasedAt = (x: number, y: number, f: number) => {
  let done = 0;
  for (const p of PASSES) {
    if (f <= p.a) continue;
    // a stroke is 88 mm wide with soft sides; the band with the buttons is done together with the strokes beside it
    const side = Math.max(soft((44 - Math.abs(x - p.x)) / 18), Math.abs(p.x) === 55 ? 0.62 * soft((30 - Math.abs(x)) / 10) : 0);
    if (!side) continue;
    const nose = noseIn(p, f);
    const behind = p.y1 < p.y0 ? (y - nose - 12) / 60 : (nose + IRON.long - 12 - y) / 60;
    // steam finishes what the nose cannot reach
    done += side * Math.max(soft(behind), ramp(f, p.b - 2, p.b + 12, ease.inOut));
  }
  return 1 - Math.min(1, done);
};
/** The label in the collar gets the same treatment, once. */
export const labelCreased = (f: number) => 1 - ramp(f, collar.from + collar.events.press, collar.from + collar.events.press + 10, ease.inOut);

/** The outline of the shirt: where the shoulder is, for a distance from the middle. */
export const shoulderY = (ax: number) => (ax < 262 ? -12 + (ax - 88) * 0.287 : 38 + (ax - 262) * 0.62);
/** The seam between the body and the sleeve. */
export const seamX = (y: number) => 262 - 24 * soft((y - 38) / 90) + 12 * soft((y - 170) / 200);
export const BUTTONS = [122, 207, 292, 377, 462] as const;
