// Every frame number lives here. 30 frames a second, 120 beats a minute: a beat is 15 frames. 19 seconds.
// With `flow` the frame of an event is the frame on which its movement is FASTEST: it begins about five frames before and settles ten after.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';
export const G = makeGrid(120, 9.5);
export const E = {
  // which picture opens the site? Four people drag their own over the others. Then all four pull at one
  sea: 0, town: 45, dune: 90, peek: 107, terrace: 120, pool: 135, snow: 145, again: 157, tug: 165, let: 195,
  // six small pictures, one sentence, one button, and nobody presses it
  all: 205, nobody: 240,
  // Bo takes the word "Nobody" out of the sentence, and puts a name there
  grab: 283, out: 294, take: 313, name: 326, flood: 334,
  // the others say what they think, and Ines looks at each picture
  notes: 350, walk: 361, pick: 405, open: 411, go: 422,
  // the picture closes into the name
  close: 465, spell: 474, line: 495, last: 525,
} as const;
const shots = {main: {from: 0, to: G.total, events: E}} satisfies Timing['shots'];
export const T = shots;
export const TIMING: Timing = {grid: G, shots};
