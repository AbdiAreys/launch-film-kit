import React from 'react';
import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import fonts from './fonts.json';

export const NAME = 'Fivefold';
export const W = 1920;
export const H = 1080;

/** Colour is state: coral is lost, shell is whole, and the sea comes once, at the end. `-s` is the shadow on it. One ink, the darkest blue of the star. */
export const C = {
  lost: '#FF5A43', lostS: '#C93522', whole: '#F6DEC8', wholeS: '#D6B497', sea: '#21C7B0', seaS: '#0E8F80',
  ink: '#111D38', paper: '#FFFCF7', pale: '#7C8296', line: '#E7DFD5', blue: '#2C4C86', on: '#FFF7EC', mark: '#CFDDF5',
};

const F = filmFonts('fivefold', fonts);
export const FONT = F.voice;
export const type = (size: number, weight = 500, color: string = C.ink): React.CSSProperties => ({
  fontFamily: F.voice, fontWeight: weight, fontSize: size, color, letterSpacing: size > 60 ? '-0.035em' : '-0.01em', lineHeight: 1.1, whiteSpace: 'nowrap',
});

export const {Mix} = assets('fivefold');
/** Every picture of the star. */
export const skin = (kind: 'blue' | 'white', part: string) => `fivefold/photos/${kind}-${part}.webp`;
export const PICTURES = (['blue', 'white'] as const).flatMap((k) => ['a', 'b', 'c', 'd', 'e', 'disc', 'over'].map((p) => skin(k, p)));
