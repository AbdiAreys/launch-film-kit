// A striped shirt on a towel, worked out one pixel at a time. The creases are a landscape a few millimetres high: it bends the stripes, it bends the writing in them, and it
// is lit from one side. Multiply it by how creased the cloth still is and it goes flat. Arithmetic on an array: no WebGL, no model.
import {rand} from '../../src/engine/motion.ts';
import {LETTER, PITCH, ROWS, STRIPE, type View, creasedAt, seamX, shoulderY} from './place.ts';
import {T} from './timing.ts';

type RGB = readonly [number, number, number];
export const INK = {cloth: [250, 249, 245] as RGB, stripe: [38, 58, 208] as RGB, towel: [246, 168, 190] as RGB};
/** What a shadow does to white cotton: it turns blue before it turns grey. */
const DIM: RGB = [0.5, 0.56, 0.76];

const hash = Array.from({length: 4096}, (_, i) => rand(i * 7 + 3));
const lattice = (x: number, y: number) => hash[(((x * 73) ^ (y * 179)) + x * 31) & 4095];
const noise = (x: number, y: number) => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [x - i, y - j];
  const [s, t] = [u * u * u * (u * (u * 6 - 15) + 10), v * v * v * (v * (v * 6 - 15) + 10)];
  const [a, b, c, d] = [lattice(i, j), lattice(i + 1, j), lattice(i, j + 1), lattice(i + 1, j + 1)];
  return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
};
/** Sharp along a line and soft away from it, as a crease is. */
const ridge = (x: number, y: number) => {
  const r = 1 - Math.abs(2 * noise(x, y) - 1);
  return r * r * r;
};

// the landscape, two points for each millimetre
const X0 = -330;
const Y0 = -70;
const W = 1320;
const H = 1240;
type Creases = {slopeX: Float32Array; slopeY: Float32Array; pushX: Float32Array; pushY: Float32Array};
let made: Creases | null = null;
const creases = (): Creases => {
  if (made) return made;
  const n = W * H;
  const high = new Float32Array(n);
  const c: Creases = {slopeX: new Float32Array(n), slopeY: new Float32Array(n), pushX: new Float32Array(n), pushY: new Float32Array(n)};
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const [x, y] = [X0 + i / 2, Y0 + j / 2];
      const [wx, wy] = [x + 26 * noise(x / 60 + 9, y / 60), y + 26 * noise(x / 60, y / 60 + 40)];
      // where it was folded for the case: two long folds and two across
      const fold = (d: number) => Math.exp(-Math.abs(d) / 3.2);
      const k = j * W + i;
      high[k] = 5.2 * ridge(wx / 88 + 3, wy / 120) + 3 * ridge(wx / 38 + 20, wy / 50 + 7) + 1.1 * ridge(wx / 17, wy / 19 + 50)
        + 2.2 * (fold(x - 96 - 3 * noise(y / 30, 5)) + fold(x + 104 + 3 * noise(y / 30, 8))) + 2.2 * (fold(y - 214 - 3 * noise(x / 30, 2)) + fold(y - 396 - 3 * noise(x / 30, 4)));
      c.pushX[k] = 26 * (noise(x / 70 + 60, y / 64 + 11) - 0.5);
      c.pushY[k] = 22 * (noise(x / 80 + 5, y / 80 + 90) - 0.5);
    }
  for (let j = 1; j < H - 1; j++)
    for (let i = 1; i < W - 1; i++) {
      const k = j * W + i;
      c.slopeX[k] = high[k + 1] - high[k - 1];
      c.slopeY[k] = high[k + W] - high[k - W];
      c.pushX[k] += 2.6 * c.slopeX[k];
      c.pushY[k] += 2.6 * c.slopeY[k];
    }
  return (made = c);
};

/** The ripple that runs through the shirt when it lands: slopes in x and y. */
const rippleAt = (x: number, y: number, f: number): [number, number] => {
  const t = f - T.land.from + 5;
  const left = Math.max(0, 1 - t / (T.land.events.settled + 5));
  if (!left) return [0, 0];
  const [dx, dy] = [x - 150, y - 420];
  const r = Math.hypot(dx, dy) + 1;
  const s = 1.5 * left * left * Math.sin(r / 17 - t * 0.42);
  return [(s * dx) / r, (s * dy) / r];
};

/** Where a point of the shirt really lies while it is still creased: for the buttons, which are drawn on their own. */
export const liesAt = (x: number, y: number, f: number) => {
  const c = creases();
  const k = Math.round((y - Y0) * 2) * W + Math.round((x - X0) * 2);
  const a = creasedAt(x, y, f);
  const [rx, ry] = rippleAt(x, y, f);
  return {x: x - a * c.pushX[k] - 4 * rx, y: y - a * c.pushY[k] - 4 * ry};
};

/** A thin line at distance 0, `wide` mm to each side, `z` pixels for each mm: how much of the pixel it covers. */
const thin = (dist: number, wide: number, z: number) => Math.min(1, Math.max(0, (wide - Math.abs(dist)) * z + 0.5));

/** The writing: one strip for each row, `scale` points for each millimetre, 1 where there is thread. The middle of a small x lies on the stripe. */
export type Writing = {data: Float32Array; w: number; h: number; scale: number; long: number}[];
export const STRIP = {scale: 8, tall: 24, x: 0.24 * LETTER};

const GRID = 4;
const HALF = STRIP.tall / 2;
/** Paints the frame into `out` (RGBA). `px` is canvas pixels for each frame pixel. The inner loop runs two million times a frame, so it makes no arrays. */
export const paintCloth = (out: Uint8ClampedArray, w: number, h: number, v: View, f: number, writing: Writing, px = 1) => {
  const {slopeX: SX, slopeY: SY, pushX: PX, pushY: PY} = creases();
  const z = v.z * px;
  const cos = Math.cos(v.r) / z;
  const sin = Math.sin(v.r) / z;
  const wave = f < T.land.from + T.land.events.settled;
  // how creased it is changes slowly from place to place, so it is worked out every few millimetres and read between
  const gw = Math.ceil(W / 2 / GRID) + 2;
  const gh = Math.ceil(H / 2 / GRID) + 2;
  const left = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) left[j * gw + i] = creasedAt(X0 + i * GRID, Y0 + j * GRID, f);
  const weave = Math.min(1, Math.max(0, (v.z - 3.4) / 2)) * 0.035;
  const [sleeveCos, sleeveSin] = [Math.cos(0.42), Math.sin(0.42)];
  // plain lists of numbers for the inner loop: objects in it cost ten times as much
  const n = Math.min(ROWS.length, writing.length);
  const strips = writing.map((s) => s.data);
  const at = Float64Array.from(writing.flatMap((s, i) => [ROWS[i].x, ROWS[i].y, s.long, s.scale, s.w]));
  const [cr, cg, cb] = INK.cloth;
  const [ir, ig, ib] = [INK.stripe[0] - cr, INK.stripe[1] - cg, INK.stripe[2] - cb];
  // one row at a time in a function of its own: a browser makes a short function fast, and gives up on a very long loop
  const row = (sy: number) => {
    const oy = sy + 0.5 - h / 2;
    for (let sx = 0; sx < w; sx++) {
      const ox = sx + 0.5 - w / 2;
      const x = v.x + cos * ox - sin * oy;
      const y = v.y + sin * ox + cos * oy;
      const o = (sy * w + sx) * 4;
      const edge = (y - shoulderY(Math.abs(x))) * 0.95; // mm inside the shirt
      const on = Math.min(1, Math.max(0, edge * z + 0.5));
      let r = 0;
      let g = 0;
      let b = 0;
      if (on < 1) {
        const wx = Math.cos(x * 0.785);
        const wy = Math.cos(y * 0.785);
        const s = (1 + 0.05 * (wx + wy) - 0.06 * wx * wy) * (1 - 0.16 * Math.exp(edge / 5));
        r = INK.towel[0] * Math.min(1.03, s);
        g = INK.towel[1] * s;
        b = INK.towel[2] * s;
      }
      if (on > 0) {
        const gx = Math.max(0, (x - X0) / GRID);
        const gy = Math.max(0, (y - Y0) / GRID);
        const m = Math.min(gw - 2, gx | 0);
        const c = Math.min(gh - 2, gy | 0);
        const l = c * gw + m;
        const a = (left[l] * (1 - gx + m) + left[l + 1] * (gx - m)) * (1 - gy + c) + (left[l + gw] * (1 - gx + m) + left[l + gw + 1] * (gx - m)) * (gy - c);
        let slopeX = 0;
        let slopeY = 0;
        let u = x;
        let t = y;
        if (a > 0.002) {
          const fx = Math.min(W - 2.01, Math.max(0, (x - X0) * 2));
          const fy = Math.min(H - 2.01, Math.max(0, (y - Y0) * 2));
          const i = fx | 0;
          const j = fy | 0;
          const p = fx - i;
          const q = fy - j;
          const k = j * W + i;
          const k0 = a * (1 - p) * (1 - q);
          const k1 = a * p * (1 - q);
          const k2 = a * (1 - p) * q;
          const k3 = a * p * q;
          slopeX = SX[k] * k0 + SX[k + 1] * k1 + SX[k + W] * k2 + SX[k + W + 1] * k3;
          slopeY = SY[k] * k0 + SY[k + 1] * k1 + SY[k + W] * k2 + SY[k + W + 1] * k3;
          u += PX[k] * k0 + PX[k + 1] * k1 + PX[k + W] * k2 + PX[k + W + 1] * k3;
          t += PY[k] * k0 + PY[k + 1] * k1 + PY[k + W] * k2 + PY[k + W + 1] * k3;
        }
        if (wave) {
          const [rx, ry] = rippleAt(x, y, f);
          slopeX += rx * 0.4;
          slopeY += ry * 0.4;
          u += rx * 4;
          t += ry * 4;
        }
        const au = Math.abs(u);
        const seam = au < 200 ? -60 : au - seamX(t);
        // on the sleeve the stripes run down the sleeve
        const across = seam > 0 ? (au - 262) * sleeveCos - (t - 38) * sleeveSin + 5 : u;
        const d = Math.abs(across - Math.round(across / PITCH) * PITCH);
        let ink = Math.min(1, Math.max(0, (STRIPE / 2 - d) * z + 0.5));
        for (let e = 0; e < n; e++) {
          const off = u - at[e * 5];
          if (off < -9 || off > 9) continue;
          const along = at[e * 5 + 1] - t;
          if (along < -5 || along > at[e * 5 + 2] + 5) continue;
          ink = 0;
          const scale = at[e * 5 + 3];
          const wide = at[e * 5 + 4];
          const data = strips[e];
          const tx = along * scale;
          if (tx <= 0 || tx >= wide - 1.01) continue;
          const ty = (off + HALF) * scale;
          const ti = tx | 0;
          const tj = ty | 0;
          const tp = tx - ti;
          const tq = ty - tj;
          const tk = tj * wide + ti;
          ink = (data[tk] * (1 - tp) + data[tk + 1] * tp) * (1 - tq) + (data[tk + wide] * (1 - tp) + data[tk + wide + 1] * tp) * tq;
        }
        // sewing: the band with the buttons, which lies on top, and the seams of the sleeve and the shoulder
        let line = 0;
        if (au < 24) {
          line = 0.32 * thin(au - 16, 0.35, z);
          if (t % 3.2 < 2 || z < 4 * px) line = Math.max(line, 0.26 * thin(au - 12.6, 0.22, z));
          if (u > 16) line += 0.12 * Math.max(0, 1 - (u - 16) / 7);
        }
        if (seam > -2) line = Math.max(line, 0.36 * thin(seam, 0.4, z));
        if (edge < 30) line = Math.max(line, 0.28 * thin(edge - 27, 0.35, z)) + 0.16 * Math.exp(-edge / 1.6);
        const lit = -(slopeX * 0.74 + slopeY * 0.67);
        let s = 1 - line - (seam > 0 ? 0.03 : 0) + (lit > 0 ? 0.05 * Math.min(1, lit * 2) : Math.max(-0.66, lit * 0.9));
        if (weave) s += weave * Math.cos(u * 6.6) * Math.cos(t * 6.6);
        const shade = Math.min(1, (1 - s) * 1.7);
        const up = Math.max(0, s - 1);
        const br = cr + ir * ink;
        const bg = cg + ig * ink;
        const bb = cb + ib * ink;
        r += ((s >= 1 ? br + (255 - br) * up : br * (1 - (1 - DIM[0]) * shade)) - r) * on;
        g += ((s >= 1 ? bg + (255 - bg) * up : bg * (1 - (1 - DIM[1]) * shade)) - g) * on;
        b += ((s >= 1 ? bb + (255 - bb) * up : bb * (1 - (1 - DIM[2]) * shade)) - b) * on;
      }
      out[o] = r;
      out[o + 1] = g;
      out[o + 2] = b;
      out[o + 3] = 255;
    }
  };
  for (let sy = 0; sy < h; sy++) row(sy);
};
