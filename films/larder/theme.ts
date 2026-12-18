import {loadFont as loadDisplay} from '@remotion/google-fonts/Fraunces';
import {loadFont as loadBody} from '@remotion/google-fonts/DMSans';
import {assets} from '../../src/engine/assets';
import {registerFontLoad} from '../../src/engine/fontGate';

// Larder's look. Colours and type live here and nowhere else; treatment.md says what each one is for.

export const NAME = 'Larder';
export const W = 1920;
export const H = 1080;

export const C = {
  oat: '#EFE7DA',
  white: '#FFFFFF',
  ink: '#1E1B16',
  tomato: '#D8432B',
  green: '#1F4D36',
  edge: '#E2D8C6',
  mute: '#8B8172',
};

const display = loadDisplay('normal', {weights: ['700'], subsets: ['latin']});
const body = loadBody('normal', {weights: ['500', '700'], subsets: ['latin']});
[display, body].forEach((f) => registerFontLoad(f.waitUntilDone()));

/** Everything said out loud: Fraunces 700, tight. The recipe title too. */
export const SERIF = display.fontFamily;
/** The product's own interface: DM Sans 500 and 700. */
export const UI = body.fontFamily;

export const SERIF_TRACK = -0.02;
export const serifFont = (px: number) => `700 ${px}px ${SERIF}`;
export const uiFont = (px: number, weight: 500 | 700 = 500) => `${weight} ${px}px ${UI}`;

export const {Shot3D, side, photo, Photo, Mix} = assets('larder');
