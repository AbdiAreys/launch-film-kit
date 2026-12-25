// Greylag: fourteen seconds on one table. Every frame number of the film is here; the picture and the sound both read them.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 7);
const {at, beat: b} = G;
const carry = (what: string) => ({how: 'carry' as const, what});

const shots = {
  /** a shirt that was rolled up in a suitcase rolls out over a towel; its stripes are all over the place, and so is what they say */
  land: {from: at(1), to: at(1, 4), events: {roll: 0, flat: 27, enter: 14}},
  /** the iron goes along the first line, and the stripe behind it can be read */
  first: {from: at(1, 4), to: at(2, 4), events: {nose: 0, end: 4 * b - 3}, join: carry('the iron, half way into the frame')},
  /** and back along the second */
  second: {from: at(2, 4), to: at(4, 2), events: {back: 10, end: 62, pull: 84}, join: carry('the iron, turning at the end of the line')},
  /** the camera turns the shirt upright while the iron does the rest and never leaves the picture. It turns round on the beats */
  whole: {from: at(4, 2), to: at(6, 1), events: {turn: [b, 2 * b, 3 * b, 4 * b, 5 * b, 6 * b]}, join: carry('the shirt, in the middle of its quarter turn')},
  /** straight from the last stroke the nose goes where no big iron gets: into the collar. What it leaves there is the name */
  collar: {from: at(6, 1), to: at(8), events: {lift: 2, press: 24, off: 40, rest: 4 * b, still: 5 * b}, join: carry('the finished shirt, and the iron on its way to the collar')},
} satisfies Timing['shots'];

export const T = shots;
export const TIMING: Timing = {grid: G, shots};
