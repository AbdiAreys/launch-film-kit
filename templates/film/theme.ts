import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import fonts from './fonts.json';

// __NAME__'s look. Colours and type live here and nowhere else. Replace all of it.

export const NAME = __NAME_JSON__;
export const W = 1920;
export const H = 1080;

/** Read off the picture of the flash (npm run photos -- inks __ID__), so the film and the picture are one world. The one that acts is on what is pressed, and then on everything it did. */
export const C = {
  night: '#000000',
  sea: '#1B6F7A', // the blue cloth in the painting: where somebody asks
  cloud: '#F6E3C0', // its clouds: what waits
  sun: '#F2A81D', // the light behind her: what acts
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
