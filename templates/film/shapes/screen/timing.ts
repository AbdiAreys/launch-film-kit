// __NAME__'s timing: the one place where a frame number is written down. The shots animate from it, the mix places every sound on it
// (npm run sound), and the checks read it (npm run check). A beat is a whole number of frames at 30 fps, and every cut sits on one.
//
// One thing becomes the next all the way: the key is pressed and the map runs out of it; the camera follows the line through the map and
// pulls back to the whole screen; the line pulls tight and is plucked; the next thing hangs on it, and is another thing on every beat;
// words push it out; the film's own shots push the words; the last thing goes into the mark.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(__BPM__, __BARS__);
const {at, beat: b} = G;
const carry = (what: string) => ({how: 'carry' as const, what});
/** `n` moments on the beat, from beat `a` of a shot to beat `z`. */
const spread = (n: number, a: number, z: number) => Array.from({length: n}, (_, i) => b * Math.round(a + ((z - a) * i) / Math.max(1, n - 1)));

/** The beat of the dive on which the camera pulls back: late enough to have been everywhere, with the beats left that it takes to read the screen. */
const BACK = Math.max(6, __N_DIVE__ * 4 - 6);
const GO = __N_PRESS__ * 4 - 5;

const shots = {
  press: {from: at(__PRESS__), to: at(__DIVE__), events: {down: 4, go: GO * b, stop: [0, 1, 2, 3].map((i) => (GO + 1 + i) * b)}},
  dive: {from: at(__DIVE__), to: at(__TAUT__), events: {into: 0, pass: spread(4, 2, BACK - 1), back: BACK * b, better: (BACK + 3) * b}, join: carry('the map the key uncovered, and the first stop, which the key has shrunk into')},
  taut: {from: at(__TAUT__), to: at(__SWAP__), events: {tight: 0, pluck: b, hang: (__N_TAUT__ > 1 ? 3 : 2) * b, knock: Array.from({length: __N_TAUT__ - 1}, (_, i) => (6 + 4 * i) * b)}, join: carry('the route on the map is the line that pulls tight')},
  swap: {from: at(__SWAP__), to: at(__PILE__), events: {next: spread(5, 1, __N_SWAP__ * 4 - 2)}, join: carry('the sheet that hangs on the line')},
  pile: {from: at(__PILE__), to: at(__WALL__), events: {line: [0, __N_PILE__ * b, __N_PILE__ * 2 * b]}, join: carry('the ground, and the last sheet, which the first word pushes out')},
  wall: {from: at(__WALL__), to: at(__CLOSE__), events: {open: 0, swell: __N_WALL__ > 1 ? spread(4, 2, __N_WALL__ * 4 - 2) : [2 * b], close: (__N_WALL__ * 4 - 1) * b}, join: carry('the words are one picture of the wall, and the others push it into its place')},
  close: {from: at(__CLOSE__), to: at(__END__), events: {turn: 0, name: 2 * b, line: 3 * b, address: 4 * b, again: 5 * b}, join: carry('the last sheet on its ground, which goes into the mark')},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};
