import React from 'react';
import {filmFonts} from '../../src/engine/fonts';
import {assets} from '../../src/engine/assets';
import type {StretchFont} from '../../src/engine/stretch';
import type {TypeStyle} from '../../src/engine/type';
import {type Box, onScreen, type Point, type Row, Seen, type View} from '../../src/engine/acts';
import fonts from './fonts.json';
import letters from './letters.json';
import {PLATES, PlateThing, STROKE, Table, TABLE, TableWorld, Towel} from './placeholder';

// Everything in this film that belongs to __NAME__, and nothing that does not. Film.tsx puts it in order, timing.ts says when. What is
// marked PLACEHOLDER is made up: replace it and delete the mark. npm run check fails while one is left.

export const NAME = __NAME_JSON__;
export const LINE = 'Painted while it turns.'; // PLACEHOLDER: what it is, in a few words
export const ADDRESS = 'yourproduct.com'; // PLACEHOLDER: where to get it

// PLACEHOLDER: the colours. Take them from the things themselves, and from the product's own site: npm run capture -- look <address>
export const C = {cobalt: '#1C3FAE', linen: '#F4EFE3', cloth: '#E8553A', stripe: '#D8432B', ink: '#1E1B1D', rose: '#EFA9A7', green: '#22463A', ochre: '#EDB63B'};

// The fonts are in fonts.json: npm run fonts -- use __ID__ voice=<font>. The large letters that stretch are in letters.json:
// npm run fonts -- stretch __ID__ "<everything the piles say>".
const F = filmFonts('__ID__', fonts);
export const SAY = F.voice;
export const LETTERS = letters as StretchFont;
export const say = (size: number, o: Partial<TypeStyle> = {}): TypeStyle => ({family: SAY, size, weight: 400, tracking: -0.035, color: C.linen, ...o});
export const {Photo, Mix} = assets('__ID__');

// ---------------------------------------------------------------- the things
/** Six of them, each as wide as its place, seen from the same side, each on a ground of its own. A photograph with its background cut
 * away goes here as it is: `<Photo name="..." w={820} h={820} />`. */
export const PLACE: Box = {x: 550, y: 130, w: 820, h: 820};
export const ROUND = 0.5; // the corner of their outline as a part of the width: 0.5 is round, 0 is square
export const Thing: React.FC<{i: number; turned?: number}> = PlateThing; // PLACEHOLDER
export const COUNT = PLATES.length;
export const GROUNDS: React.ReactNode[] = [
  // PLACEHOLDER: a ground for each, from where the thing is used
  <Table key={0} ground="#E8553A" ink="#D8432B" kind={0} />,
  <Table key={1} ground="#9FC7D8" ink="#C9E2EA" kind={1} />,
  <Table key={2} ground="#5B1F33" ink="#7A2E45" kind={3} />,
  <Table key={3} ground="#EDB63B" ink="#D99A1E" kind={2} />,
  <Table key={4} ground="#1C3FAE" ink="#2D53C9" kind={0} />,
  <Table key={5} ground="#22463A" ink="#2F5B4C" kind={3} />,
];

// ---------------------------------------------------------------- what the film says
export const PILE: Omit<Row, 'at'>[] = [
  {text: 'No two', does: 'wide', ground: C.green, ink: C.rose, weight: [300, 760], stand: 'left'}, // PLACEHOLDER
  {text: 'come out', does: 'pull', ground: C.linen, ink: C.cobalt, weight: [240, 680], stand: 'right'}, // PLACEHOLDER
  {text: 'alike', does: 'tall', ground: C.ochre, ink: '#7B2E1E', weight: [170, 740], stand: 'left'}, // PLACEHOLDER
];
/** The letter that opens and becomes the thing: which line, which letter, and where it stands alone. */
export const TAKE = {row: 0, letter: 1, to: {x: 560, y: -262, w: 800, h: 1240} as Box};
export const MADE = ['One brush.', 'One breath.']; // PLACEHOLDER: said beside the screenful of things

// ---------------------------------------------------------------- the thing close up
/** The world the camera goes into, in its own units; the line it follows; and what arrives round it. */
export const World = TableWorld; // PLACEHOLDER
export const PATH: Point[] = STROKE; // PLACEHOLDER
export const WIDE: View = {s: 0.9, x: TABLE.w / 2, y: TABLE.h / 2};
export const CLOSE = 2.5;
export const VIEW: View = {s: 0.57, x: TABLE.w / 2, y: TABLE.h / 2};
export const Before: React.FC = () => <Seen view={WIDE}><World k={0} s={WIDE.s} whole={0} /></Seen>;
/** The outline of the thing in that world, as the camera first sees it. */
export const OUTLINE: Point[] = Array.from({length: 97}, (_, i): Point => {
  const a = (i / 96) * Math.PI * 2 - Math.PI / 2;
  return onScreen([TABLE.w / 2 + 500 * Math.cos(a), TABLE.h / 2 + 500 * Math.sin(a)], WIDE);
});

// ---------------------------------------------------------------- what hangs on the line
export const HANGING: Box = {x: 1060, y: 142, w: 700, h: 800};
export const Hanging = Towel; // PLACEHOLDER

// ---------------------------------------------------------------- the mark
/** The logo: its outside line in a square of 1 by 1, and what is drawn on it, in a square of 100 by 100. */
const spiral = Array.from({length: 150}, (_, i) => {
  const [r, a] = [6 + (i / 149) * 34, (i / 149) * Math.PI * 6.5 - Math.PI / 2];
  return `${i ? 'L' : 'M'}${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`;
}).join('');
export const MARK = {
  // PLACEHOLDER
  outline: Array.from({length: 73}, (_, i): Point => [0.5 + 0.5 * Math.cos((i / 72) * Math.PI * 2 - Math.PI / 2), 0.5 + 0.5 * Math.sin((i / 72) * Math.PI * 2 - Math.PI / 2)]),
  Inside: () => <path d={spiral} fill="none" stroke={C.linen} strokeWidth={5.4} strokeLinecap="round" />,
};
/** What the ground still has of the film when the name stands on it: the marks the plates left on the cloth. */
export const Trace: React.FC<{lit: boolean}> = ({lit}) => (
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    {[[150, 170, 330], [1720, 130, 300], [1790, 930, 380], [90, 960, 290], [960, -90, 260], [900, 1180, 270]].map(([x, y, r], i) => (
      <g key={i} fill="none" stroke={lit ? C.cloth : '#E6DECB'}>
        <circle cx={x} cy={y} r={r} strokeWidth={lit ? 12 : 9} />
        <circle cx={x} cy={y} r={r * 0.7} strokeWidth={4} />
      </g>
    ))}
  </svg>
);
export const STYLES = {name: say(230, {weight: 500, color: C.ink}), line: say(80, {weight: 400, color: C.ink}), address: say(54, {weight: 400, color: C.cobalt, tracking: -0.02})};
