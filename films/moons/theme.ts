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
/** The three changes that are asked for: how it moves, how it sounds, how it looks. */
export const MOVE = 'Make it move more';
export const LOVE = 'Put a love song on it';
export const PINK = 'Lowkey try it in pink';
export const PICK = 'Nah the red one';
export const W = 1920;
export const H = 1080;
/** The middle of the frame, where the one round thing of the film stands from the first frame to the last. */
export const X = W / 2;
export const Y = H / 2;

export const C = {
  black: '#000000', // between the pictures, and never a grey that is nearly black
  cherry: '#DB1434', // the thing the film is for: the moon in every picture, and the button that plays it
  wine: '#8E0F36', // the hand on the control
  rose: '#D6457A', // the cut in pink, where its name is written
  cream: '#FBEDE0', // the control, warm paper
  ink: '#1D1013',
  quiet: '#95796F',
  white: '#FFFFFF',
};
/** The light the button gives when it is pressed, top and bottom: it floods the frame. */
export const FLOOD = ['#B5173F', '#2B0310'] as const;
/** The two inks the moon is printed in, dark and light: the red cut, and the pink one. */
export const RED = ['#5E0016', '#F2304F'] as const;
export const BLUSH = ['#A8325F', '#FFD0DA'] as const;

const F = filmFonts('moons', fonts);
/** What the film and the control say. */
export const SAY = F.voice;

export const {photo, Photo, Mix} = assets('moons');
