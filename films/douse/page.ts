// The print: lines laid out once, every letter with a place of its own. While the table is bent the letters are bent with it, then they leave the
// page one by one and fall into the phone. When it is shut they come out from under the lid, and stand in another order.
import {clamp01, ease, lerp, rand} from '../../src/engine/motion.ts';
import type {Bent} from './bend.ts';
import {lamp, swell} from './paint.ts';
import {BOOK, LEFT, PHONE, RIGHT, TYPE} from './place.ts';
import type {Pen} from './solid.ts';
import {C, F} from './theme.ts';
import {gazeAt} from './state.ts';
import {SHUT, T} from './timing.ts';
import {AGAIN, NAME, STORY, WHAT, WHEN} from './words.ts';

export type Letter = {ch: string; x: number; y: number};
const WIDE = BOOK.w - 2 * TYPE.inset;
const font = (size: number) => `420 ${size}px ${F.voice}`;

/** Breaks the story into lines that fit the page, going round to its beginning when it is over. */
const linesOf = (g: Pen, count: number) => {
  g.font = font(TYPE.size);
  const words = STORY.split(' ');
  const lines: string[] = [];
  let line = '';
  for (let i = 0; lines.length < count; i++) {
    const w = words[i % words.length];
    if (line && g.measureText(`${line} ${w}`).width > WIDE) {
      lines.push(line);
      line = w;
    } else line = line ? `${line} ${w}` : w;
  }
  return lines;
};
const lettersOf = (g: Pen, lines: readonly string[]): Letter[] => {
  g.font = font(TYPE.size);
  return lines.flatMap((line, i) => {
    const [x, y] = [i < TYPE.rows ? LEFT : RIGHT, TYPE.first + (i % TYPE.rows) * TYPE.line];
    // the width up to here and not the sum of the letters, so that the kerning is kept
    return [...line].map((ch, k) => ({ch, x: x + g.measureText(line.slice(0, k + 1)).width - g.measureText(ch).width, y})).filter((l) => l.ch !== ' ');
  });
};

const setLines = (g: Pen, lines: readonly string[], x: number) => {
  g.font = font(TYPE.size);
  g.textAlign = 'left';
  g.fillStyle = C.ink;
  lines.forEach((l, i) => g.fillText(l, x, TYPE.first + i * TYPE.line));
};
/** the last page: like the first page of a chapter */
const setName = (g: Pen) => {
  const x = BOOK.spine + BOOK.w / 2 + 2;
  g.fillStyle = C.ink;
  g.textAlign = 'center';
  g.font = `440 78px ${F.voice}`;
  g.fillText(NAME, x, 476);
  g.font = font(34);
  g.fillText(WHAT, x, 536);
  g.font = font(24);
  g.fillText(WHEN, x, 790);
};

export const makeBook = (g: Pen) => {
  const turns = T.turn.events.leaf.length;
  const lines = linesOf(g, TYPE.rows * 2 * turns);
  const part = (n: number) => lines.slice(n * TYPE.rows, (n + 1) * TYPE.rows);
  /** prints a page as it lies in the open book. Page 0 is on the left, 1 on the right, 2 on the back of 1 */
  const print = (pen: Pen, n: number) => (n === 2 * turns + 1 ? setName(pen) : n < 2 * turns ? setLines(pen, part(n), n % 2 ? RIGHT : LEFT) : undefined);
  // a page that turns is a picture of itself, cut into strips
  const sheets = Array.from({length: 2 * turns + 2}, (_, n) => {
    const s = document.createElement('canvas');
    [s.width, s.height] = [BOOK.w * 2, BOOK.h * 2];
    const pen = s.getContext('2d')!;
    pen.fillStyle = `rgb(${C.page.join(',')})`;
    pen.fillRect(0, 0, s.width, s.height);
    pen.setTransform(2, 0, 0, 2, -2 * (n % 2 ? BOOK.spine : BOOK.spine - BOOK.w), -2 * BOOK.top);
    print(pen, n);
    return s;
  });
  const before = lettersOf(g, Array(TYPE.rows * 2).fill(AGAIN));
  const after = lettersOf(g, lines.slice(0, TYPE.rows * 2));
  const out = Math.hypot(BOOK.spine + BOOK.w - PHONE.x, 420);
  const far = (l: Letter) => Math.hypot(l.x - PHONE.x, l.y - PHONE.y) / out;
  const leave = before.map((l, i) => lerp(T.pull.from + T.pull.events.leave, SHUT - 34, clamp01(0.8 * far(l) + 0.3 * rand(i + 5) - 0.12)));
  const come = after.map((l, i) => T.quiet.from + T.quiet.events.back + 9 * far(l) + 4 * rand(i + 70));
  // one page as it is lit on this frame, before it is cut
  const lit = document.createElement('canvas');
  [lit.width, lit.height] = [BOOK.w * 2, BOOK.h * 2];
  return {print, sheets, lit: lit.getContext('2d')!, before, after, leave, come, turns};
};
export type Book = ReturnType<typeof makeBook>;

const place = (g: Pen, l: Letter, at: {x: number; y: number}, m: readonly number[], turn: number, size: number) => {
  const half = TYPE.size * 0.25; // a letter turns round its own middle
  g.save();
  g.translate(at.x, at.y);
  g.transform(m[0], m[1], m[2], m[3], 0, 0);
  g.rotate(turn);
  g.scale(size, size);
  g.fillText(l.ch, -half, half);
  g.restore();
};
const FLIGHT = 30;
const FLAT4 = [1, 0, 0, 1] as const;

/** The letters on the page, and those in the air. `air` says which of the two to draw: the ones in the air pass over the things on the table. */
export const drawLetters = (g: Pen, book: Book, f: number, bent: Bent, air: boolean) => {
  g.font = font(TYPE.size);
  g.textAlign = 'left';
  g.fillStyle = C.ink;
  const half = TYPE.size * 0.25;
  const fall = f < SHUT;
  const gaze = gazeAt(f);
  const list = fall ? book.before : book.after;
  list.forEach((l, i) => {
    const t = fall ? clamp01((f - book.leave[i]) / FLIGHT) : 1 - clamp01((f - book.come[i]) / 22);
    const flying = t > 0;
    if (flying !== air || t >= 1) return;
    const home = {x: l.x + half, y: l.y - half};
    if (!flying) {
      const to = bent.to(home);
      // a line gives under the one who reads it, and the word that is read is a little nearer
      const [dx, dy] = [home.x - gaze.x, home.y - gaze.y];
      const under = fall ? 0 : gaze.much * Math.exp(-((dx / 88) ** 2) - (dy / 44) ** 2);
      place(g, l, {x: to.x + 0.16 * dx * under, y: to.y + 9 * under}, to.m, -0.0032 * dx * under, 1 + 0.17 * under);
      return;
    }
    // round and in: slow to come off the page, and then it has no choice
    const go = fall ? t ** 2.1 : t ** 4; // back in its place early, so that a word is a word again and not a crowd
    const from = bent.to(home);
    const [dx, dy] = [from.x - PHONE.x, from.y - PHONE.y];
    const swing = (fall ? 0.75 : -0.5) * go * (0.6 + 0.8 * rand(i + 300));
    const [c, s, k] = [Math.cos(swing), Math.sin(swing), 1 - go];
    const at = {x: PHONE.x + (dx * c - dy * s) * k, y: PHONE.y + (dx * s + dy * c) * k};
    const lift = Math.sin(Math.PI * Math.min(1, t * 1.6 > 1 ? 1 : t * 1.6)) + (fall ? 0 : 0.4 * t);
    const spin = go * 3.4 * (rand(i + 900) - 0.5);
    const size = (1 + 0.35 * lift) * lerp(1, 0.22, go);
    const m = fall ? from.m.map((v, n) => lerp(v, FLAT4[n], Math.min(1, t * 3))) : FLAT4;
    const a = g.globalAlpha;
    g.globalAlpha = a * 0.22 * Math.min(1, lift + 0.2);
    place(g, l, {x: at.x + 3 + 9 * lift, y: at.y + 4 + 11 * lift}, m, spin, size);
    g.globalAlpha = a;
    place(g, l, at, m, spin, size);
  });
};

/** The pages that are in the air. A page is pulled over by its corner, so its edge is ahead of the part near the fold. It is cut into upright strips,
 * each one stands at its own angle, and the ones that are higher are nearer to the camera. */
export const drawLeaves = (g: Pen, book: Book, turned: readonly number[], eye: {x: number; y: number}) => {
  const cuts = 44;
  const step = BOOK.w / cuts;
  const strips = turned.flatMap((t, n) => {
    if (t <= 0 || t >= 1) return [];
    let [x, z] = [0, 0];
    return Array.from({length: cuts}, (_, i) => {
      const u = (i + 0.5) / cuts;
      const angle = Math.PI * ease.sway(clamp01(t * 1.55 - 0.55 * (1 - u)));
      const [x0, z0] = [x, z];
      x += Math.cos(angle) * step;
      z += Math.sin(angle) * step;
      return {n, i, angle, x0, x1: x, z0, z1: z};
    });
  });
  // what the pages in the air keep the lamp from
  for (const n of new Set(strips.map((s) => s.n))) {
    const own = strips.filter((s) => s.n === n);
    const tip = own[cuts - 1];
    const reach = Math.max(-BOOK.w, Math.min(BOOK.w, tip.x1 + 0.5 * tip.z1));
    const dark = g.createLinearGradient(BOOK.spine, 0, BOOK.spine + reach + 1, 0);
    dark.addColorStop(0, 'rgba(40,24,20,.34)');
    dark.addColorStop(0.8, 'rgba(40,24,20,.2)');
    dark.addColorStop(1, 'rgba(40,24,20,0)');
    g.fillStyle = dark;
    g.fillRect(Math.min(BOOK.spine, BOOK.spine + reach), BOOK.top, Math.abs(reach), BOOK.h);
  }
  const HIGH = 2700;
  const near = (x: number, z: number) => {
    const k = HIGH / (HIGH - z);
    return {x: eye.x + (BOOK.spine + x - eye.x) * k, top: eye.y + (BOOK.top - eye.y) * k, high: BOOK.h * k};
  };
  strips.sort((a, b) => a.z0 + a.z1 - b.z0 - b.z1);
  for (const s of strips) {
    const [a, b] = [near(s.x0, s.z0), near(s.x1, s.z1)];
    const back = b.x < a.x;
    const wide = Math.abs(b.x - a.x);
    if (wide < 0.02) continue;
    const from = 2 * (back ? BOOK.w - (s.i + 1) * step : s.i * step);
    const [left, top, high] = [Math.min(a.x, b.x), (a.top + b.top) / 2, (a.high + b.high) / 2];
    // the side of the page that is turned to the lamp is light, the other one is not, and when it lies down it is lit as the page in paint.ts is
    const face = (back ? 1 - 0.42 * Math.sin(s.angle) : 1 - 0.16 * Math.sin(s.angle)) * swell((s.i + 0.5) * step);
    const dark = book.lit.createLinearGradient(0, 0, 0, BOOK.h * 2);
    for (const v of [0, 0.5, 1]) dark.addColorStop(v, `rgba(4,2,0,${Math.max(0, 1 - face * lamp(left + wide / 2, BOOK.top + v * BOOK.h) * 0.98)})`);
    book.lit.drawImage(book.sheets[2 * s.n + (back ? 2 : 1)], from, 0, step * 2, BOOK.h * 2, from, 0, step * 2, BOOK.h * 2);
    book.lit.fillStyle = dark;
    book.lit.fillRect(from, 0, step * 2, BOOK.h * 2);
    g.drawImage(book.lit.canvas, from, 0, step * 2, BOOK.h * 2, left, top, wide + 0.7, high); // a little wider, so that no seam shows
  }
};
/** which two pages lie in the open book, under the ones in the air */
export const pagesNow = (turned: readonly number[]) => {
  const lifted = turned.filter((t) => t > 0).length;
  const landed = turned.filter((t) => t >= 1).length;
  return {left: 2 * landed, right: 2 * lifted + 1};
};
