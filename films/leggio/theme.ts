import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import type {TypeStyle} from '../../src/engine/type';
import fonts from './fonts.json';

export const NAME = 'Leggio';
export const [W, H] = [1920, 1080];

/** Paper, ink, a red pencil and a stage floor. Red is the cut and nothing else: when the last part has it, there is none left on a page. */
export const C = {
  paper: '#FFFFFF',
  /** a part that has not had the change yet, and what the parts lie on */
  waiting: '#EDEFEB',
  table: '#D3D8D4',
  crease: '#B9C0BC',
  ink: '#141B2D',
  quiet: '#5B6275',
  red: '#E2231A',
  maple: ['#EDB25E', '#E9AB53', '#F1BA6B', '#E6A54B'],
  seam: '#C98835',
  board: '#A9672A',
  shade: '#7A4206',
  black: '#20242E',
  seat: '#343A48',
  copper: '#B4622C',
  skin: '#F6EEDD',
};

const F = filmFonts('leggio', fonts);
export const SAY = F.voice;
export const HAND = F.hand;
export const TRACK = -0.025;
/** One voice for the film and for the product: a plain sans, medium, never bold. */
export const say = (size: number, o: Partial<TypeStyle> = {}): TypeStyle => ({family: SAY, size, weight: 530, tracking: TRACK, color: C.ink, ...o});

export const {Mix} = assets('leggio');
