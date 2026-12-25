// Music as outlines: a part's bars in, paths out. One unit is one space of the stave, y runs down, the top line is 0 and the bottom one 4.
// Notes stand where their time is, so that what sounds together stands together in every part.
import {GLYPH} from './glyphs.ts';
import {CHORDS, type Clef, type Part, TONES} from './parts.ts';

/** `fill` is heads, rests and signs; `line` is stems, beams and ledger lines. Apart, because where the two overlap in one path the overlap would be a hole. */
export type Ink = {fill: string; line: string};
type Note = {step: number; alter: number; at: number; len: number};

const LETTERS = 'CDEFGAB';
const SEMITONES = [0, 2, 4, 5, 7, 9, 11];
const HEAD = GLYPH.head.w;
const STEM = 0.13;
/** Which step stands on the bottom line, and where the sharps of a key signature go. */
const CLEFS: Record<Clef, {bottom: number; sharps: number[]}> = {treble: {bottom: 30, sharps: [38, 35, 39]}, alto: {bottom: 24, sharps: [31, 28, 32]}, bass: {bottom: 18, sharps: [24, 21, 25]}};
const KEY = ['F', 'C', 'G']; // in the order they are added
export const BAR = 13; // spaces from one bar line to the next
const PAD = 1.75; // from a bar line to the first note

const n = (v: number) => String(Math.round(v * 1000) / 1000);
const put = (d: string, x: number, y: number) => d.replace(/([A-Z])([^A-Z]*)/g, (_, c: string, rest: string) => {
  const v = rest.match(/-?[\d.]+/g)?.map(Number) ?? [];
  if (c === 'Z') return 'Z';
  if (c === 'H') return `H${v.map((q) => n(q + x)).join(' ')}`;
  if (c === 'V') return `V${v.map((q) => n(q + y)).join(' ')}`;
  return c + v.map((q, i) => n(q + (i % 2 ? y : x))).join(' ');
});
const box = (x: number, y: number, w: number, h: number) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
const stepOf = (letter: string, octave: number) => LETTERS.indexOf(letter) + 7 * octave;
const read = (name: string) => {
  const m = /^([A-G])(#?)(\d)$/.exec(name);
  if (!m) throw new Error(`"${name}" is not a note`);
  return {step: stepOf(m[1], Number(m[3])), alter: m[2] ? 1 : 0};
};
const semitone = ({step, alter}: {step: number; alter: number}) => SEMITONES[step % 7] + 12 * Math.floor(step / 7) + alter;

/** Every bar of a part as notes, as the player reads them. A chord tone goes to the octave nearest the note before it. */
export const notesOf = (part: Part): (Note | {at: number; len: number})[][] => {
  const [low, first, high] = part.range.map(read);
  let last = first.step;
  return part.bars.map((bar, b) => {
    let at = 0;
    return bar.split(' ').map((token) => {
      const [what, length] = token.split('/');
      const len = Number(length);
      const here = at;
      at += len;
      if (what === '.') return {at: here, len};
      let note: {step: number; alter: number};
      if (/^[a-d]$/.test(what)) {
        const chords = CHORDS[b].split(' ');
        const tones = TONES[chords[Math.floor((here / 16) * chords.length)]];
        const tone = tones['abcd'.indexOf(what)];
        const octaves = [1, 2, 3, 4, 5, 6].map((o) => stepOf(tone[0], o)).filter((s) => s >= low.step && s <= high.step);
        if (!octaves.length) throw new Error(`${part.name}, bar ${b}: no ${tone} between ${part.range[0]} and ${part.range[2]}`);
        note = {step: octaves.reduce((p, q) => (Math.abs(q - last) < Math.abs(p - last) ? q : p)), alter: tone.length > 1 ? 1 : 0};
      } else note = read(what);
      last = note.step;
      if (part.up) {
        const [steps, semis] = part.up;
        const step = note.step + steps;
        note = {step, alter: semitone(note) + semis - semitone({step, alter: 0})};
      }
      return {...note, at: here, len};
    });
  });
};

/** Clef and key signature. They start at x = 0. */
export const signs = (part: Pick<Part, 'clef' | 'sharps'>): Ink => {
  const {bottom, sharps} = CLEFS[part.clef];
  const x = GLYPH[part.clef].w + 0.55;
  return {fill: GLYPH[part.clef].d + sharps.slice(0, part.sharps).map((s, i) => put(GLYPH.sharp.d, x + i * 1.02, 4 - (s - bottom) / 2)).join(''), line: ''};
};

export const noteX = (at: number) => PAD + (at / 16) * (BAR - PAD - 0.35);

/** One bar, note by note, so that a film can ink them one at a time. The bar begins at x = 0. */
export const engraveBar = (part: Part, bar: ReturnType<typeof notesOf>[number]): Ink[] => {
  const {bottom} = CLEFS[part.clef];
  const heard = new Map<number, number>(); // accidentals hold to the end of the bar
  const inks: Ink[] = [];
  for (let i = 0; i < bar.length; i++) {
    const one = bar[i];
    if (!('step' in one)) {
      const x = noteX(one.at);
      inks.push(one.len === 16 ? {fill: '', line: box(BAR / 2 - 0.6, 1, 1.2, 0.5)} : one.len === 8 ? {fill: '', line: box(x, 1.5, 1.2, 0.5)} : {fill: put(GLYPH.quarterRest.d, x, 0), line: ''});
      continue;
    }
    // two eighths share a beam
    const next = bar[i + 1];
    const pair = one.len === 2 && next && 'step' in next && next.len === 2 ? [one, next] : [one];
    if (pair.length === 2) i++;
    const ys = pair.map((q) => 4 - (q.step - bottom) / 2);
    const up = ys.reduce((a, b) => a + b, 0) / ys.length > 2;
    let ends = ys.map((y) => y + (up ? -3.5 : 3.5));
    if (pair.length === 2) {
      // the beam leans less than the notes do, and no stem gets shorter than it should
      const lean = Math.max(-0.5, Math.min(0.5, (ends[1] - ends[0]) / 2));
      const from = up ? Math.min(ends[0], ends[1] - lean) : Math.max(ends[0], ends[1] - lean);
      ends = [from, from + lean];
    }
    const stems = pair.map((q) => noteX(q.at) + (up ? HEAD - STEM : 0));
    pair.forEach((q, k) => {
      const [x, y] = [noteX(q.at), ys[k]];
      let fill = put(q.len === 16 ? GLYPH.whole.d : q.len === 8 ? GLYPH.half.d : GLYPH.head.d, x, y);
      const letter = q.step % 7;
      const key = KEY.slice(0, part.sharps).includes(LETTERS[letter]) ? 1 : 0;
      if (q.alter !== (heard.get(q.step) ?? key)) fill += put(q.alter ? GLYPH.sharp.d : GLYPH.natural.d, x - (q.alter ? GLYPH.sharp.w : GLYPH.natural.w) - 0.2, y);
      heard.set(q.step, q.alter);
      let line = '';
      const pos = q.step - bottom;
      const wide = q.len === 16 ? GLYPH.whole.w : HEAD;
      for (let p = -2; p >= pos; p -= 2) line += box(x - 0.4, 4 - p / 2 - 0.08, wide + 0.8, 0.16);
      for (let p = 10; p <= pos; p += 2) line += box(x - 0.4, 4 - p / 2 - 0.08, wide + 0.8, 0.16);
      if (q.len < 16) line += box(stems[k], up ? ends[k] : y + 0.15, STEM, Math.abs(y - ends[k]) - 0.15);
      if (k === 1) {
        const [a, b, t] = [stems[0], stems[1] + STEM, up ? 0.5 : -0.5];
        const [y0, y1] = up ? ends : ends.map((e) => e + t);
        line += `M${n(a)} ${n(y0)}L${n(b)} ${n(y1)}L${n(b)} ${n(y1 + 0.5)}L${n(a)} ${n(y0 + 0.5)}Z`;
      }
      inks.push({fill, line});
    });
  }
  return inks;
};

export const join = (inks: Ink[]): Ink => ({fill: inks.map((i) => i.fill).join(''), line: inks.map((i) => i.line).join('')});
/** The same ink further to the right. */
export const moved = (ink: Ink, x: number): Ink => ({fill: put(ink.fill, x, 0), line: ink.line.replace(/M(-?[\d.]+)/g, (_, v: string) => `M${n(Number(v) + x)}`).replace(/L(-?[\d.]+)/g, (_, v: string) => `L${n(Number(v) + x)}`)});
/** Five lines from x to x + w, and a bar line at every x in `bars`. */
export const stave = (x: number, w: number, bars: number[]) => [0, 1, 2, 3, 4].map((y) => box(x, y - 0.045, w, 0.09)).join('') + bars.map((b) => box(b - 0.08, 0, 0.16, 4)).join('');
