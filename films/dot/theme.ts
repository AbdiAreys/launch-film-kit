import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import fonts from './fonts.json';

export const W = 1920;
export const H = 1080;

/** One colour belongs to the dot and to nothing else in the film. Each place has a ground of its own. */
export const C = {
  dot: '#FF4B12',
  paper: '#F5F3EE',
  ink: '#121212',
  cobalt: '#1F3BFF',
  black: '#000000',
  pink: '#FFC3D6',
  wine: '#3B0A20',
  white: '#FFFFFF',
  green: '#00A05A',
  yellow: '#FFD23F',
};
const F = filmFonts('dot', fonts);
/** What the film says. */
export const SAY = F.voice;
/** The small words inside a product's own screen, and the machine's. */
export const UI = F.ui;
export const MONO = F.mono;
/** Everything the maker of a product would have set: the arm's in a machine face, the railway's in the geometric one of a station, the
 * approvals in the face of a letter. */
export const ELBOW = F.elbow;
export const RAIL = F.rail;
export const NOD = F.nod;

export const {Mix, Photo, Shot3D, side} = assets('dot');
