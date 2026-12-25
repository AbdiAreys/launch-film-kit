// The walk: where the pram is on every frame, what the ground does to it, and where the camera is. No pictures here, so the score reads it
// too: the knocks you hear are the knocks you see. Metres and frames. x is to the right, y is down the frame, so ahead is minus y.
import {ease, lerp, ramp, rand} from '../../src/engine/motion.ts';
import {at, G} from './timing.ts';

/** The turn, in degrees: to the left. */
export const TURN = -58;
/** Where the sun stands: degrees round from the right of the first street (up is plus), and how high (1 is overhead). */
export const SUN = {turn: 34, high: 0.8};

export type Spot = {x: number; y: number};
/** One row of cobbles, and the wheels, measured from the bar. Rear and front are three and a half rows apart, so they knock in turn. */
const ROW = 0.1875;
export const WHEELS = {rear: 0.13, front: 0.13 + 3.5 * ROW};

// How far one frame of walking is. On the cobbles a row passes in seven and a half frames: an eighth note.
const PACE: readonly (readonly [number, number])[] = [[0, ROW / 7.5], [at('choose', 'turn'), ROW / 7.5], [at('choose', 'smooth'), 0.024], [at('quiet', 'risen'), 0.034], [at('home', 'brake'), 0.034], [at('home', 'stop'), 0]];
const pace = (f: number) => PACE.reduce((v, [b, to], i) => (i === 0 ? to : lerp(v, to, ramp(f, PACE[i - 1][0], b, ease.sway))), 0);
/** Which way the pram faces, in degrees. */
export const heading = (f: number) => TURN * ramp(f, at('choose', 'turn'), at('choose', 'turned'), ease.sway);

// The path is added up once, in eighths of a frame, and read from the table.
const STEP = 8;
const TABLE = (() => {
  const rows: [number, number, number][] = [[0, 0, 0]];
  for (let i = 0; i < (G.total + 40) * STEP; i++) {
    const f = (i + 0.5) / STEP;
    const [d, x, y] = rows[i];
    const [go, a] = [pace(f) / STEP, (heading(f) * Math.PI) / 180];
    rows.push([d + go, x + go * Math.sin(a), y - go * Math.cos(a)]);
  }
  return rows;
})();
const read = (f: number, k: 0 | 1 | 2) => {
  const p = Math.min(TABLE.length - 1.001, Math.max(0, f * STEP));
  const i = Math.floor(p);
  return lerp(TABLE[i][k], TABLE[i + 1][k], p - i);
};
export const walked = (f: number) => read(f, 0);
export const pram = (f: number): Spot => ({x: read(f, 1), y: read(f, 2)});

/** A spot `ahead` metres in front of where the pram is on a frame, and `aside` to its right. This is how things are put on the street: "here when we get there". */
export const aheadOf = (f: number, ahead: number, aside = 0): Spot => {
  const [p, a] = [pram(f), (heading(f) * Math.PI) / 180];
  return {x: p.x + ahead * Math.sin(a) + aside * Math.cos(a), y: p.y - ahead * Math.cos(a) + aside * Math.sin(a)};
};

/** Where one ground ends and the next begins: under the front wheels, on the frame the timing says. */
export const KERB = aheadOf(at('choose', 'smooth'), WHEELS.front);
export const SLABS = aheadOf(at('home', 'slabs'), WHEELS.front);

export type Knock = {f: number; hard: number; wheel: 'rear' | 'front'; on: 'stone' | 'joint'};
/** Every knock of the film: on cobbles at each row, and softly at the joints between the slabs. */
export const KNOCKS: Knock[] = (() => {
  const out: Knock[] = [];
  (['rear', 'front'] as const).forEach((wheel, w) => {
    const reach = WHEELS[wheel];
    const [kerb, slabs] = [walked(at('choose', 'smooth')) + WHEELS.front, walked(at('home', 'slabs')) + WHEELS.front];
    let [row, slab] = [-1, -1];
    for (let i = 0; i < G.total * STEP; i++) {
      const [f, d] = [i / STEP, walked(i / STEP) + reach];
      if (d < kerb) {
        const n = Math.floor((d - WHEELS.rear) / ROW + 1e-6);
        if (n !== row) out.push({f, hard: 0.55 + 0.45 * rand(n * 3.1 + w * 17), wheel, on: 'stone'});
        row = n;
      } else if (d > slabs) {
        const n = Math.floor((d - slabs) / 0.32);
        if (n !== slab) out.push({f, hard: 0.13, wheel, on: 'joint'});
        slab = n;
      }
    }
  });
  return out.sort((a, b) => a.f - b.f);
})();

/** What the knocks do to the pram, each one rung down in about eight frames: `x` and `up` in metres, `turn` in degrees. */
export const shaken = (f: number) => {
  const s = {x: 0, up: 0, turn: 0};
  for (const k of KNOCKS) {
    const t = f - k.f;
    if (t < 0) break;
    if (t > 14) continue;
    const ring = k.hard * (1 - Math.exp(-t / 0.7)) * Math.exp(-t / 2.6);
    const side = rand(k.f * 7.7) - 0.5;
    s.up += 0.0032 * ring * Math.cos(t * 1.25);
    s.x += 0.0034 * side * ring * Math.cos(t * 1.05);
    s.turn += (k.wheel === 'front' ? 1 : -1) * 0.75 * side * ring * Math.cos(t * 0.95);
  }
  return s;
};
/** How rough it is, 0 to 1, for the coffee and for the line on the phone: it follows the knocks and calms down slowly. */
export const rough = (f: number) => {
  let r = 0;
  for (const k of KNOCKS) {
    if (k.f > f) break;
    r = Math.max(r, k.hard * Math.exp(-(f - k.f) / 11));
  }
  return r;
};

/** The wind at the door, about -1 to 1: it gets up as the pram stops. `tree` is which branch: two of them never move together. */
export const wind = (f: number, tree: number) => {
  const t = f - at('home', 'brake');
  return ramp(f, at('home', 'brake'), at('home', 'near'), ease.sway) * (0.6 * Math.sin(t * 0.071 + tree * 2.1) + 0.4 * Math.sin(t * 0.163 + tree * 4.4));
};
/** What the stop does to the coffee, 1 to -1: it runs up the front of the cup and comes back, a little less each time. */
export const slosh = (f: number) => {
  const t = f - at('home', 'stop') + 12;
  return t < 0 ? 0 : (1 - Math.exp(-t / 5)) * Math.exp(-t / 24) * Math.cos(t * 0.42);
};
/** Asleep: a breath every two seconds, 0 to 1. */
export const breath = (f: number) => 0.5 - 0.5 * Math.cos((f / 60) * 2 * Math.PI);

/** The eye: over the bar, looking straight down. `x` and `y` are measured from the bar, `h` is metres above the street. Things near it are large and quick, the street is small and slow, and this is all the depth there is. */
export type Eye = {x: number; y: number; h: number};
/** From, to, where, and how much sooner the eye goes along than down (1 is together): at the door the phone would touch the lower edge on the way in. */
const EYES: readonly [number, number, Eye, number?][] = [
  [at('quick', 'kneel'), at('choose', 'read') + 14, {x: 0.078, y: -0.022, h: 1.246}],
  [at('quiet', 'rise'), at('quiet', 'risen'), {x: -0.075, y: -0.26, h: 1.86}],
  [at('home', 'slabs'), at('home', 'near'), {x: 0.005, y: -0.055, h: 1.325}, 1.6],
];
export const eye = (f: number): Eye =>
  EYES.reduce<Eye>((v, [a, b, to, sooner = 1]) => {
    const t = ramp(f, a, b, ease.sway);
    // height changes evenly to the eye for what lies on the bar
    return {x: lerp(v.x, to.x, t), y: lerp(v.y, to.y, 1 - (1 - t) ** sooner), h: 1 + (v.h - 1) * ((to.h - 1) / (v.h - 1)) ** t};
  }, {x: -0.075, y: -0.27, h: 1.98});

/** Pixels in one metre, for a thing `z` metres above the street. */
export const LENS = 1280;
export const scaleAt = (e: Eye, z: number) => LENS / (e.h - z);
/** CSS that puts a layer drawn in the pram's own metres (`unit` pixels to a metre, the bar at 0, 0) where the eye sees it at height `z`. */
export const seenAt = (e: Eye, z: number, unit: number) => {
  const s = scaleAt(e, z);
  return `translate(${960 - e.x * s}px, ${540 - e.y * s}px) scale(${s / unit})`;
};
/** The same for the street, which turns under the pram. */
export const streetAt = (f: number, unit: number) => {
  const [e, p] = [eye(f), pram(f)];
  return `${seenAt(e, 0, unit)} rotate(${-heading(f)}deg) translate(${-p.x * unit}px, ${-p.y * unit}px)`;
};
