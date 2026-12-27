import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import fonts from './fonts.json';

// The look of this film about the kit. Colours and type live here and nowhere else.

export const NAME = 'Launch Film Kit';
export const TAG = 'its free, go make one';
// The words are typed the way the kit's owner types to an agent: short, no full stops, no apostrophes. They are meant to look like that.
/** What the film is made for: the disc, from the first frame to the last. */
export const THING = 'my app';
export const ASK = 'Need a launch film';
/** What comes back, either side of the play button. */
export const BACK = ['Heres cut 1', 'thoughts?'] as const;
export const CHANGE = 'Lowkey try it in blue';
export const PICK = 'Nah the first one';
export const W = 1920;
export const H = 1080;
/** The middle of the frame, where the one round thing of the film stands from the first frame to the last. */
export const X = W / 2;
export const Y = H / 2;

export const C = {
  black: '#000000', // between the pictures, and never a grey that is nearly black
  orange: '#FF5A0A', // the thing the film is for: the moon in every picture, and the button that plays it
  blue: '#0B3BD6', // the hand on the control, and the second cut
  cream: '#F6EEDB', // the control, the same paper as the wheel's
  ink: '#14161C',
  quiet: '#8A8474',
  white: '#FFFFFF',
};
/** The two inks the moon is printed in, dark and light: the first cut, and the second. */
export const WARM = ['#9C2600', '#FF781F'] as const;
export const COLD = ['#031152', '#1D54FF'] as const;

const F = filmFonts('moons', fonts);
/** What the film and the control say. */
export const SAY = F.voice;

export const {photo, Photo, Mix} = assets('moons');
