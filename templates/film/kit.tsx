import React from 'react';
import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import fonts from './fonts.json';

// What __NAME__'s film is drawn with: its colours, its letters, its mark, the parts of its screen. Everything here is a placeholder.

export const NAME = __NAME_JSON__;
export const W = 1920;
export const H = 1080;

/** One quiet ground, one ink and two paler steps of it, one hairline, and one accent that means one thing. All of them come from the product. */
export const C = {ground: '#FFFFFF', ink: '#111111', soft: '#6E6E6E', line: '#E4E4E4', accent: '#111111'};

/** One family for the film and the product (skill set-film-type): npm run fonts -- use __ID__ voice=<font>. */
const F = filmFonts('__ID__', fonts);
export const type = (size: number, weight = 500, color: string = C.ink): React.CSSProperties => ({
  fontFamily: F.voice, fontWeight: weight, fontSize: size, color, letterSpacing: size > 60 ? '-0.03em' : '-0.01em', lineHeight: 1.1, whiteSpace: 'nowrap',
});

export const {photo, Photo, Mix} = assets('__ID__');
