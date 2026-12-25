import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import fonts from './fonts.json';

export const F = filmFonts('douse', fonts);
export const {Mix} = assets('douse');

export type Rgb = readonly [number, number, number];
/** Four things on a table, four colours: blue cloth, cream paper, black glass, and the red is only ever the lid. */
export const C = {
  cloth: [31, 62, 156] as Rgb,
  line: [246, 233, 204] as Rgb,
  page: [247, 239, 222] as Rgb,
  ink: '#221D1A',
  lid: [222, 52, 32] as Rgb,
  wood: [226, 190, 140] as Rgb,
  china: [244, 241, 234] as Rgb,
  tea: [150, 66, 16] as Rgb,
  glass: [20, 21, 25] as Rgb,
  /** the phone's light: the only cold thing here */
  cold: [150, 196, 255] as Rgb,
};
