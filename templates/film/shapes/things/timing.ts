// __NAME__'s timing: the one place where a frame number is written down. The shots animate from it, the mix places every sound on it
// (npm run sound), and the checks read it (npm run check). A beat is a whole number of frames at 30 fps, and every cut sits on one.
//
// One thing becomes the next all the way: things fall into one place, another on every beat; words push the last one out; a letter of
// them opens and is the thing itself; the camera goes into it, follows the hand that makes it, and pulls back to all of them; the
// line it was made with pulls tight, and the next thing hangs on it; the film's own shots; the last thing goes into the mark.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(__BPM__, __BARS__);
const {at, beat: b} = G;
const carry = (what: string) => ({how: 'carry' as const, what});
/** `n` moments on the beat, from beat `a` of a shot to beat `z`. */
const spread = (n: number, a: number, z: number) => Array.from({length: n}, (_, i) => b * Math.round(a + ((z - a) * i) / Math.max(1, n - 1)));

const shots = {
  swap: {from: at(__SWAP__), to: at(__PILE__), events: {land: 4, next: spread(5, 1, __N_SWAP__ * 4 - 2)}},
  pile: {from: at(__PILE__), to: at(__OPENS__), events: {line: spread(3, 0, __N_PILE__ * 4 - 5), take: (__N_PILE__ * 4 - 2) * b}, join: carry('the last thing on its ground, which the first word pushes out')},
  opens: {from: at(__OPENS__), to: at(__DIVE__), events: {grow: 0, real: b}, join: carry('the letter that is left of the words')},
  dive: {from: at(__DIVE__), to: at(__TAUT__), events: {into: 0, back: __N_DIVE__ * 2 * b, lay: (__N_DIVE__ * 2 + 1) * b, turn: (__N_DIVE__ * 4 - 3) * b}, join: carry('the thing the letter has become')},
  taut: {from: at(__TAUT__), to: at(__WALL__), events: {tight: 0, pluck: b, hang: (__N_TAUT__ > 1 ? 3 : 2) * b, knock: Array.from({length: __N_TAUT__ - 1}, (_, i) => (6 + 4 * i) * b)}, join: carry('the painted line pulls tight')},
  wall: {from: at(__WALL__), to: at(__CLOSE__), events: {open: 0, swell: __N_WALL__ > 1 ? spread(4, 2, __N_WALL__ * 4 - 2) : [2 * b], close: (__N_WALL__ * 4 - 1) * b}, join: carry('the thing on its line is one picture of the wall')},
  close: {from: at(__CLOSE__), to: at(__END__), events: {turn: 0, name: 2 * b, line: 3 * b, address: 4 * b, again: 5 * b}, join: carry('the last thing on its ground, which goes into the mark')},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};
