// Douse's timing: the one place where a frame number is written down. 120 beats a minute, a beat is 15 frames, eight bars are 16 seconds.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 8);
const {at, beat: b} = G;
const carry = (what: string) => ({how: 'carry' as const, what});

const shots = {
  // close on a line in a book, long enough to read it. The phone beside it buzzes, and the line bends
  read: {from: at(1), to: at(2), events: {buzz: [12, 2 * b], back: 2 * b + 8}},
  // the whole table: every buzz pulls it further down, the letters leave the page, and in the end the lid is pulled in as well
  pull: {from: at(2), to: at(5), events: {buzz: [b, 4 * b, 6 * b, 8 * b, 9 * b + 8], leave: 2 * b + 8, tip: 10 * b}, join: carry('the table, and the line that is bent')},
  // it is shut. The table is flat, the letters are back, and now they say something
  quiet: {from: at(5), to: at(6, 3), events: {shut: 0, back: 4, read: 34, thrum: 5 * b}, join: carry('the lid, which has just landed')},
  // an hour of reading, and the last page says what did it
  turn: {from: at(6, 3), to: at(9), events: {leaf: [0, b, 2 * b, 3 * b], name: 4 * b + 8}, join: carry('the page, which is being turned')},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};
/** every frame on which the phone buzzes for somebody to see, in film frames */
export const BUZZES = [T.read, T.pull].flatMap((s) => s.events.buzz.map((e) => s.from + e));
export const SHUT = T.quiet.from + T.quiet.events.shut;
/** a page takes this long to go over: longer than a beat, so two are always in the air */
export const LEAF = 24;
