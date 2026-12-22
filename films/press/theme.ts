import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import fonts from './fonts.json';

export const NAME = 'launch film kit';
export const W = 1920;
export const H = 1080;

export const C = {
  night: '#000000',
  rind: '#0B4A25',
  cream: '#FFF3DF',
  ink: '#15130F',
  paper: '#F5EFE4',
  rope: '#FF5A1F',
  bronze: '#A8722F',
};

const F = filmFonts('press', fonts);
/** Everything a person says in the film. */
export const SAY = F.voice;
/** The climbing app's name, and its small print. */
export const TALL = F.name;
export const APP = F.detail;
export const SLAB = F.slab;
/** What the director scribbles on the storyboard. */
export const HAND = F.hand;
/** The last card: the name, and the one line you type. */
export const PLAIN = F.plain;
export const TYPE = F.type;

export const {Mix, Shot3D, Photo, side} = assets('press');
