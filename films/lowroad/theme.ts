import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import {rgb} from '../../src/engine/land.ts';
import fonts from './fonts.json';

export const F = filmFonts('lowroad', fonts);
/** Twelve layers, quiet to loud. The low ones are a park, the high ones a horn in your ear, and above that there is nothing left but white. */
export const LAYERS = ['#0C2E2C', '#14433D', '#2A6152', '#5E8F74', '#A9C3A0', '#F2E8CB', '#F2B7A0', '#EC7F5C', '#DC4A32', '#B02A2C', '#7C1A2A', '#FAF4E6'];
export const INKS = LAYERS.map(rgb);
/** the top layer: what an interface stands on */
export const TOP = LAYERS.length - 1;
export const C = {ink: '#0E2523', soft: '#66736A', bone: LAYERS[TOP], low: LAYERS[0], loud: LAYERS[8]};
export const {Mix} = assets('lowroad');
