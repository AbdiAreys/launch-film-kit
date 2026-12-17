import {loadFont as loadBody} from '@remotion/google-fonts/IBMPlexMono';
import {loadFont as loadDisplay} from '@remotion/google-fonts/Manrope';
import {assets} from '../../src/engine/assets';
import {registerFontLoad} from '../../src/engine/fontGate';

// __NAME__'s look. Colours and type live here and nowhere else; treatment.md says what each one is for. Replace all of it.

export const NAME = __NAME_JSON__;
export const W = 1920;
export const H = 1080;

export const C = {
  paper: '#F3F1EC',
  ink: '#15171A',
  accent: '#2A52FF',
  quiet: '#8B8F94',
};

const display = loadDisplay('normal', {weights: ['700'], subsets: ['latin']});
const mono = loadBody('normal', {weights: ['400'], subsets: ['latin']});
[display, mono].forEach((f) => registerFontLoad(f.waitUntilDone()));

/** Everything said out loud. */
export const SAY = display.fontFamily;
/** What a machine wrote: a timecode, a file name. */
export const MONO = mono.fontFamily;
export const SAY_TRACK = -0.03;
export const sayFont = (px: number) => `700 ${px}px ${SAY}`;

export const {Shot3D, side, photo, Photo, Mix} = assets('__ID__');
