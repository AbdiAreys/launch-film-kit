import {clamp01, lerp, rand} from './motion.ts';

// A picture cell breaking away: when it leaves, and where it is a number of frames later. Pure maths, no canvas.

export type Crumb = {x: number; y: number; z: number; s: number; turn: number; tilt: number; pale: number; o: number};

const lattice = (ix: number, iy: number, seed: number) =>
  rand(Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263) + Math.imul(seed | 0, 1442695041));

/** Per-cell random in [0,1); k picks a different stream for the same cell. */
const rnd = (cx: number, cy: number, seed: number, k: number) => rand(lattice(cx, cy, seed) + k * 7919.137 + 13.37);

/** Smooth value noise, bilinear over cells of 9, 0..1. */
const noise = (x: number, y: number, seed: number) => {
  const gx = Math.floor(x / 9);
  const gy = Math.floor(y / 9);
  const fx = x / 9 - gx;
  const fy = y / 9 - gy;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = lattice(gx, gy, seed);
  const b = lattice(gx + 1, gy, seed);
  const c = lattice(gx, gy + 1, seed);
  const d = lattice(gx + 1, gy + 1, seed);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
};

/** 0..1: when this cell goes. The right edge goes first, with a ragged, islanded edge. */
export const leaves = (cx: number, cy: number, cols: number, rows: number, seed: number): number =>
  clamp01(0.7 * (1 - cx / cols) + 0.16 * noise(cx + 0.5, cy + 0.5, seed) + 0.14 * rnd(cx, cy, seed, 0.5));

/** The three phases as frame spans: lift, scatter, and the pull to the point, which starts per cell. */
export const spans = (seed = 1, cx = 0, cy = 0) => {
  const pull = 12 + 8 * rnd(cx, cy, seed, 7);
  return {lift: [0, 4] as [number, number], scatter: [4, 16] as [number, number], pull: [pull, pull + 15] as [number, number]};
};

/** Where a cell is `age` frames after it left. `cell` is the size of one cell in pixels; s is a fraction of it. */
export const crumb = (age: number, cx: number, cy: number, home: {x: number; y: number}, to: {x: number; y: number}, cell: number, seed: number): Crumb => {
  void cell;
  const a = Math.max(0, age);
  const turnMax = (rnd(cx, cy, seed, 1) - 0.5) * 0.9;
  const tiltMax = (rnd(cx, cy, seed, 2) - 0.5) * 0.9;
  const vx = 13 + 16 * rnd(cx, cy, seed, 3);
  const vy = (rnd(cx, cy, seed, 4) - 0.62) * 15;
  const phx = rnd(cx, cy, seed, 5) * 6.28;
  const phy = rnd(cx, cy, seed, 6) * 6.28;
  const pullAt = 12 + 8 * rnd(cx, cy, seed, 7);
  const offX = (rnd(cx, cy, seed, 8) - 0.5) * 300;
  const offY = rnd(cx, cy, seed, 9) * 40;

  let x: number;
  let y: number;
  let z: number;
  let s: number;
  let turn: number;
  let tilt: number;

  if (a <= 4) {
    const p = clamp01(a / 4);
    x = home.x + 10 * p;
    y = home.y;
    z = 60 * p;
    s = lerp(1, 0.82, p);
    turn = p === 0 ? 0 : turnMax * p;
    tilt = p === 0 ? 0 : tiltMax * p;
  } else {
    const t = a - 4;
    const travel = 9 * (1 - Math.exp(-t / 9));
    const swirl = clamp01(t / 6);
    x = home.x + 10 + vx * travel + 22 * Math.sin(a * 0.21 + phx) * swirl;
    y = home.y + vy * travel + 16 * Math.cos(a * 0.18 + phy) * swirl;
    z = 60;
    s = lerp(0.82, 0.34, clamp01(t / 10));
    turn = turnMax;
    tilt = tiltMax;
  }

  const pale = clamp01((a - 3) / 9);
  let o = 1;
  const pt = (a - pullAt) / 15;
  if (pt > 0) {
    const u = clamp01(pt) ** 2.2;
    x = lerp(x, to.x + offX, u);
    y = lerp(y, to.y + offY, u);
    s = lerp(s, 0.16, u);
  }
  if (a > pullAt + 11) o = 1 - clamp01((a - (pullAt + 11)) / 4);

  return {x, y, z, s, turn, tilt, pale, o};
};
