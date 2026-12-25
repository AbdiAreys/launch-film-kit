// Greylag: sixteen seconds on one table. Every frame number of the film is here; the picture and the sound both read them.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 8);
const {at, beat: b} = G;
const carry = (what: string) => ({how: 'carry' as const, what});

const shots = {
  /** a shirt out of a suitcase lands on a towel; its stripes are all over the place, and so is what they say */
  land: {from: at(1), to: at(1, 4), events: {drop: 0, settled: 34, enter: 36}},
  /** the iron goes along the first line, and the stripe behind it can be read */
  first: {from: at(1, 4), to: at(2, 4), events: {nose: 0, end: 4 * b - 3}, join: carry('the iron, half way into the frame')},
  /** and back along the second */
  second: {from: at(2, 4), to: at(4, 2), events: {back: 10, end: 62, pull: 84}, join: carry('the iron, turning at the end of the line')},
  /** the camera turns the shirt upright while the iron does the rest. It turns round on the beats */
  whole: {from: at(4, 2), to: at(6, 3), events: {turn: [b, 2 * b, 3 * b, 4 * b, 5 * b, 6 * b, 7 * b], done: 7 * b + 2, stand: 7 * b + 6}, join: carry('the shirt, in the middle of its quarter turn')},
  /** the nose goes where no big iron gets: into the collar. What it leaves there is the name */
  collar: {from: at(6, 3), to: at(9), events: {lift: 3, press: 24, off: 40, rest: 4 * b, still: 5 * b}, join: carry('the finished shirt, and the iron coming back for the collar')},
} satisfies Timing['shots'];

export const T = shots;
export const TIMING: Timing = {grid: G, shots};
