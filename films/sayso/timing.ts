// Every frame number lives here. 30 frames a second, 120 beats a minute: a beat is 15 frames. 22.5 seconds.
// With `flow` the frame of an event is the frame on which its movement is FASTEST: it begins about five frames before and settles ten after.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';
export const G = makeGrid(120, 11.25);
export const E = {
  // which picture opens the site? Four people drag their own over the others. Then all four pull at one.
  // three of three beats, three of one beat, and then the fight
  sea: 0, town: 45, dune: 90, peek: 113, terrace: 135, pool: 150, snow: 165, again: 178, tug: 186, let: 210,
  // six small pictures, one sentence, one button, and nobody presses it
  all: 220, nobody: 255,
  // Bo takes the word "Nobody" out of the sentence, and puts a name there
  grab: 298, out: 309, take: 328, name: 341, flood: 349,
  // she goes near. Three pulls bring the others' favourites past her and then her own,
  // each long enough to read what its owner says, and she looks back once
  near: 360, look: 390, look2: 420, look3: 450, doubt: 480, sure: 489, pick: 510, open: 516, go: 527,
  // the picture closes into the name
  close: 570, spell: 579, line: 600, last: 630,
} as const;
const shots = {main: {from: 0, to: G.total, events: E}} satisfies Timing['shots'];
export const T = shots;
export const TIMING: Timing = {grid: G, shots};
