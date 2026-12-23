import {Easing, interpolate, spring} from 'remotion';
import {FPS} from './grid.ts';

// The motion curves. They are tuned as a set: use these before inventing another.

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** The 30 fps frame a (possibly fractional) frame falls in. The 60 fps master evaluates the film at half frames.
 * Anything stepped on purpose (typing, 12 fps poses, blinks) reads grid(f), so it steps on the same frames in both
 * masters. Continuous motion (springs, ramps, camera) reads f as it is and gets the extra smoothness. */
export const grid = (f: number) => Math.floor(f + 1e-6);

export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1), // arrivals
  arrive: Easing.bezier(0.15, 0.7, 0.25, 1), // windows, cards and pull-backs over about 18 frames, as measured on the films in docs/craft-motion.md
  travel: Easing.bezier(0.35, 0.3, 0.05, 1), // a camera that starts from rest in view, over 22 to 35 frames
  inOut: Easing.bezier(0.65, 0, 0.35, 1), // camera moves
  in: Easing.bezier(0.55, 0, 0.9, 0.3), // diving into a hole: speed builds to the cut
  leave: Easing.bezier(0.7, 0, 0.84, 0), // type and panels leaving: faster than they came, 10 to 13 frames
  snap: Easing.bezier(0.2, 0.9, 0.1, 1), // a hard snap with a soft landing
  fall: (t: number) => t * t, // gravity
  linear: (t: number) => t, // things that travel at one speed, and full turns; never a slow drift of the camera
  sway: (t: number) => 0.5 - Math.cos(Math.PI * t) / 2, // water, cloth, a hand: no hurry at either end
};

/** 0..1 between frames a and b with an easing curve. For a thing that never starts, use a frame far away (1e6), not Infinity. */
export const ramp = (f: number, a: number, b: number, e: (t: number) => number = ease.out) => {
  if (![f, a, b].every(Number.isFinite)) throw new Error(`ramp needs three real frame numbers; it got ramp(${f}, ${a}, ${b}). NaN or undefined is usually an event that timing.ts does not have; for "never", use 1e6 and not Infinity.`);
  if (b <= a) throw new Error(`ramp needs its second frame after its first; it got ramp(${f}, ${a}, ${b}), which starts at ${a} and ends at ${b}.`);
  return interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
};

// Two shots, one move. The shot before a cut gathers speed right up to it, and the next one starts at that speed and brakes. The two halves are
// worked out together, because a curve chosen for each half alone gives a jolt at the cut: the old zoom left at 12.8% a frame and landed at 1.8%.
const GATHER = 2.4;
const BRAKE = {zoom: 6, whip: 4};
const share = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
/** How much of a braking move of `n` frames is done after its first frame. */
const first = (n: number, power: number) => 1 - (1 - 1 / n) ** power;

/** 0..1 between frames a and b, gathering speed to the end: the way out of a shot. */
export const gather = (f: number, a: number, b: number) => share(f, a, b) ** GATHER;
/** 0..1 between frames a and b, fast at once and braking for a long time: the way into the next one. */
export const brake = (f: number, a: number, b: number, power = BRAKE.whip) => 1 - (1 - share(f, a, b)) ** power;

/** How far the next shot should travel so that its first step is as long as the last step of the shot before, a little less. */
export const carriedReach = (reach: number, out: number, into: number, power = BRAKE.whip) => (0.92 * reach * (1 - gather(out - 1, 0, out))) / first(into, power);

/** The shot before a zoom, `f` counted from its start: all the way in (1 + amount) on its last frame, `len` - 1. */
export const pushOut = (f: number, len: number, amount = 0.35, frames = 10) => (1 + amount) ** gather(f, len - 1 - frames, len - 1);

/** The shot after a zoom goes on at the same speed and stops at `rest`. It starts a little smaller than the frame (0.86 at the least), for two frames or so. */
export const pushIn = (f: number, amount = 0.35, out = 10, frames = 14, rest = 1.06) => {
  const travel = Math.min(Math.log(rest / 0.86), Math.max(Math.log(rest), carriedReach(Math.log(1 + amount), out, frames, BRAKE.zoom)));
  return rest * Math.exp(-travel * (1 - brake(f, 0, frames, BRAKE.zoom)));
};

/** A spring that starts at frame `from`; 0 before it. */
export const sp = (f: number, from: number, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) =>
  f < from
    ? 0
    : spring({frame: f - from, fps: FPS, config: {damping: cfg.damping ?? 14, stiffness: cfg.stiffness ?? 170, mass: cfg.mass ?? 0.7}});

/** A tight spring with a small overshoot, for snaps. */
export const snap = (f: number, from: number) => sp(f, from, {damping: 12, stiffness: 260, mass: 0.6});
/** A settle with no overshoot. */
export const settle = (f: number, from: number) => sp(f, from, {damping: 26, stiffness: 140, mass: 0.9});
/** The popover spring: scale = 0.94 + 0.06 * pop. */
export const pop = (f: number, from: number) => sp(f, from, {damping: 13, stiffness: 320, mass: 0.55});

/** A knock that dies away: 1 at frame `at`, ringing down to 0. For a frame or a line that takes a hit. */
export const knock = (f: number, at: number, decay = 3.2, period = 5) =>
  f < at ? 0 : Math.exp(-(f - at) / decay) * Math.cos(((f - at) / period) * Math.PI * 2);

/** What a pluck does to a thing: nothing, up to 1 in three frames around `at`, and dying away. Give each letter or card its own `at`
 * and add it to its size or weight: they are played one after another, like strings. */
export const pluck = (f: number, at: number, fade = 4) => (f < at - 2 ? 0 : f < at + 1 ? ease.inOut((f - at + 2) / 3) : Math.exp(-(f - at - 1) / fade));
/** A swell that passes by: 1 at `at`, gone about two `wide` either side. With `at` growing along a row, a wave runs through it. */
export const swell = (f: number, at: number, wide = 3) => Math.exp(-(((f - at) / wide) ** 2));

/** Press curve for a click or a key at frame `at`: down fast, up soft. 0..1. */
export const press = (f: number, at: number, hold = 2) =>
  f < at - 2 ? 0 : f < at ? ramp(f, at - 2, at, ease.out) : 1 - ramp(f, at + hold, at + hold + 7, ease.out);

/** Deterministic pseudo-random in [0,1) from a number. Never Math.random(): every render must match. */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** A smooth path through keyed values: [frame, value...]. The camera never stops at a key, it passes through it. */
export const track = (f: number, keys: readonly (readonly number[])[]): number[] => {
  const n = keys.length;
  if (f <= keys[0][0]) return keys[0].slice(1);
  if (f >= keys[n - 1][0]) return keys[n - 1].slice(1);
  const i = keys.findIndex((k, j) => f >= k[0] && f < keys[j + 1][0]);
  const [a, b] = [keys[i], keys[i + 1]];
  const span = b[0] - a[0];
  const t = (f - a[0]) / span;
  const [t2, t3] = [t * t, t * t * t];
  return a.slice(1).map((v0, d) => {
    const v1 = b[d + 1];
    // the slope through a key is that of its neighbours, and the path starts and ends at rest
    const m0 = i > 0 ? ((v1 - keys[i - 1][d + 1]) / (b[0] - keys[i - 1][0])) * span : 0;
    const m1 = i + 2 < n ? ((keys[i + 2][d + 1] - v0) / (keys[i + 2][0] - a[0])) * span : 0;
    return (2 * t3 - 3 * t2 + 1) * v0 + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * v1 + (t3 - t2) * m1;
  });
};

/** A value that rests at its keys: [frame, value, easing into it]. Between two keys it moves with the second one's easing
 * (ease.inOut when none is given). For a tide, a focus, a camera that stops to look; `track` is for one that passes through. */
export const keyed = (f: number, keys: readonly (readonly [number, number, ((t: number) => number)?])[]): number => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [b, to, e] = keys[i];
    const [a, from] = keys[i - 1];
    if (f <= b) return lerp(from, to, (e ?? ease.inOut)(clamp01((f - a) / Math.max(1e-6, b - a))));
  }
  return keys[keys.length - 1][1];
};
