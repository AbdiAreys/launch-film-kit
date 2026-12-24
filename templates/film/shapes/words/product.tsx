import React from 'react';
import {filmFonts} from '../../src/engine/fonts';
import {assets} from '../../src/engine/assets';
import type {StretchFont} from '../../src/engine/stretch';
import type {TypeStyle} from '../../src/engine/type';
import type {Box, Point, Row} from '../../src/engine/acts';
import fonts from './fonts.json';
import letters from './letters.json';
import {Cloth, ReturnKey, Swatch, tide, WEAVES} from './placeholder';

// Everything in this film that belongs to __NAME__, and nothing that does not. Film.tsx puts it in order, timing.ts says when. What is
// marked PLACEHOLDER is made up: replace it and delete the mark. npm run check fails while one is left.

export const NAME = __NAME_JSON__;
export const LINE = 'Say it, and it is woven.'; // PLACEHOLDER: what it is, in a few words
export const ADDRESS = 'yourproduct.com'; // PLACEHOLDER: where to get it

// PLACEHOLDER: the colours. Take them from the product's own site: npm run capture -- look <address>
export const C = {night: '#14121B', linen: '#EDE4CF', thread: '#F0B7A4', dusk: '#2B2440', rust: '#D8412F', sea: '#0B3C5D'};

// The fonts are in fonts.json: npm run fonts -- use __ID__ voice=<font>. The large letters that stretch are in letters.json:
// npm run fonts -- stretch __ID__ "<everything the piles say>".
const F = filmFonts('__ID__', fonts);
export const SAY = F.voice;
export const LETTERS = letters as StretchFont;
export const say = (size: number, o: Partial<TypeStyle> = {}): TypeStyle => ({family: SAY, size, weight: 300, tracking: -0.03, color: C.linen, ...o});
export const {Photo, Mix} = assets('__ID__');

// ---------------------------------------------------------------- what the film says
/** The opening: what people say to it, in its own words. Light on dark, heavy only for as long as a letter is plucked. */
export const PILE: Omit<Row, 'at'>[] = [
  {text: 'Say a word', does: 'pluck', ground: C.night, ink: C.linen, weight: [110, 620], pad: 130}, // PLACEHOLDER
  {text: 'wheat', does: 'pull', ground: '#D9A32B', ink: '#3A1D05', weight: [170, 660], stand: 'right'}, // PLACEHOLDER
  {text: 'tide', does: 'wave', ground: C.sea, ink: '#BFE6EC', weight: [150, 600], stand: 'left'}, // PLACEHOLDER
  {text: 'or two', does: 'wide', ground: C.dusk, ink: C.thread, weight: [150, 620]}, // PLACEHOLDER
];
/** The letter that opens, in the last line: which one, and where it stands alone. */
export const TAKE = {letter: 0, to: {x: 560, y: -250, w: 800, h: 1220} as Box};
export const SENT = ['One line in.', 'A whole cloth out.']; // PLACEHOLDER: said over the change itself

// ---------------------------------------------------------------- the control
/** What sends it: a key, a send button, the one word they type. Drawn as wide as the place below. */
export const Control = ReturnKey; // PLACEHOLDER: `down` goes 0 to 1 as it is pressed
export const CORNER = 0.048;

// ---------------------------------------------------------------- what comes out
/** What it makes, or what its answers look like: five, each as wide as its place, each with the word that asked for it. */
export const PLACE: Box = {x: 960, y: 160, w: 760, h: 760};
export const THINGS = WEAVES.map((_, i) => <Swatch key={i} i={i} />); // PLACEHOLDER
export const WORDS = WEAVES.map((w) => w.word); // PLACEHOLDER
/** A ground for each thing, and one for the control. */
export const GROUNDS = [C.dusk, C.sea, '#D9A32B', C.thread, C.night, C.linen];
export const INKS = [C.linen, C.linen, C.night, C.night, C.linen, C.night];
/** One of them so large that it is the whole frame: what the press uncovers. A line of the first is picked up afterwards. */
export const Whole: React.FC<{i?: number; at?: number}> = ({i = 0, at}) => <Cloth i={i} w={1920} h={1080} at={at} />; // PLACEHOLDER
/** What it is after each change while the words stand. It ends on the first again. */
export const MORE = [4, 1, 0];
export const LINE_IN_IT = (f: number): Point[] => Array.from({length: 120}, (_, i): Point => [-60 + (i / 119) * 2040, tide(12, -60 + (i / 119) * 2040, f)]); // PLACEHOLDER
export const LINE_INK = WEAVES[0].thread;

// ---------------------------------------------------------------- the mark
/** The logo: its outside line in a square of 1 by 1, and what is drawn on it, in a square of 100 by 100. */
export const MARK = {
  // PLACEHOLDER
  outline: [[0.5, 0], [1, 0], [1, 0.26], [0.88, 0.26], [0.88, 0.74], [1, 0.74], [1, 1], [0, 1], [0, 0.74], [0.12, 0.74], [0.12, 0.26], [0, 0.26], [0, 0], [0.5, 0]] as Point[],
  Inside: () => <path d="M12 36H88M12 45.5H88M12 55H88M12 64.5H88" stroke={C.night} strokeWidth={4.2} />,
};
/** What the ground still has of the film when the name stands on it. */
export const Trace: React.FC<{lit: boolean}> = ({lit}) => (
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: 27}, (_, r) => (
      <path key={r} d={Array.from({length: 70}, (_q, i) => `${i ? 'L' : 'M'}${i * 28} ${tide(r - 1, i * 28, 40).toFixed(1)}`).join('')} fill="none" stroke={lit ? C.rust : '#1E1B28'} strokeWidth={lit ? 5 : 4} />
    ))}
  </svg>
);
export const STYLES = {name: say(230, {weight: 300}), line: say(78, {weight: 300}), address: say(54, {weight: 400, color: C.thread, tracking: -0.01})};
