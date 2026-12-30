// Letters as shapes, for words that a thing says, pulls, carries or turns into other words. `npm run fonts -- outlines <film> "<everything they say>"` writes films/<film>/outlines.json from a font of
// the film. Words that are only read stay words: set those with the font itself (`Say` in product.tsx).
import {along} from './shapes.ts';
import {lerp} from './motion.ts';

export type P = [number, number];
/** One letter for each key: its width and its outlines, in thousandths of the size of the type. y goes up. */
export type Outlines = Record<string, {w: number; c: readonly (readonly number[])[]}>;
export type Letter = {ch: string; pts: P[][]; x: number; w: number};
const SPACE = 0.32;
const of = (font: Outlines, ch: string) => { const g = font[ch]; if (!g) throw new Error(`no outline of "${ch}": npm run fonts -- outlines`); return g; };

/** A word as outlines in pixels of the frame. `em` is its size, (x, y) the left end of its baseline, `track` the room between the letters. */
export const word = (font: Outlines, text: string, em: number, x: number, y: number, track = 0): Letter[] => {
  let at = x;
  return [...text].map((ch) => {
    if (ch === ' ') { at += em * SPACE; return {ch, pts: [], x: at, w: 0}; }
    const g = of(font, ch); const left = at; const k = em / 1000;
    at += g.w * k + track;
    return {ch, pts: g.c.map((c) => Array.from({length: c.length / 2}, (_, i): P => [left + c[2 * i] * k, y - c[2 * i + 1] * k])), x: left, w: g.w * k};
  });
};
export const wordWidth = (font: Outlines, text: string, em: number, track = 0) => [...text].reduce((s, ch) => s + (ch === ' ' ? em * SPACE : (of(font, ch).w * em) / 1000 + track), -track);
/** Outlines as an SVG path. `bend` moves every point on the way: into a mouth, along a rope, over a wave. */
export const pathOf = (cs: readonly P[][], bend: (p: P) => P = (p) => p) => cs.map((c) => `M${c.map((p) => { const q = bend(p); return `${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }).join('L')}Z`).join('');

// ---------- one word into another, letter by letter: every point of an outline has a partner in the next one ----------
const N = 160;
const area = (c: P[]) => c.reduce((s, p, i) => { const q = c[(i + 1) % c.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
const ready = (c: P[], n = N): P[] => {
  const d = area(c) < 0 ? [...c].reverse() : c;
  let k = 0; d.forEach((p, i) => { if (p[0] * 0.5 - p[1] < d[k][0] * 0.5 - d[k][1]) k = i; });
  const r = [...d.slice(k), ...d.slice(0, k)];
  return along([...r, r[0]], n) as P[];
};
const middle = (c: P[]): P => { const xs = c.map((p) => p[0]); const ys = c.map((p) => p[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; };
const size = (c: P[]) => Math.abs(area(c));
export type Pair = {a: P[]; b: P[]}[];
/** For each letter of the second word, the outlines it comes from. Where there are more letters than before, two come out of one. The first can also be pieces of a thing: a branch that becomes a name. */
export const pairs = (from: readonly {pts: P[][]}[], to: readonly {pts: P[][]}[]): Pair[] => {
  const n = Math.max(from.length, to.length);
  return Array.from({length: n}, (_, i) => {
    const A = [...from[Math.floor((i * from.length) / n)].pts].sort((x, y) => size(y) - size(x)); const B = [...to[Math.floor((i * to.length) / n)].pts].sort((x, y) => size(y) - size(x));
    return Array.from({length: Math.max(A.length, B.length)}, (_, j) => ({
      a: A[j] ? ready(A[j]) : Array.from({length: N}, () => middle(A[0])),
      b: B[j] ? ready(B[j]) : Array.from({length: N}, () => middle(B[0])),
    }));
  });
};
/** The pair on its way, as a path. `t` gets a point of the first outline and says how far it has come. Fill it with "evenodd". */
export const turned = (pair: Pair, t: (p: P) => number, hop = 0, float: (x: number) => number = () => 0): string => pair.map(({a, b}) => `M${a.map((p, k) => { const u = t(p); const x = lerp(p[0], b[k][0], u); return `${x.toFixed(1)} ${(lerp(p[1], b[k][1], u) - hop * Math.sin(Math.PI * u) + float(x)).toFixed(1)}`; }).join('L')}Z`).join('');

// ---------- a word that is called out ----------
/** left, right, bottom and top of the ink of a letter, in thousandths of the size. */
export const ink = (font: Outlines, ch: string): readonly [number, number, number, number] => {
  let [a, b, c, d] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const p of of(font, ch).c) for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); b = Math.max(b, p[i]); c = Math.min(c, p[i + 1]); d = Math.max(d, p[i + 1]); }
  return [a, b, c, d];
};
/** `from` is the mouth, `face` where it looks, `up` and `down` how wide it opens in radians, `near` and `far` where the word begins and ends, in pixels from the mouth. */
export type Cone = {from: readonly [number, number]; face: 1 | -1; up: number; down: number; near: number; far: number};
/** A word that leaves a mouth: small at the lips, as tall as the frame where it has got to. `here(i)` is how much room letter i has taken, 0 to 1 and more, so a letter can be held. `roll` lets it swing. */
export const shout = (font: Outlines, text: string, cone: Cone, here: (i: number) => number, roll: (d: number) => number = () => 0): {d: string; i: number}[] => {
  const all = [...text]; const inks = all.map((ch) => (ch === ' ' ? null : ink(font, ch)));
  const [lo, hi] = [Math.min(...inks.map((v) => v?.[2] ?? Infinity)), Math.max(...inks.map((v) => v?.[3] ?? -Infinity))];
  const wide = inks.map((v) => (v ? (v[1] - v[0]) / 1000 + 0.09 : 0.3)); const now = wide.map((w, i) => w * here(i));
  const k = Math.log(cone.far / cone.near) / Math.max(wide.reduce((s, v) => s + v, 0), now.reduce((s, v) => s + v, 0));
  const [tu, td] = [Math.tan(cone.up), Math.tan(cone.down)];
  let at = 0;
  return all.map((_, i) => (cone.face === 1 ? i : all.length - 1 - i)).map((i) => {
    const [a, b] = [at, (at += now[i])]; const v = inks[i];
    if (!v || now[i] < 0.02) return {d: '', i};
    const pad = 0.045 * Math.min(1, here(i));
    return {i, d: of(font, all[i]).c.map((p) => { let s = ''; for (let j = 0; j < p.length; j += 2) {
      let u = (p[j] - v[0]) / (v[1] - v[0]); if (cone.face === -1) u = 1 - u;
      const far = cone.near * Math.exp(k * lerp(a + pad, b - pad, u)); const h = (p[j + 1] - lo) / (hi - lo);
      s += `${j ? 'L' : 'M'}${(cone.from[0] + cone.face * far).toFixed(1)} ${(lerp(cone.from[1] + far * td, cone.from[1] - far * tu, h) + roll(far)).toFixed(1)}`;
    } return s + 'Z'; }).join('')};
  });
};
