// The film's one typeface as shapes (src/engine/letters.ts), so that a tongue can pull a word and one word can turn into the next.
import {type Outlines, word as wordOf, wordWidth} from '../../src/engine/letters';
import outlines from './outlines.json';

const FONT = outlines as unknown as Outlines;
export const word = (text: string, em: number, x: number, y: number, track = 0) => wordOf(FONT, text, em, x, y, track);
export const width = (text: string, em: number, track = 0) => wordWidth(FONT, text, em, track);
export {type P, pathOf as path} from '../../src/engine/letters';
