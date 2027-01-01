import React from 'react';
import {assets} from '../../src/engine/assets';
import {abs, type Box} from '../../src/engine/flow';
import {filmFonts} from '../../src/engine/fonts';
import {useWidths} from '../../src/engine/measure';
import {TEMPER, type Temper} from '../../src/engine/hands';
import fonts from './fonts.json';

export const NAME = 'Sayso';
export const [W, H] = [1920, 1080];
/** The ground is the sky while nobody decides, and it takes the colour of the one who does. */
export const C = {ground: '#BCD9F8', ink: '#10151C', white: '#FFFFFF', black: '#000000'};
/** What is written on the sea, and on the sky over the dunes. */
export const DARK = '#04332F';
export const NIGHT = '#0C2A52';
const F = filmFonts('sayso', fonts);
export const {Photo, Mix} = assets('sayso');

export {abs};
/** What people say, and it is what the film is paced by. */
export const TRACK = -0.045;
export const say = (size: number, color: string = C.ink): React.CSSProperties => ({fontFamily: F.voice, fontSize: size, color, fontWeight: 600, letterSpacing: `${TRACK}em`, lineHeight: 1, whiteSpace: 'nowrap'});
/** What stands on a tag or a button. */
export const label = (size: number, color: string = C.ink): React.CSSProperties => ({fontFamily: F.voice, fontSize: size, color, fontWeight: 500, letterSpacing: '-0.02em', lineHeight: 1, whiteSpace: 'nowrap'});
export const seen = (v: boolean): React.CSSProperties => ({visibility: v ? 'visible' : 'hidden'});

/** The four who have a hand. */
export type Who = 'ines' | 'bo' | 'olu' | 'kit';
export const PEOPLE: Record<Who, {name: string; color: string; on: string; temper: Temper; note?: string}> = {
  ines: {name: 'Ines', color: '#F2452B', on: '#FFFFFF', temper: TEMPER.eager},
  bo: {name: 'Bo', color: '#2342E6', on: '#FFFFFF', temper: TEMPER.heavy, note: 'Still mine.'},
  olu: {name: 'Olu', color: '#0B7A4A', on: '#FFFFFF', temper: TEMPER.dreamy, note: 'That green!'},
  kit: {name: 'Kit', color: '#FFC61A', on: '#10151C', temper: TEMPER.shy, note: 'Or mine?'},
};
/** Three more who get a question. Their colours come out of the pictures: the roof on the sea, the red house, the water of the pool. */
export const OTHERS = {ada: {name: 'Ada', color: '#FF9DA3', on: C.ink}, tom: {name: 'Tom', color: '#6E1620', on: C.white}, mia: {name: 'Mia', color: '#14D6CC', on: C.ink}};

/** In the order of the hands that stand under them: nobody has to go through anybody. */
export const PICS = ['sea', 'dune', 'town', 'terrace', 'loungers', 'snow'] as const;
export type Pic = (typeof PICS)[number];
/** What stays in the middle when a picture is cut to a card. */
export const FOCUS: Record<Pic, [number, number]> = {sea: [0.505, 0.66], town: [0.47, 0.38], dune: [0.42, 0.6], terrace: [0.42, 0.55], loungers: [0.6, 0.6], snow: [0.35, 0.45]};
export const Card: React.FC<{b: Required<Box>; name: Pic; shadow?: string; focus?: [number, number]; zoom?: number; children?: React.ReactNode}> = ({b, name, shadow = 'none', focus = FOCUS[name], zoom, children}) => (
  <div style={{...abs(b.x, b.y, b.w, b.h), borderRadius: b.r, overflow: 'hidden', boxShadow: shadow}}><Photo name={name} w={b.w} h={b.h} fx={focus[0]} fy={focus[1]} zoom={zoom} />{children}</div>
);

/** What is said with a press. */
export const LINES = ['This one.', 'No. This one.', 'Ooh, this one.', 'Or this?', 'This one!', 'No.'] as const;
/** What the site says: at first, and when somebody has decided about its headline. */
export const SITE = {first: 'Go somewhere.', headline: 'Just go.', button: 'Book a trip', price: '€240'};
const SAID = ['Nobody', ' ', 'decides.', 'Ines', 'Bo', 'Kit', 'Olu', 'Ada', 'Tom', 'Mia', 'Says', 'Sayso', ...LINES];
const ON_TAGS = [...Object.values(PEOPLE).flatMap((p) => [p.name, ...(p.note ? [p.note, p.note.split(' ')[0]] : [])]), 'Choose'];
/** How wide words are at a size of 1, tracking included: `said` in the large letters, `tagged` in the small ones. Null until the font is there. */
export type Wide = {said: (t: string) => number; tagged: (t: string) => number};
export const useWide = (): Wide | null => {
  const m = useWidths([...SAID.map((text) => ({text, font: `600 100px ${F.voice}`})), ...ON_TAGS.map((text) => ({text, font: `500 100px ${F.voice}`}))]);
  return m && {said: (t) => m[SAID.indexOf(t)] / 100 + t.length * TRACK, tagged: (t) => m[SAID.length + ON_TAGS.indexOf(t)] / 100 - t.length * 0.02};
};
