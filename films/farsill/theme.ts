import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import type {TypeStyle} from '../../src/engine/type';
import fonts from './fonts.json';

export const NAME = 'Farsill';

/** Nothing here is a brand colour. The wall is Hammershøi's, and each place brings its own light into it. */
export const C = {
  black: '#030306',
  /** Moonlight on the painted sill: the colour of every word. */
  pale: '#F2E8DA',
  glass: 'rgba(8,9,18,.74)',
  sea: '#06123A',
};

const F = filmFonts('farsill', fonts);
export const say = (size: number, color = C.pale): TypeStyle => ({family: F.voice, weight: 500, size, tracking: -0.022, color});

export const {Photo, Clip, Mix} = assets('farsill');
