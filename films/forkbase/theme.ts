import {loadFont as loadDisplay} from '@remotion/google-fonts/SpaceGrotesk';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';
import {assets} from '../../src/engine/assets';
import {registerFontLoad} from '../../src/engine/fontGate';

// Forkbase's look. Colours and type live here and nowhere else; treatment.md says what each one is for.

export const NAME = 'Forkbase';
export const W = 1920;
export const H = 1080;

export const C = {
  paper: '#F2F1EC',
  ink: '#111214',
  mute: '#8A8C90',
  rule: '#D9D8D2',
  orange: '#FF4F00',
};

const display = loadDisplay('normal', {weights: ['700'], subsets: ['latin']});
const mono = loadMono('normal', {weights: ['400', '700'], subsets: ['latin']});
[display, mono].forEach((f) => registerFontLoad(f.waitUntilDone()));

/** Everything said out loud: 700, tight. */
export const SAY = display.fontFamily;
/** Every terminal and label. */
export const MONO = mono.fontFamily;

export const SAY_TRACK = -0.04;
export const monoFont = (px: number, weight: 400 | 700 = 400) => `${weight} ${px}px ${MONO}`;

export const {Shot3D, side, photo, Photo, Mix} = assets('forkbase');
