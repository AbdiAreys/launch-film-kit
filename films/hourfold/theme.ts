import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import fonts from './fonts.json';

// Hourfold's look. The colour is the sky: one photograph for each hour, midnight to midnight, graded into one day.

export const NAME = 'Hourfold';
export const W = 1920;
export const H = 1080;

export const C = {
  night: '#0A0C22',
  ink: '#12142F',
  paper: '#F4F6FA',
  white: '#FFFFFF',
  quiet: '#5C608A',
};

const F = filmFonts('hourfold', fonts);

/** What the film says, and the product: the time everybody shares. */
export const SAY = F.voice;
export const SAY_TRACK = -0.02;

/** A city's own time is in its own letters, once, in the shot that says so. fonts.json has why each one is from there.
 * `size` makes the figures of all six as tall as each other. */
export const OWN: Record<string, {family: string; weight: number; size: number; tracking: number}> = {
  Vancouver: {family: F.vancouver, weight: 400, size: 1, tracking: -0.02},
  Toronto: {family: F.toronto, weight: 600, size: 1, tracking: -0.04},
  London: {family: F.london, weight: 600, size: 0.98, tracking: -0.03},
  Lagos: {family: F.lagos, weight: 400, size: 1.02, tracking: 0},
  Mumbai: {family: F.mumbai, weight: 700, size: 1.125, tracking: -0.03},
  Hanoi: {family: F.hanoi, weight: 700, size: 0.98, tracking: 0},
};

export const {photo, Mix} = assets('hourfold');
