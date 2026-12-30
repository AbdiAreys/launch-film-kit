import React from 'react';
import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import fonts from './fonts.json';

// What __NAME__'s film is drawn with: its grounds, its letters, its pictures. Everything here is a placeholder.

export const NAME = __NAME_JSON__;
export const W = 1920;
export const H = 1080;

/** Three flat, loud grounds, taken from the thing or hard against it, one ink for the words, and the colours of the product's own screen. */
export const C = {first: '#F2A81D', second: '#F6E3C0', third: '#1B6F7A', ink: '#141414', night: '#000000', paper: '#FFFFFF', soft: '#8A8A8A'};

/** One face for everything the thing says (skill set-film-type): npm run fonts -- use __ID__ voice=<font>. `npm run fonts -- outlines` turns its letters into shapes. */
const F = filmFonts('__ID__', fonts);
export const FONT = F.voice;
export const type = (size: number, weight = 500, color: string = C.ink): React.CSSProperties => ({
  fontFamily: F.voice, fontWeight: weight, fontSize: size, color, letterSpacing: size > 60 ? '-0.03em' : '-0.01em', lineHeight: 1.1, whiteSpace: 'nowrap',
});

export const {photo, Photo, Mix} = assets('__ID__');
