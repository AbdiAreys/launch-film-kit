import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadSora} from '@remotion/google-fonts/Sora';
import {assets} from '../../src/engine/assets';
import {registerFontLoad} from '../../src/engine/fontGate';

// Hush's look: night ground, slate panels, bone type, quiet grey, and one amber lamp colour used only for Hush itself.

export const NAME = 'Hush';
export const W = 1920;
export const H = 1080;

export const C = {
  night: '#0D1017',
  panel: '#1C212B',
  edge: '#2A303C',
  bone: '#ECE6DA',
  quiet: '#6B7180',
  amber: '#F2A93B',
  screen: '#151922',
  black: '#000000',
};

const sora = loadSora('normal', {weights: ['600'], subsets: ['latin']});
const inter = loadInter('normal', {weights: ['400', '600'], subsets: ['latin']});
[sora, inter].forEach((f) => registerFontLoad(f.waitUntilDone()));

/** Display: everything the product says. */
export const SAY = sora.fontFamily;
/** Interface: everything the product does. */
export const UI = inter.fontFamily;
export const SAY_TRACK = -0.03;
export const sayFont = (px: number) => `600 ${px}px ${SAY}`;
export const uiFont = (px: number, weight = 400) => `${weight} ${px}px ${UI}`;

export const {Shot3D, side, photo, Photo, Mix} = assets('hush');
