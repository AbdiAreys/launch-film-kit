import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import type {Brushed} from '../../src/engine/Nap';
import {clothOf} from '../../src/engine/lean';
import type {TypeStyle} from '../../src/engine/type';
import fonts from './fonts.json';

// Teasel is made up. It goes through a firm's payments and finds the one that does not agree with the bank. A teasel is the thistle that cloth
// makers combed cloth with, and accounts were once counted out on green cloth: the ground, the move and the name are one thing.

export const NAME = 'teasel';
const F = filmFonts('teasel', fonts);
export const {Mix} = assets('teasel');

export const C = {
  under: '#06231D', // between the marks
  floor: '#25705A', // the same, in the morning
  dark: '#0B3B30',
  cloth: '#1C6B54',
  bright: '#B4F2CF',
  out: '#FF6A45', // only ever the payment that is out
  bone: '#F4EFE2',
};

/** One mark is one payment, so the film may say how many there are. */
export const CLOTH = clothOf(384, 165, 1920, 1080);
const COUNT = CLOTH.n.toLocaleString('en-US');

export const say = (size: number, more: Partial<TypeStyle> = {}): TypeStyle => ({family: F.voice, size, weight: 500, tracking: -0.03, color: C.under, ...more});

/** Where the one that is out stands: after the sentence that says so, and far enough from it that the close view holds nothing but cloth. */
export const ODD = {x: 1640, y: 540};
export const SAID: Brushed[] = [
  {text: COUNT, style: say(330), x: 190, y: 520},
  {text: 'payments', style: say(330), x: 190, y: 830},
];
export const ONE_OUT: Brushed[] = [{text: 'One is out', style: say(300), x: 1466, y: 640, align: 'right'}];
export const SIGNED: Brushed[] = [
  {text: NAME, style: say(440, {tracking: -0.04}), x: 190, y: 640},
  {text: 'Your books, by morning', style: say(124, {weight: 600, tracking: -0.01}), x: 204, y: 850},
];

/** The payment that is out. Two figures typed the wrong way round: the difference divides by nine, which is how a bookkeeper knows. */
export const SLIP = {
  who: 'Harlow Paper Co.',
  when: 'Invoice 2291, 14 March',
  bank: ['Bank', '1,204.00'],
  books: ['Your books', '1,240.00'],
  wrong: '36.00 out. Two figures swapped.',
  right: 'Both say 1,204.00.',
  action: 'Swap them',
  after: 'Undo',
} as const;
