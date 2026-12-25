// What the film says and the colours somebody approved (direction A). The case itself is in slate/crew.ts.
import {assets} from '../../src/engine/assets';
import type {TypeStyle} from '../../src/engine/type';
import {LOOK} from './slate';

export {LOOK};
export const INK = LOOK.inks as Record<string, string>;
export const {Mix} = assets('halyard');

export const NAME = 'halyard';
export const LINE = 'Find your crew.';
export const PRICE = 'Free for crew. £6 a month for a boat.';
export const ADDRESS = 'halyard.example';
export const WORDS = {thursday: 'Thursday.', short: 'Two short.', yes: 'Yes', full: 'Full boat.'};

/** The water on Thursday evening and on Saturday morning: under the marks, then from a mark that lies along the light to one across it. */
export const EVENING = {ground: '#04121A', inks: ['#0A2635', '#1C5A70', '#D8EEEC']};
export const MORNING = {ground: '#0F3743', inks: ['#1C4E59', '#4A8C8E', '#FFF0CF']};
/** The marks that say yes. */
export const YES = ['#5A2414', '#C9521F', '#FF9355'];

export const say = (size: number): TypeStyle => ({family: LOOK.voice, size, weight: 600, tracking: -0.02});
