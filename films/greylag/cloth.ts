// A striped shirt on a towel, worked out one pixel at a time. The creases are a landscape a few millimetres high: it bends the stripes, it bends the writing in them, and it
// is lit from one side. Multiply it by how creased the cloth still is and it goes flat. Arithmetic on an array: no WebGL, no model.
import {rand} from '../../src/engine/motion.ts';
import {LETTER, PITCH, ROWS, STRIPE, type View, creasedAt, rollAt, seamX, shoulderY} from './place.ts';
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

// the landscape, two points for each millimetre
const X0 = -330;
const Y0 = -70;
const W = 1320;
const H = 1240;

/** Lays a net of creases on `high`. A crease is a long straight ridge between two peaks, with a slope down each side that runs out into the cloth, and where two of
 * them meet the higher one wins. That gives what crumpled cotton has: few long lines, sharp points where they meet, flat planes between. Noise gives bumps instead. */
const crumple = (high: Float32Array, bend: Float32Array, seed: number, cell: number, tall: number, wide: number, share: number, sign: number) => {
  const net = new Float32Array(W * H);
  const [across, down] = [Math.ceil(W / 2 / cell) + 2, Math.ceil(H / 2 / cell) + 2];
  const r = (i: number, j: number, n: number) => rand(seed + i * 71 + j * 1013 + n * 7);
  const peak = (i: number, j: number) => ({x: X0 + (i - 0.5 + 0.8 * (r(i, j, 1) - 0.5)) * cell, y: Y0 + (j - 0.5 + 0.8 * (r(i, j, 2) - 0.5)) * cell, up: 0.45 + 0.55 * r(i, j, 3)});
  const lay = (p: ReturnType<typeof peak>, q: ReturnType<typeof peak>) => {
    const [dx, dy] = [q.x - p.x, q.y - p.y];
    const long = Math.hypot(dx, dy);
    const [i0, i1] = [Math.min(p.x, q.x) - wide, Math.max(p.x, q.x) + wide].map((v) => Math.min(W - 1, Math.max(0, Math.round((v - X0) * 2))));
    const [j0, j1] = [Math.min(p.y, q.y) - wide, Math.max(p.y, q.y) + wide].map((v) => Math.min(H - 1, Math.max(0, Math.round((v - Y0) * 2))));
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const k = j * W + i;
        const [x, y] = [X0 + i / 2 - p.x + bend[k], Y0 + j / 2 - p.y - bend[k]];
        const s = Math.min(1, Math.max(0, (x * dx + y * dy) / (long * long)));
        const off = Math.hypot(x - s * dx, y - s * dy);
        const up = (p.up + (q.up - p.up) * s) * (1 - 1.1 * s * (1 - s));
        const side = 1 - off / (wide * (0.4 + 0.6 * up));
        if (side <= 0) continue;
        const h = tall * up * side ** 1.7;
        if (h > net[k]) net[k] = h;
      }
  };
  for (let j = 0; j < down; j++)
    for (let i = 0; i < across; i++) {
      if (r(i, j, 4) < share) lay(peak(i, j), peak(i + 1, j));
      if (r(i, j, 5) < share) lay(peak(i, j), peak(i, j + 1));
      if (r(i, j, 6) < share * 0.6) lay(peak(i, j), peak(i + (r(i, j, 7) < 0.5 ? 1 : -1), j + 1));
    }
  for (let k = 0; k < net.length; k++) high[k] += sign * net[k];
};

type Creases = {slopeX: Float32Array; slopeY: Float32Array; pushX: Float32Array; pushY: Float32Array};
let made: Creases | null = null;
const creases = (): Creases => {
  if (made) return made;
  const n = W * H;
  const high = new Float32Array(n);
  const c: Creases = {slopeX: new Float32Array(n), slopeY: new Float32Array(n), pushX: new Float32Array(n), pushY: new Float32Array(n)};
  // no crease in cotton is as straight as one in paper
  const bend = Float32Array.from({length: n}, (_, k) => 9 * (noise((k % W) / 96, Math.floor(k / W) / 110 + 30) - 0.5));
  crumple(high, bend, 11, 104, 12, 46, 0.62, 1);
  crumple(high, bend, 523, 128, 9, 42, 0.5, -1);
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const [x, y] = [X0 + i / 2, Y0 + j / 2];
      const k = j * W + i;
      // where it was folded for the case: two long folds and one across, all of them beside the writing
      const fold = (d: number) => 1.6 * Math.max(0, 1 - Math.abs(d) / 9);
      high[k] += fold(x - 90 - 3 * noise(y / 60, 5)) + fold(x + 104 + 3 * noise(y / 60, 8)) + fold(y - 214 - 3 * noise(x / 60, 2));
      // The stripes move with the height and never with the slope: a slope jumps at a ridge, and a jump tears a letter in two. The height only bends it.
      c.pushX[k] = 22 * (noise(x / 90 + 60, y / 84 + 11) - 0.5) + 0.7 * high[k];
      c.pushY[k] = 18 * (noise(x / 100 + 5, y / 100 + 90) - 0.5) + 0.4 * high[k];
    }
  for (let j = 1; j < H - 1; j++)
    for (let i = 1; i < W - 1; i++) {
      const k = j * W + i;
      c.slopeX[k] = high[k + 1] - high[k - 1];
      c.slopeY[k] = high[k + W] - high[k - W];
    }
  return (made = c);
};

/** The shiver that runs along behind the roll: how much of a wave there is `back` millimetres behind it. */
const waveAt = (back: number) => (back <= 0 ? 0 : Math.sin(back / 12) * Math.exp(-back / 62) * Math.min(1, back / 10));

/** Where a point of the shirt really lies while it is still creased: for the buttons, which are drawn on their own. */
export const liesAt = (x: number, y: number, f: number) => {
  const c = creases();
  const k = Math.round((y - Y0) * 2) * W + Math.round((x - X0) * 2);
  const a = creasedAt(x, y, f);
  const roll = rollAt(f);
  return {x: x - a * c.pushX[k] - 5 * roll.shiver * waveAt(y - roll.y - roll.r) * Math.cos(x / 46), y: y - a * c.pushY[k]};
};

/** A thin line at distance 0, `wide` mm to each side, `z` pixels for each mm: how much of the pixel it covers. */
const thin = (dist: number, wide: number, z: number) => Math.min(1, Math.max(0, (wide - Math.abs(dist)) * z + 0.5));

/** The writing: one strip for each row, `scale` points for each millimetre, 1 where there is thread. The middle of a small x lies on the stripe. */
export type Writing = {data: Float32Array; w: number; h: number; scale: number; long: number}[];
export const STRIP = {scale: 8, tall: 24, x: 0.24 * LETTER};

/** The waffle of the towel. */
const towelAt = (x: number, y: number) => {
  const [wx, wy] = [Math.cos(x * 0.785), Math.cos(y * 0.785)];
  return 1 + 0.05 * (wx + wy) - 0.06 * wx * wy;
};

/** One pixel of the roll, `q` from -1 at the back to 1 at the front, or of the towel `ahead` millimetres in front of it. What shows on a roll is the back of the cloth. */
const rolled = (out: Uint8ClampedArray, o: number, x: number, y: number, q: number, ahead: number, z: number) => {
  let s = 1;
  let ink = 0;
  let base: RGB = INK.towel;
  if (q < 1) {
    const up = Math.sqrt(1 - q * q);
    base = INK.cloth;
    s = Math.min(1.02, 0.42 + 0.34 * q + 0.62 * up) - 0.1 * Math.max(0, Math.sin(x / 9 + 7 * noise(x / 40, q * 1.4) + q * 2)) ** 6;
    const d = Math.abs(x - Math.round(x / PITCH) * PITCH + 2.4 * (noise(x / 50, q + 4) - 0.5));
    ink = 0.42 * Math.min(1, Math.max(0, (STRIPE / 2 - d) * z + 0.5));
  } else {
    s = towelAt(x, y) * (1 - 0.34 * Math.exp(-ahead / 7));
  }
  const shade = Math.min(1, (1 - s) * 1.7);
  for (let i = 0; i < 3; i++) {
    const c = base[i] + (INK.stripe[i] - base[i]) * ink;
    out[o + i] = q < 1 ? c * (1 - (1 - DIM[i]) * shade) : c * s;
  }
  out[o + 3] = 255;
};

const GRID = 4;
const HALF = STRIP.tall / 2;
/** Paints the frame into `out` (RGBA). `px` is canvas pixels for each frame pixel. The inner loop runs two million times a frame, so it makes no arrays. */
export const paintCloth = (out: Uint8ClampedArray, w: number, h: number, v: View, f: number, writing: Writing, px = 1) => {
  const {slopeX: SX, slopeY: SY, pushX: PX, pushY: PY} = creases();
  const z = v.z * px;
  const cos = Math.cos(v.r) / z;
  const sin = Math.sin(v.r) / z;
  // the roll it was packed in, on its way to the collar: flat cloth behind it, the towel in front
  const rolling = f < T.land.from + T.land.events.flat;
  const roll = rollAt(f);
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
      let s0 = 1;
      let back = 0;
      let thick = 0;
      if (rolling) {
        back = y - roll.y - 9 * noise(x / 70, 3);
        thick = roll.r * (0.88 + 0.24 * noise(x / 34, 7));
        if (back < thick) {
          rolled(out, o, x, y, -back / thick, -back - thick, z);
          continue;
        }
      }
      const edge = (y - shoulderY(Math.abs(x))) * 0.95; // mm inside the shirt
      const on = Math.min(1, Math.max(0, edge * z + 0.5));
      let r = 0;
      let g = 0;
      let b = 0;
      if (on < 1) {
        const s = towelAt(x, y) * (1 - 0.16 * Math.exp(edge / 5));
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
        if (rolling) {
          const q = roll.shiver * waveAt(back - thick);
          slopeY += q * 0.34;
          u += q * 5 * Math.cos(x / 46);
          s0 -= 0.42 * roll.shiver * Math.exp(-(back - thick) / 15);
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
        let s = s0 - line - (seam > 0 ? 0.03 : 0) + (lit > 0 ? 0.05 * Math.min(1, lit * 2) : Math.max(-0.66, lit * 0.9));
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
