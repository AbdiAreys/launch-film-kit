// The table, the open book and the light on them, one pixel at a time. Arithmetic on numbers, so it is the same on every machine and needs no
// graphics card: about a quarter of a second for a frame at 1920.
//
// Each pixel asks bend.ts what lies there, and is that: cloth or paper, whatever the camera and the pull are doing. Then it is lit where it is NOW.
// So the check and the page bend and the lamplight does not, which is why it looks like a table and not like a picture of one that is stretched.
import type {View} from '../../src/engine/place.ts';
import {rand} from '../../src/engine/motion.ts';
import {type Bend, reach, shiver} from './bend.ts';
import {BOOK, LAMP, PHONE} from './place.ts';
import {C} from './theme.ts';

const THREAD = 2.4; // a thread of the cloth
const CHECK = 150; // from one line of the check to the next: 56 mm
const threads = (seed: number) => Float32Array.from({length: 1024}, (_, i) => 0.5 * (rand(i + seed) - 0.5) + 0.8 * (rand(Math.floor(i / 5) + seed * 3) - 0.5));
const [WARP, WEFT] = [threads(11), threads(47)];

/** how much of a pixel `wide` is covered by a stripe of the check */
const stripe = (u: number, wide: number) => {
  const d = Math.abs(u - CHECK * Math.round(u / CHECK));
  const main = Math.min(1, Math.max(0, (5 - d) / wide + 0.5));
  const thin = Math.min(1, Math.max(0, (1.3 - Math.abs(d - 15)) / wide + 0.5)) * Math.min(1, 2.6 / wide);
  return Math.min(1, main * Math.min(1, 10 / wide) + thin);
};

const SIDE = 7; // the edges of the pages below, seen beside the top one
const B = {x0: BOOK.spine - BOOK.w, x1: BOOK.spine + BOOK.w, y0: BOOK.top, y1: BOOK.top + BOOK.h};
/** how far outside a box, less than 0 inside */
const outside = (x: number, y: number, x0: number, y0: number, x1: number, y1: number) => {
  const dx = Math.max(x0 - x, x - x1);
  const dy = Math.max(y0 - y, y - y1);
  return dx > 0 && dy > 0 ? Math.hypot(dx, dy) : Math.max(dx, dy);
};
/** An open page is not flat: it dips into the fold, swells beside it, and lies down towards its edge. */
export const swell = (d: number) => 1 - 0.42 * Math.exp(-d / 13) - 0.09 * Math.exp(-d / 60) + 0.025 * Math.exp(-(((d - 120) / 80) ** 2));

/** the lamp stands at the top left and out of the frame, and this is all the light there is, but for the phone */
export const lamp = (x: number, y: number) => {
  const [dx, dy] = [x - LAMP.x, y - LAMP.y];
  return 1.16 / (1 + (dx * dx + dy * dy) / 7.5e6);
};
const TO_LAMP = [-0.66, -0.75];

export const paint = (out: Uint8ClampedArray, pw: number, ph: number, eye: View, bend: Bend, cold: number) => {
  const k = pw / 1920;
  const px = 1 / (eye.z * k);
  const live = bend.rings.some((a) => a > 0 && a < 27);
  const bent = bend.pull > 1e-4 || live;
  const pleat = Math.min(1.6, Math.max(0, bend.pull - 0.5));
  const cos = Math.cos(PHONE.turn);
  const sin = Math.sin(PHONE.turn);
  let i = 0;
  for (let j = 0; j < ph; j++) {
    const y = eye.y + (j + 0.5 - ph / 2) * px;
    for (let n = 0; n < pw; n++, i += 4) {
      const x = eye.x + (n + 0.5 - pw / 2) * px;
      let [sx, sy, grow, shade] = [x, y, 1, 1];
      const dx = x - bend.at.x;
      const dy = y - bend.at.y;
      const r2 = dx * dx + dy * dy;
      if (bent) {
        const r = Math.sqrt(r2) + 1e-6;
        grow = reach(bend, r2);
        const push = live ? shiver(bend, r) / r : 0;
        sx = bend.at.x + dx * (grow + push);
        sy = bend.at.y + dy * (grow + push);
        // the table slopes down to the middle: the side that faces the lamp gets more of it
        const q = r / bend.wide;
        const slope = (bend.pull * q) / (1 + q * q) ** 1.5;
        const to = -(dx * TO_LAMP[0] + dy * TO_LAMP[1]) / r;
        shade = 1 + 0.3 * slope * to - (0.1 * bend.pull) / (1 + 3 * q * q) + push * 5;
      }
      const far = outside(sx, sy, B.x0 - SIDE, B.y0, B.x1 + SIDE, B.y1);
      let [r, g, b] = [0, 0, 0];
      if (far <= 0) {
        const d = Math.abs(sx - BOOK.spine);
        const edge = d - BOOK.w;
        const s = edge > 0 ? 0.72 + 0.2 * Math.abs(((edge * 0.72) % 1) - 0.5) - edge * 0.02 : swell(d);
        [r, g, b] = [C.page[0] * s, C.page[1] * s, C.page[2] * (s - 0.03 * (1 - s))];
      } else {
        let fold = 0;
        if (pleat > 0 && r2 < 4.4e5) {
          // cloth that is drawn into a hole gathers in pleats
          const a = Math.atan2(dy, dx);
          const r1 = Math.sqrt(r2);
          const band = pleat * Math.exp(-(((r1 - 250) / 170) ** 2));
          fold = band * (0.5 * Math.cos(9 * a + 1.2) + 0.34 * Math.cos(16 * a + 4.1 + r1 * 0.004) + 0.22 * Math.cos(27 * a + 2.3));
          sx += (-dy / r1) * fold * 9;
          sy += (dx / r1) * fold * 9;
          shade += 0.15 * fold;
        }
        const wide = Math.max(0.35, grow * px);
        const [u, v] = [stripe(sx, wide), stripe(sy, wide)];
        const line = 1 - (1 - 0.72 * u) * (1 - 0.72 * v);
        const [iu, iv] = [Math.floor(sx / THREAD), Math.floor(sy / THREAD)];
        const fine = Math.min(1, Math.max(0, 1.35 - wide * 0.95));
        const [tu, tv] = [WARP[iu & 1023], WEFT[iv & 1023]];
        let weave = 1 + 0.07 * (tu + tv);
        if (fine > 0) {
          const over = (iu + iv) & 1;
          const across = over ? sx / THREAD - iu : sy / THREAD - iv;
          weave += fine * (0.24 * (0.6 - (2 * across - 1) ** 2) + 0.1 * (over ? tu : tv));
        }
        // it was folded in a drawer
        const crease = Math.exp(-(((sx - 612) / 5) ** 2)) * 0.07 - Math.exp(-(((sx - 622) / 6) ** 2)) * 0.07 + Math.exp(-(((sy - 742) / 5) ** 2)) * 0.06 - Math.exp(-(((sy - 752) / 6) ** 2)) * 0.06;
        const under = far > 60 ? 0 : 0.62 * Math.exp(-Math.max(0, outside(sx - 9, sy - 11, B.x0, B.y0, B.x1, B.y1)) / 12);
        const s = (weave + crease) * (1 - under);
        r = (C.cloth[0] + (C.line[0] - C.cloth[0]) * line) * s;
        g = (C.cloth[1] + (C.line[1] - C.cloth[1]) * line) * s;
        b = (C.cloth[2] + (C.line[2] - C.cloth[2]) * line) * s;
      }
      const l = lamp(x, y) * Math.max(0.12, shade);
      let [lr, lg, lb] = [l, l * 0.985, l * 0.95];
      if (cold > 0) {
        const d = outside(dx * cos + dy * sin, -dx * sin + dy * cos, -PHONE.w / 2, -PHONE.h / 2, PHONE.w / 2, PHONE.h / 2);
        if (d < 420) {
          const c = 0.75 * cold * Math.exp(-Math.max(0, d) / 62);
          lr += (c * C.cold[0]) / 255;
          lg += (c * C.cold[1]) / 255;
          lb += (c * C.cold[2]) / 255;
        }
      }
      out[i] = r * lr;
      out[i + 1] = g * lg;
      out[i + 2] = b * lb;
      out[i + 3] = 255;
    }
  }
};
