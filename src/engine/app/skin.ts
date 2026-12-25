// What a product's screens are made of in one film, and the arithmetic every part of them shares. No React in here, so the tests can read it.

export type Skin = {
  /** What the screen stands on, and the panels that lie on it: the second is a little nearer to the eye than the first. */
  ground: string;
  panel: string;
  raised: string;
  /** The thin edge of a panel, and the rule between two rows. */
  line: string;
  ink: string;
  /** What is read after the first, and what is read last. */
  soft: string;
  dim: string;
  /** The one colour that means something here, and the letters on it. */
  accent: string;
  onAccent: string;
  good: string;
  warn: string;
  /** Families from filmFonts: the voice of the product, its small print, and the large face of the film when it has one. */
  voice: string;
  detail: string;
  title?: string;
  /** The usual weight, and the weight of a title. Medium by default: 500 and 500. */
  weight?: number;
  titleWeight?: number;
  /** The corner of a card in px. A control has about half of it. */
  corner: number;
};

export const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** 0 to 1 between frames a and b, at an even speed. */
export const part = (f: number, a: number, b: number) => (b <= a ? (f >= b ? 1 : 0) : cl((f - a) / (b - a)));
/** The same with a fast start and a long landing: 3 for things, 4 for a panel, 2 for a line that is drawn. */
export const land = (f: number, a: number, b: number, power = 3) => 1 - (1 - part(f, a, b)) ** power;
/** The same, gathering speed: the way out. */
export const go = (f: number, a: number, b: number, power = 3) => part(f, a, b) ** power;

export type Key = readonly [frame: number, value: number];
/** A value through keys, smooth and never past one of them: what a move measured frame by frame, or timed by ear, is written down in. */
export const keyed = (f: number, keys: readonly Key[]): number => {
  const n = keys.length;
  if (!n) throw new Error('keyed needs at least one [frame, value].');
  if (f <= keys[0][0]) return keys[0][1];
  if (f >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0;
  while (keys[i + 1][0] <= f) i++;
  const d = (j: number) => (keys[j + 1][1] - keys[j][1]) / (keys[j + 1][0] - keys[j][0]);
  const m = (j: number) => (j === 0 ? d(0) : j === n - 1 ? d(n - 2) : d(j - 1) * d(j) <= 0 ? 0 : 2 / (1 / d(j - 1) + 1 / d(j)));
  const h = keys[i + 1][0] - keys[i][0];
  const t = (f - keys[i][0]) / h;
  return keys[i][1] * (1 + 2 * t) * (1 - t) ** 2 + m(i) * h * t * (1 - t) ** 2 + keys[i + 1][1] * t * t * (3 - 2 * t) + m(i + 1) * h * t * t * (t - 1);
};

/** A click: the thing pressed is at 1 - 0.05 * tap. Down in two frames, back in six. */
export const tap = (f: number, at: number) => (f < at - 2 ? 0 : f <= at ? part(f, at - 2, at) : 1 - land(f, at, at + 6, 2));

const rgb = (c: string) => {
  const h = c.replace('#', '');
  return (h.length === 3 ? [...h].map((x) => parseInt(x + x, 16)) : [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))) as [number, number, number];
};
/** A hex colour at a strength: tint(skin.accent, 0.2). */
export const tint = (c: string, a: number) => `rgba(${rgb(c).join(',')},${+cl(a).toFixed(3)})`;
/** How light a hex colour is, 0 to 1. */
export const light = (c: string) => {
  const [r, g, b] = rgb(c);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};

/** 1234567.8 -> "1,234,568"; decimals only when asked. */
export const figure = (v: number, decimals = 0) => {
  const [a, b] = Math.abs(v).toFixed(decimals).split('.');
  return `${v < 0 ? '-' : ''}${a.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}${b ? `.${b}` : ''}`;
};

const NOISE = 'ABCDEFGHKLMNPRSTUVXYZ0123456789#%&$+=';
const dice = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Text on its way to being right: every letter is another one until the front has passed it. The front takes `frames` from left to right. Figures stay figures. */
export const settling = (text: string, f: number, at: number, frames = 10, seed = 1) => {
  if (f >= at + frames) return text;
  if (f < at) return '';
  const front = ((f - at) / frames) * (text.length + 3);
  return [...text]
    .map((ch, i) => {
      if (i < front - 3 || ch === ' ') return ch;
      if (i > front) return '';
      const n = dice(seed * 31 + i * 7.3 + Math.floor(f / 2) * 1.7);
      return /\d/.test(ch) ? String(Math.floor(n * 10)) : NOISE[Math.floor(n * NOISE.length)];
    })
    .join('');
};

export type Spot = readonly [x: number, y: number];
/** Where the pointer is on a trip of places: `[frame, x, y]`. It leaves slowly, brakes long, and its way bends a little, as a hand's does. */
export const travel = (f: number, stops: readonly (readonly [number, number, number])[], bend = 0.12): Spot => {
  if (!stops.length) throw new Error('travel needs at least one [frame, x, y].');
  if (f <= stops[0][0]) return [stops[0][1], stops[0][2]];
  for (let i = 1; i < stops.length; i++) {
    const [b, bx, by] = stops[i];
    const [a, ax, ay] = stops[i - 1];
    if (f >= b) continue;
    const t = part(f, a, b);
    const e = t < 0.3 ? (t / 0.3) ** 2 * 0.22 : 0.22 + 0.78 * (1 - (1 - (t - 0.3) / 0.7) ** 3);
    const side = Math.sin(Math.PI * e) * bend * (i % 2 ? 1 : -1);
    return [ax + (bx - ax) * e - (by - ay) * side, ay + (by - ay) * e + (bx - ax) * side];
  }
  const z = stops[stops.length - 1];
  return [z[1], z[2]];
};
