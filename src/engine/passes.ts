// What can be done to a picture's pixels in the collage look (docs/collage.md): coarse squares, characters, dots, a smear, a negative,
// two tones, grain. Plain arrays in and out, no React and no canvas, so every pass can be tested in node. collage.tsx draws them.
import {clamp01, lerp, rand} from './motion.ts';

/** Pixels, four bytes each, as a canvas gives them. */
export type Pixels = {width: number; height: number; data: Uint8ClampedArray};
export type Rgb = readonly [number, number, number];
/** How far each point has changed, 0..1, at a place inside the picture, in pixels. `sweep` and `spread` in tech.tsx make them. */
export type Where = (x: number, y: number) => number;

const light = (r: number, g: number, b: number) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
export const rgb = (hex: string): Rgb => {
  const m = hex.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) throw new Error(`"${hex}" is not a colour like #0A0B0C.`);
  return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
};

/** The picture's average brightness, 0..1. */
export const brightness = ({data}: Pixels) => {
  let [sum, n] = [0, 0];
  for (let i = 0; i < data.length; i += 64, n++) sum += light(data[i], data[i + 1], data[i + 2]);
  return n ? sum / n : 0;
};
/** How much to brighten a picture so that a run of them does not flicker: each goes most of the way to `level`. */
export const evenOut = (now: number, level: number) => Math.min(1.9, Math.max(0.55, (level / Math.max(0.02, now)) ** 0.8));

export type Cells = {cell: number; cols: number; rows: number; color: Uint8ClampedArray; light: Float32Array};
/** The average colour and brightness of each square of `cell` pixels. */
export const cells = ({width, height, data}: Pixels, cell: number): Cells => {
  const size = Math.max(1, Math.round(cell));
  const [cols, rows] = [Math.ceil(width / size), Math.ceil(height / size)];
  const color = new Uint8ClampedArray(cols * rows * 3);
  const bright = new Float32Array(cols * rows);
  const step = Math.max(1, Math.floor(size / 6));
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      let [R, G, B, n] = [0, 0, 0, 0];
      for (let y = r * size; y < Math.min(height, (r + 1) * size); y += step)
        for (let x = c * size; x < Math.min(width, (c + 1) * size); x += step, n++) {
          const i = (y * width + x) * 4;
          R += data[i];
          G += data[i + 1];
          B += data[i + 2];
        }
      const k = r * cols + c;
      color.set([R / n, G / n, B / n], k * 3);
      bright[k] = light(R / n, G / n, B / n);
    }
  return {cell: size, cols, rows, color, light: bright};
};

/** Coarse squares. A picture arrives as a few large ones and comes sharp: run `cell` 90, 48, 24, 12, 1, each held 2 frames. */
export const coarse = (p: Pixels, cell: number, where?: Where): Pixels => {
  if (cell <= 1) return p;
  const g = cells(p, cell);
  const out = new Uint8ClampedArray(p.data);
  for (let y = 0; y < p.height; y++)
    for (let x = 0; x < p.width; x++) {
      const [c, r] = [Math.floor(x / g.cell), Math.floor(y / g.cell)];
      if (where && where((c + 0.5) * g.cell, (r + 0.5) * g.cell) < 0.5) continue;
      const k = (r * g.cols + c) * 3;
      out.set([g.color[k], g.color[k + 1], g.color[k + 2]], (y * p.width + x) * 4);
    }
  return {data: out, width: p.width, height: p.height};
};

/** Which character stands for a brightness. `ramp` runs from the emptiest to the fullest. */
export const charFor = (v: number, ramp: string) => ramp[Math.min(ramp.length - 1, Math.floor(clamp01(v) * ramp.length))];

/** The cut that tears: bands of rows are dragged sideways by different lengths and burn towards white. 0 is the picture, 1 is gone.
 * Three frames out (0.35, 0.7, 1) and three in (0.8, 0.4, 0.1) is the whole cut. */
export const smear = ({width, height, data}: Pixels, amount: number, seed = 1, burn = 0.5): Pixels => {
  const a = clamp01(amount);
  if (a === 0) return {width, height, data};
  const out = new Uint8ClampedArray(data.length);
  let y = 0;
  for (let band = 0; y < height; band++) {
    const tall = Math.max(2, Math.round(height * (0.006 + 0.07 * rand(seed * 97 + band) ** 2)));
    const long = Math.round(width * a * (0.04 + 0.7 * rand(seed * 31 + band * 7) ** 2));
    const side = rand(seed * 13 + band * 3) < 0.5 ? -1 : 1;
    const white = clamp01(a * burn * (0.3 + 1.4 * rand(seed * 5 + band * 11)));
    for (const end = Math.min(height, y + tall); y < end; y++) {
      // each row is the running average of the pixels it was dragged over
      let [R, G, B] = [0, 0, 0];
      const at = (x: number) => (y * width + Math.min(width - 1, Math.max(0, side > 0 ? x : width - 1 - x))) * 4;
      for (let x = -long; x <= 0; x++) {
        const i = at(x);
        R += data[i];
        G += data[i + 1];
        B += data[i + 2];
      }
      for (let x = 0; x < width; x++) {
        const o = at(x);
        const n = long + 1;
        out[o] = lerp(R / n, 255, white);
        out[o + 1] = lerp(G / n, 255, white);
        out[o + 2] = lerp(B / n, 255, white);
        out[o + 3] = 255;
        const [gone, next] = [at(x - long), at(x + 1)];
        R += data[next] - data[gone];
        G += data[next + 1] - data[gone + 1];
        B += data[next + 2] - data[gone + 2];
      }
    }
  }
  return {width, height, data: out};
};

/** The picture's negative, where `where` says so: half a face, half its x-ray. */
export const negative = (p: Pixels, where: Where = () => 1): Pixels => {
  const out = new Uint8ClampedArray(p.data);
  for (let y = 0; y < p.height; y++)
    for (let x = 0; x < p.width; x++) {
      const t = clamp01(where(x, y));
      if (!t) continue;
      const i = (y * p.width + x) * 4;
      for (let k = 0; k < 3; k++) out[i + k] = lerp(out[i + k], 255 - out[i + k], t);
    }
  return {data: out, width: p.width, height: p.height};
};

/** One grade for pictures from everywhere: the shadows go to `dark`, the lights to `bright`, and `keep` of the own colour stays.
 * `crush` steepens it. This is what makes a museum, a space agency and a phone look like one film. */
export const tone = (p: Pixels, {dark, bright, keep = 0.35, crush = 1.25, gain = 1}: {dark: string; bright: string; keep?: number; crush?: number; gain?: number}): Pixels => {
  const [lo, hi] = [rgb(dark), rgb(bright)];
  const out = new Uint8ClampedArray(p.data);
  for (let i = 0; i < out.length; i += 4) {
    const v = clamp01(light(out[i], out[i + 1], out[i + 2]) * gain);
    const s = v < 0.5 ? 0.5 * (2 * v) ** crush : 1 - 0.5 * (2 - 2 * v) ** crush;
    for (let k = 0; k < 3; k++) out[i + k] = lerp(lerp(lo[k], hi[k], s), out[i + k] * gain, keep);
  }
  return {data: out, width: p.width, height: p.height};
};

/** The grain of a fast film, on a picture and never on type or on the product. It changes every second frame. */
export const grain = (p: Pixels, amount: number, f: number, size = 2): Pixels => {
  const out = new Uint8ClampedArray(p.data);
  const seed = Math.floor(f / 2) * 7919;
  for (let y = 0; y < p.height; y++)
    for (let x = 0; x < p.width; x++) {
      let h = Math.imul(Math.floor(x / size), 374761393) ^ Math.imul(Math.floor(y / size) + seed, 668265263);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      const n = (((h ^ (h >>> 16)) >>> 0) / 4294967296 - 0.5) * amount * 255;
      const i = (y * p.width + x) * 4;
      for (let k = 0; k < 3; k++) out[i + k] += n;
    }
  return {data: out, width: p.width, height: p.height};
};

/** The frames of a burst: `count` cuts from `at`, first `slow` frames apart and then faster, down to `fast`. The last one is the one to
 * hold. */
export const burstAt = (at: number, count: number, slow = 6, fast = 3) => {
  const out = [at];
  for (let i = 1; i < count; i++) out.push(out[i - 1] + Math.round(lerp(slow, fast, count > 2 ? (i - 1) / (count - 2) : 0)));
  return out;
};
