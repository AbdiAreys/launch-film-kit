import {type P2, type Pose, type Rig, STILL} from './Bird';
import {ease, lerp, ramp} from '../../src/engine/motion';
// How a rooster moves: it gathers itself, throws its head up, holds the cry while the comb shakes with it, and lets go.

/** The voice, for spike i: the same in every language, because it is the same bird. `t` counts from the start of the cry. */
export const voice = (t: number, i: number) => 0.5 + 0.28 * Math.sin(t * 0.62 + i * 2.1) + 0.22 * Math.sin(t * 0.97 - i * 1.3 + 1);

/** Time that runs on for `run` frames and then comes to a stop: a cry shakes at first, and then it is one held note and everything stands. */
export const held = (t: number, run = 9) => (t < run ? t : run + 4 * (1 - Math.exp(-(t - run) / 4)));

/** How far into a cry it is: 0 at rest, 1 at full voice. */
export const cry = (f: number, at: number, hold: number) => ramp(f, at - 3, at + 4, ease.snap) * (1 - ramp(f, at + hold, at + hold + 7, ease.inOut));

export const act = (f: number, cries: readonly (readonly [number, number, number?])[], {seed = 0, size = 1, blinks = [] as readonly number[]} = {}): Pose => {
  let [k, breath, jaw] = [0, 0, 0];
  const comb = [0, 0, 0, 0, 0, 0, 0, 0];
  let swing = 0;
  for (const [at, hold, loud = 1] of cries) {
    const c = cry(f, at, hold);
    k = Math.max(k, c * loud);
    breath = Math.max(breath, ramp(f, at - 11, at - 4, ease.inOut) * (1 - ramp(f, at - 4, at + 1, ease.inOut)));
    // shakes: the cry itself, which is coming out between the two halves of the beak
    jaw = Math.max(jaw, c * (0.9 + 0.13 * Math.sin(held(f - at) * 0.8)));
    for (let i = 0; i < 8; i++) comb[i] += c * loud * (0.1 + 0.62 * voice(held(f - at), i));
    const t = f - at;
    if (t > -4) swing += 0.3 * Math.exp(-Math.max(0, t) / 9) * Math.sin(t * 0.42 + 0.6) * ramp(f, at - 4, at, ease.inOut);
    const u = f - at - hold;
    if (u > 0) swing += 0.2 * Math.exp(-u / 8) * Math.sin(u * 0.45);
  }
  const still = 1 - 0.85 * k; // it breathes between the cries and holds its breath in them
  const live = still * Math.sin(f * 0.11 + seed);
  let blink = 0;
  for (const b of blinks) blink = Math.max(blink, ramp(f, b, b + 2, ease.inOut) * (1 - ramp(f, b + 3, b + 6, ease.inOut)));
  return {...STILL, tilt: size * (-0.075 * k + 0.05 * breath + 0.008 * live), nod: size * (-0.13 * k + 0.12 * breath + 0.012 * still * Math.sin(f * 0.17 + seed)), rise: 0.035 * k - 0.02 * breath, jaw: Math.max(0.04, jaw), comb: comb.map((v, i) => v - 0.05 * breath + 0.015 * Math.sin(f * 0.2 + i)), lean: 0.35 * swing + 0.05 * live, wattle: swing + 0.03 * live, time: f + seed * 20, puff: 0.09 * k, blink};
};

const turn = (p: P2, c: P2, a: number): P2 => { const [s, k] = [Math.sin(a), Math.cos(a)]; const [x, y] = [p[0] - c[0], p[1] - c[1]]; return [c[0] + k * x - s * y, c[1] + s * x + k * y]; };
const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Where a place on the bird is once it has moved, for a bird `size` wide at x, y of the frame. */
export const where = (rig: Rig, pose: Pose, p: P2, x: number, y: number, size: number, facing = 1): P2 => {
  const n = 1 - smooth(rig.head[0], rig.head[1], Math.hypot(p[0] - rig.skull[0], p[1] - rig.skull[1]));
  const q = turn(p, rig.skull, pose.nod * facing * n);
  const k = 1 - smooth(rig.neck[0], rig.neck[1], q[1]);
  const s = turn(q, rig.base, pose.tilt * facing * k);
  return [x + s[0] * size, y + (s[1] - pose.rise * k) * size];
};
/** A bird that looks the other way turns the other way. */
export const face = (p: Pose, rig: Rig): Pose => ({...p, tilt: p.tilt * rig.face, nod: p.nod * rig.face, lean: p.lean * rig.face, wattle: p.wattle * rig.face});
export {lerp};
