import {assets} from '../../src/engine/assets';
import type {TypeStyle} from '../../src/engine/type';
import {LOOK} from './slate';

// What the film says, and the look somebody approved. Every shot takes its colours, letters, lines and corners from LOOK. When a value has
// to change, change it in slate/, and look at the whole film again.
export {LOOK};

export const NAME = __NAME_JSON__;
export const LINE = 'What it is, in a few words.'; // PLACEHOLDER
export const ADDRESS = 'yourproduct.com'; // PLACEHOLDER

export const say = (size: number = LOOK.size, o: Partial<TypeStyle> = {}): TypeStyle => ({family: LOOK.voice, size, weight: LOOK.weight, tracking: -0.01, color: LOOK.ink, ...o});
export const {Photo, Mix} = assets('__ID__');
