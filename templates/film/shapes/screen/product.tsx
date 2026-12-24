import React from 'react';
import {filmFonts} from '../../src/engine/fonts';
import {assets} from '../../src/engine/assets';
import type {StretchFont} from '../../src/engine/stretch';
import type {TypeStyle} from '../../src/engine/type';
import {type Box, onScreen, type Point, type Row, Seen, type View} from '../../src/engine/acts';
import fonts from './fonts.json';
import letters from './letters.json';
import {CityMap, Clock, LONG, MAP, Panel, PlanKey, Sheet, SHEET_COUNT, SHORT, STOPS} from './placeholder';

// Everything in this film that belongs to __NAME__, and nothing that does not. Film.tsx puts it in order, timing.ts says when. What is
// marked PLACEHOLDER is made up: replace it and delete the mark. npm run check fails while one is left.

export const NAME = __NAME_JSON__;
export const LINE = 'The short way round.'; // PLACEHOLDER: what it is, in a few words
export const ADDRESS = 'yourproduct.com'; // PLACEHOLDER: where to get it

// PLACEHOLDER: the colours. Take them from the product's own site: npm run capture -- look <address>
export const C = {asphalt: '#15171A', paint: '#F1EFE6', signal: '#FFC21A', park: '#16352B', river: '#0F3350'};

// The fonts are in fonts.json: npm run fonts -- use __ID__ voice=<font> ui=<font>. The large letters that stretch are in letters.json:
// npm run fonts -- stretch __ID__ "<everything the piles say>".
const F = filmFonts('__ID__', fonts);
export const SAY = F.voice;
export const UI = F.ui;
export const LETTERS = letters as StretchFont;
export const say = (size: number, o: Partial<TypeStyle> = {}): TypeStyle => ({family: SAY, size, weight: 300, tracking: -0.015, color: C.paint, ...o});
export const {Photo, Mix} = assets('__ID__');

// ---------------------------------------------------------------- what the film says
export const ASK = ['Five stops.', 'One key.']; // PLACEHOLDER: the situation, and what you do about it
export const PLACES = ['Every town has', 'a short way.']; // PLACEHOLDER: said once, while the things change beside it
/** Lines that push each other, with what each of them does. */
export const PILE: Omit<Row, 'at'>[] = [
  {text: 'Any town', does: 'pull', ground: C.signal, ink: C.asphalt, weight: [220, 700], stand: 'left'}, // PLACEHOLDER
  {text: 'any day', does: 'tall', ground: C.asphalt, ink: C.paint, weight: [170, 560], stand: 'right'}, // PLACEHOLDER
  {text: 'any order.', does: 'wave', ground: C.paint, ink: C.asphalt, weight: [170, 620], stand: 'left'}, // PLACEHOLDER
];

// ---------------------------------------------------------------- the control
/** The product's one real control, drawn as wide as this box. Rebuild it from the product, corner for corner. */
export const CONTROL: Box = {x: 140, y: 160, w: 760, h: 760};
export const CORNER = 0.058;
export const Control = PlanKey; // PLACEHOLDER: `down` goes 0 to 1 as it is pressed

// ---------------------------------------------------------------- the screen
/** The part of the screen the camera goes into, drawn in its own units; the line it follows; and the rest of the screen, which arrives round it. */
export const World = CityMap; // PLACEHOLDER
export const PATH: Point[] = LONG; // PLACEHOLDER
export const PATH_AFTER: Point[] = SHORT; // PLACEHOLDER
/** How far along the line each thing happens. */
export const PASSES = STOPS.map((s) => s.k); // PLACEHOLDER
export const Rest = Panel; // PLACEHOLDER
export const Head = Clock; // PLACEHOLDER
export const WIDE: View = {s: 0.68, x: MAP.w / 2, y: MAP.h / 2};
export const CLOSE = 2.3;
export const HOME: Box = {x: 640, y: 0, w: 1280, h: 860};
export const VIEW: View = {s: 0.475, x: 1580, y: 948};
/** The screen as the camera first sees it, before anything has happened on it. */
export const Before: React.FC<{shown?: number}> = ({shown}) => <Seen view={WIDE}><World k={0} s={WIDE.s} whole={0} shown={shown} /></Seen>;
export const START = onScreen(PATH[0], WIDE);

// ---------------------------------------------------------------- the things
/** What people bring to it or make with it: six, each as wide as its place, each on a ground of its own. */
export const PLACE: Box = {x: 190, y: 164, w: 760, h: 760};
export const THINGS = Array.from({length: SHEET_COUNT}, (_, i) => <Sheet key={i} i={i} />); // PLACEHOLDER
/** Dark, light, and the signal once, at the end: the darks are the screen's own. */
export const GROUNDS = [C.asphalt, C.river, C.park, C.paint, C.asphalt, C.signal];
export const INKS = [C.paint, C.paint, C.paint, C.asphalt, C.paint, C.asphalt];

// ---------------------------------------------------------------- the mark
/** The logo: its outside line in a square of 1 by 1, and what is drawn on it, in a square of 100 by 100. */
export const MARK = {
  // PLACEHOLDER
  outline: [[0.5, 0], [0.53, 0.012], [0.988, 0.47], [1, 0.5], [0.988, 0.53], [0.53, 0.988], [0.5, 1], [0.47, 0.988], [0.012, 0.53], [0, 0.5], [0.012, 0.47], [0.47, 0.012]] as Point[],
  Inside: () => (
    <>
      <path d="M31 62V46H52V60H68V40" fill="none" stroke={C.asphalt} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={31} cy={63} r={5.5} fill={C.signal} stroke={C.asphalt} strokeWidth={4.5} />
      <circle cx={68} cy={38} r={7.5} fill={C.asphalt} />
    </>
  ),
};
/** What the ground still has of the film when the name stands on it. */
export const Trace: React.FC<{lit: boolean}> = ({lit}) => (
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(${960 - WIDE.x * WIDE.s} ${540 - WIDE.y * WIDE.s}) scale(${WIDE.s})`}>
      <path d={`M${SHORT.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}`} fill="none" stroke={lit ? C.signal : '#24282C'} strokeWidth={lit ? 16 : 13} strokeLinejoin="round" strokeLinecap="round" />
      {STOPS.map((s) => LONG[Math.round(s.k * (LONG.length - 1))]).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={25} fill={C.asphalt} stroke={lit ? C.signal : '#24282C'} strokeWidth={12} />)}
    </g>
  </svg>
);
export const STYLES = {name: say(250, {weight: 400}), line: say(84, {weight: 300}), address: say(62, {weight: 400, color: C.signal, tracking: 0})};
