import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import type {TypeStyle} from '../../src/engine/type';
import fonts from './fonts.json';

// Setdown is made up: a mat for a repairer's bench. Its whole top is a sheet of electronic paper. It draws round each part you set down, keeps
// the order, says what goes back next, and turns dark round anything you forgot.

export const NAME = 'Setdown';
const F = filmFonts('setdown', fonts);
export const {Mix} = assets('setdown');

export type Theme = {paper: string; ink: string};
export const PALE: Theme = {paper: '#DDD9CE', ink: '#191C21'};
export const DARK: Theme = {paper: '#14171C', ink: '#EFEADC'};

export const C = {
  bench: '#13213F', // the only large colour, and the blue of the screws
  rim: '#A9A69B',
  ruby: '#C4123B', // a watch turns on rubies: the one strong colour, and it is always a jewel
  brass: ['#FBE9B4', '#CC9F48', '#7A5520'],
  steel: ['#F7F9FA', '#AAB4BE', '#4E5863'],
  nickel: ['#FBFAF6', '#C9CACA', '#7F858B'],
  plate: ['#A2A8AD', '#7B8288', '#4C5359'],
  blue: ['#7FA4F0', '#2A4DA8', '#101F52'],
  edge: '#23272D',
} as const;

/** The mat, 240 x 150 mm. */
export const MAT = {w: 2400, h: 1500, round: 44, rim: 16};
/** The left edge that the watch and every line of print share. */
export const LEFT = -952;

export const say = (size: number, more: Partial<TypeStyle> = {}): TypeStyle => ({family: F.voice, size, weight: 500, tracking: -0.02, ...more});

export const JOB = {who: 'Ines Okafor', what: 'Her grandfather’s pocket watch', when: 'Saturday'} as const;
export const SAY = {
  stopped: ['It stopped', 'on Tuesday.'],
  kept: 'Every part keeps its place.',
  next: ['Then it says', 'what goes back next.'],
  looks: 'It looks finished.',
  left: 'One left.',
  out: 'out',
  line: 'Nothing left over.',
  what: 'A mat for the repair bench',
} as const;
