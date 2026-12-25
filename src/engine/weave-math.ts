import {rand} from './motion.ts';

/** Number of weave stages: dots, small triangles, big triangles, lattice, checkerboard, solid. */
export const WEAVES = 6;

const STARTS = [0, 2.4, 4.8, 6.6, 8.4, 9.8];
const LEN = 14;

/** Whether pixel (x, y) is on at a stage, clamped to the last stage; a negative stage is always off. */
export const woven = (stage: number, x: number, y: number): boolean => {
  if (stage < 0) return false;
  const s = Math.min(WEAVES - 1, Math.floor(stage));
  if (s === 0) return x % 5 === 0 && y % 5 === 0;
  if (s === 1) {
    const u = x % 5;
    const v = y % 5;
    return (u + v) % 2 === 0 && u + v >= 4 && v >= 1 && v <= 3;
  }
  if (s === 2) {
    const u = x % 8;
    const v = y % 8;
    return v < 7 && (u + v) % 2 === 0 && u + v >= 7;
  }
  if (s === 3) return (x + y) % 8 === 0 || ((x - y) % 8 + 8) % 8 === 0 || ((x + y) % 8 === 4 && ((x - y) % 8 + 8) % 8 === 4);
  if (s === 4) return (x + y) % 2 === 0;
  return true;
};

/** Stage of pixel (x, y) at frame f: blocks of `block` pixels share one time, spread across `cols` block columns; `seed` picks the jitter. */
export const weaveStage = (f: number, x: number, y: number, cols: number, seed: number, block: [number, number] = [5, 4]): number => {
  const bw = Math.max(1, block[0]);
  const bh = Math.max(1, block[1]);
  const bx = Math.floor(x / bw);
  const by = Math.floor(y / bh);
  const late = 2.6 * (1 - bx / Math.max(1, cols - 1));
  const jitter = (rand(seed + bx * 73856093 + by * 19349663) - 0.5) * 2.2;
  let stage = -1;
  for (let k = 0; k < WEAVES; k++) if (f >= STARTS[k] + late + (k >= 3 ? jitter : 0)) stage = k;
  return stage;
};

/** The same build run backwards over its 14 frames. */
export const unwoven = (f: number, x: number, y: number, cols: number, seed: number, block: [number, number] = [5, 4]): number => weaveStage(LEN - f, x, y, cols, seed, block);
