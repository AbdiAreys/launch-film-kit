import React from 'react';
import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import {useWidths} from '../../src/engine/measure';
import {TEMPER, type Temper} from '../../src/engine/hands';
import fonts from './fonts.json';

export const NAME = 'Sayso';
export const [W, H] = [1920, 1080];
/** The ground is the sky while nobody decides, and it takes the colour of the one who does. */
export const C = {ground: '#BCD9F8', ink: '#10151C', white: '#FFFFFF'};
const F = filmFonts('sayso', fonts);
export const {Photo, Mix} = assets('sayso');

export const abs = (left: number, top: number, width?: number, height?: number): React.CSSProperties => ({position: 'absolute', left, top, width, height});
/** What people say, and it is what the film is paced by. */
export const TRACK = -0.028;
export const serif = (size: number, color: string = C.ink): React.CSSProperties => ({fontFamily: F.voice, fontSize: size, color, fontWeight: 500, letterSpacing: `${TRACK}em`, lineHeight: 1, whiteSpace: 'nowrap'});
/** What stands on a tag or a button. */
export const sans = (size: number, color: string = C.ink): React.CSSProperties => ({fontFamily: F.worker, fontSize: size, color, fontWeight: 500, letterSpacing: '-0.012em', lineHeight: 1, whiteSpace: 'nowrap'});

export type Who = 'ines' | 'bo' | 'olu' | 'kit';
export const PEOPLE: Record<Who, {name: string; color: string; on: string; temper: Temper; note?: string}> = {
  ines: {name: 'Ines', color: '#F2452B', on: '#FFFFFF', temper: TEMPER.eager},
  bo: {name: 'Bo', color: '#2342E6', on: '#FFFFFF', temper: TEMPER.heavy, note: 'Still mine.'},
  olu: {name: 'Olu', color: '#0B7A4A', on: '#FFFFFF', temper: TEMPER.dreamy, note: 'That light!'},
  kit: {name: 'Kit', color: '#FFC61A', on: '#10151C', temper: TEMPER.shy, note: 'Not mine.'},
};

export const PICS = ['sea', 'town', 'dune', 'terrace', 'loungers', 'snow'] as const;
export type Pic = (typeof PICS)[number];
/** What stays in the middle when a picture is cut to a card. */
export const FOCUS: Record<Pic, [number, number]> = {sea: [0.505, 0.66], town: [0.47, 0.6], dune: [0.42, 0.6], terrace: [0.42, 0.55], loungers: [0.6, 0.6], snow: [0.35, 0.45]};


/** What is said about each picture. */
export const LINES = ['This one.', 'No. This one.', 'Ooh, this one.', 'Or this?', 'No.', 'This!', 'This one!'];
const SANS = [...Object.values(PEOPLE).flatMap((p) => [p.name, ...(p.note ? [p.note, p.note.split(' ')[0]] : [])]), 'Choose'];
/** How wide words are at a size of 1, tracking included. Null until the fonts are there. */
export const useWide = (): ((t: string) => number) | null => {
  const SERIF = ['Nobody', ' ', 'decides.', 'Ines', 'Says', 'Sayso', ...LINES];
  const m = useWidths([...SERIF.map((text) => ({text, font: `500 100px ${F.voice}`})), ...SANS.map((text) => ({text, font: `500 100px ${F.worker}`}))]);
  return m && ((t) => { const i = SERIF.indexOf(t); return i >= 0 ? m[i] / 100 + t.length * TRACK : m[SERIF.length + SANS.indexOf(t)] / 100 - t.length * 0.012; });
};
