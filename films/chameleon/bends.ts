// How the three animals bend. Everything is in pixels of the photograph; `Place` puts it in the film. The simple bends are the engine's, and the jaw is made for this one mouth: its upper edge is not straight.
import {type Mesh, type XY, breath as lump, look as glance, strip} from '../../src/engine/puppet';
import {clamp01, lerp} from '../../src/engine/motion';

export {type Place, type XY, photo as meshOf, put} from '../../src/engine/puppet';
const soft = (t: number) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const D = Math.PI / 180;

export type HeroPose = {shut?: number; look?: XY; gulp?: number; big?: number; breath?: number; nod?: number; lap?: number};
/** The head from the side (its shadow has the jaws `lap` over each other, or a line of light stays between them): `shut` 0 is the open mouth of the photograph, 1 closed. `gulp` 0..1 is how far something has gone down the throat. */
export const heroBend = ({shut = 0, look = [0, 0], gulp = -1, big = 1, breath = 0, nod = 0, lap = 0}: HeroPose) => ([x0, y0]: XY): XY => {
  let [x, y] = glance(552, 226, 60, look[0], look[1])([x0, y0]);
  // the jaws turn about the corner of the mouth
  const [hx, hy] = [455, 376];
  const [dx, dy] = [x - hx, y - hy];
  const r = Math.hypot(dx, dy);
  if (shut !== 0 && r > 0.5) {
    const a = Math.atan2(dy, dx) / D;
    const up = r < 177 ? lerp(-31, -21.8, clamp01((r - 76) / 101)) : lerp(-21.8, -18.4, clamp01((r - 177) / 168));
    const low = 15; const to = -3.5;
    const [U, L] = [lerp(up, to, shut), lerp(low, to + 0.2 - lap, shut)];
    let b = a;
    if (a >= up && a <= low) b = lerp(U, L, (a - up) / (low - up));
    else if (a > low && a < low + 100) b = a + (L - low) * (1 - soft((a - low) / 100));
    else if (a < up && a > up - 125) b = a + (U - up) * (1 - soft((up - a) / 125));
    const far = 1 - soft((r - 390) / 220);
    b = lerp(a, b, far);
    x = hx + r * Math.cos(b * D); y = hy + r * Math.sin(b * D);
  }
  if (gulp >= 0 && gulp <= 1) {
    const g = gulp; const cx = lerp(640, 170, g); const cy = 470 + 70 * Math.sin(g * 2.6) - 60 * g;
    [x, y] = lump(cx, cy, 78, 0.55 * big * Math.sin(Math.PI * clamp01(g * 0.92 + 0.08)))([x, y]);
  }
  if (breath) [x, y] = lump(60, 470, 330, 0.03 * breath)([x, y]);
  if (nod) { // the whole head about the neck
    const w = soft((x - 150) / 330) * nod * D; const [ax, ay] = [x - 230, y - 400];
    x = 230 + ax * Math.cos(w) - ay * Math.sin(w); y = 400 + ax * Math.sin(w) + ay * Math.cos(w);
  }
  return [x, y];
};
export const HERO: XY = [1344, 756];
export const LYON: XY = [864, 1152];

export type LyonPose = {left?: XY; right?: XY; breath?: number; tilt?: number; chin?: number};
/** The one that looks at us. Its two eyes go where they like. */
export const lyonBend = ({left = [0, 0], right = [0, 0], breath = 0, tilt = 0, chin = 0}: LyonPose) => ([x0, y0]: XY): XY => {
  let [x, y] = glance(443, 404, 76, right[0], right[1])([x0, y0]);
  [x, y] = glance(127, 384, 44, left[0], left[1])([x, y]);
  if (chin) [x, y] = lump(420, 760, 150, 0.16 * chin)([x, y]);
  if (breath) [x, y] = lump(720, 760, 330, 0.03 * breath)([x, y]);
  if (tilt) {
    const w = (1 - soft((x - 480) / 330)) * (1 - soft((y - 700) / 300)) * tilt * D; const [ax, ay] = [x - 600, y - 620];
    x = 600 + ax * Math.cos(w) - ay * Math.sin(w); y = 620 + ax * Math.sin(w) + ay * Math.cos(w);
  }
  return [x, y];
};

export type AnimalPose = {look?: XY; breath?: number; coil?: number; curl?: number; nod?: number; step?: number; lift?: number};
/** The whole one. `coil` lifts the rolled tail, `curl` rolls it on, `step` rocks it the way it walks, `lift` bows the back. */
export const animalBend = ({look = [0, 0], breath = 0, coil = 0, curl = 0, nod = 0, step = 0, lift = 0}: AnimalPose) => ([x0, y0]: XY): XY => {
  let [x, y] = glance(1018, 200, 40, look[0], look[1])([x0, y0]);
  if (curl) {
    const [ax, ay] = [x - 325, y - 598]; const r = Math.hypot(ax, ay); const w = curl * D * (1 - soft((r - 20) / 58));
    x = 325 + ax * Math.cos(w) - ay * Math.sin(w); y = 598 + ax * Math.sin(w) + ay * Math.cos(w);
  }
  if (breath) [x, y] = lump(600, 290, 260, 0.028 * breath)([x, y]);
  if (lift) y -= lift * 26 * Math.exp(-(((x - 600) / 300) ** 2)) * (1 - soft((y - 250) / 230));
  if (nod) {
    const w = soft((x - 800) / 130) * nod * D * (1 - soft((y - 330) / 120)); const [ax, ay] = [x - 850, y - 270];
    x = 850 + ax * Math.cos(w) - ay * Math.sin(w); y = 270 + ax * Math.sin(w) + ay * Math.cos(w);
  }
  if (step) x += step * (1 - soft((y - 300) / 200)) * 34; // the body rocks over feet that hold on
  if (coil) y += coil * soft((y0 - 380) / 140) * (1 - soft((x0 - 404) / 26));
  return [x, y];
};

/** The tongue from `root` to `tip`. It sags in the middle and a wave can run through it. */
export const tongueLine = (root: XY, tip: XY, sag = 0, wave = 0, phase = 0) => (s: number): XY => [
  lerp(root[0], tip[0], s),
  lerp(root[1], tip[1], s) + sag * 4 * s * (1 - s) + wave * Math.sin(s * 7 + phase) * Math.sin(Math.PI * Math.min(1, s * 1.05)) ,
];
export const tongueHalf = (length: number, k = 1.5, thin = 1) => (s: number) => {
  const end = (1 - s) * length; const club = 34 * k; // the end is a club, round
  const body = k * lerp(24, 15 * thin, soft(s * 1.6));
  const h = lerp(body, club, soft(1 - end / (110 * k)));
  return h * Math.sqrt(clamp01(1 - (1 - clamp01(end / (24 * k))) ** 2));
};
export const tongue = (root: XY, tip: XY, k = 1.5, {sag = 0, wave = 0, phase = 0, thin = 1}: {sag?: number; wave?: number; phase?: number; thin?: number} = {}): Mesh => {
  const L = Math.max(1, Math.hypot(tip[0] - root[0], tip[1] - root[1]));
  const long = 640 * k;
  return strip(tongueLine(root, tip, sag, wave, phase), tongueHalf(L, k, thin), (s) => (L > long ? s : 1 - ((1 - s) * L) / long), 110);
};
