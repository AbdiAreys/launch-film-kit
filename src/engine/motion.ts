import {Easing, interpolate, spring} from 'remotion';
import {FPS} from './grid';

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
  linear: (t: number) => t, // constant camera drifts only
};

/** 0..1 between frames a and b with an easing curve. */
export const ramp = (f: number, a: number, b: number, e: (t: number) => number = ease.out) =>
  interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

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

/** Press curve for a click or a key at frame `at`: down fast, up soft. 0..1. */
export const press = (f: number, at: number, hold = 2) =>
  f < at - 2 ? 0 : f < at ? ramp(f, at - 2, at, ease.out) : 1 - ramp(f, at + hold, at + hold + 7, ease.out);

/** Deterministic pseudo-random in [0,1) from a number. Never Math.random(): every render must match. */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
