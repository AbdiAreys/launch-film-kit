import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import fonts from './fonts.json';

// __NAME__'s look. Colours and type live here and nowhere else. Replace all of it.

export const NAME = __NAME_JSON__;
export const W = 1920;
export const H = 1080;

export const C = {
  paper: '#ECEDEE',
  ink: '#0D0E10',
  accent: '#FF5A1F',
  quiet: '#8B8F94',
};

/** A ground and the ink that goes on it, one pair for each place in the film. Placeholders for a tech film: dark, light and one
 * signal colour (docs/tech.md). A film with `**Look:** colour` has a strong ground for each thing instead. Take yours from your things and your brand. */
export const PAIRS: readonly (readonly [string, string])[] = [['#0D0E10', '#ECEDEE'], ['#ECEDEE', '#0D0E10'], ['#FF5A1F', '#0D0E10'], ['#17191D', '#ECEDEE'], ['#DADCDE', '#17191D'], ['#0D0E10', '#FF5A1F']];

// These two are placeholders. Choose __NAME__'s own with the skill set-film-type: npm run fonts -- use __ID__ voice=<font>.
// A font of any other name in fonts.json is here as F.<name>.
const F = filmFonts('__ID__', fonts);

/** Everything said out loud. */
export const SAY = F.voice;
/** What a machine wrote: a timecode, a file name. */
export const MONO = F.detail;
export const SAY_TRACK = -0.02;

export const {Shot3D, side, photo, Photo, Mix} = assets('__ID__');
