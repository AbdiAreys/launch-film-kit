import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import fonts from './fonts.json';

// __NAME__'s look. Colours and type live here and nowhere else. Replace all of it.

export const NAME = __NAME_JSON__;
export const W = 1920;
export const H = 1080;

/** Three colours, and all of them were read off the pictures (npm run photos -- inks __ID__). There is no fourth: what else is colourful in a frame is in a picture. */
export const C = {
  cloud: '#F5E8D3', // the light edge of the clouds: the control, and the name
  net: '#1D1921', // the net of the balloon: what is written on the control
  dusk: '#E58E5A', // the light under the clouds: what acts, and nothing else
};

// These two are placeholders. Choose __NAME__'s own with the skill set-film-type: npm run fonts -- use __ID__ voice=<font>.
// A font of any other name in fonts.json is here as F.<name>.
const F = filmFonts('__ID__', fonts);

/** Everything said out loud. */
export const SAY = F.voice;
/** What a machine wrote: a file name, a command, an amount. */
export const MONO = F.detail;
export const SAY_TRACK = -0.02;

export const {Shot3D, side, photo, Photo, Mix} = assets('__ID__');
