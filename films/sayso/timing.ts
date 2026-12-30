// Every frame number lives here. 30 frames a second, 120 beats a minute: a beat is 15 frames. 22.5 seconds.
// With `flow` the frame of an event is the frame on which its movement is FASTEST: it begins about five frames before and settles ten after.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';
export const G = makeGrid(120, 11.25);
export const E = {
  // which picture opens the site? Four people press on four different ones. Three have three beats each, three have one,
  // and then all four press at once
  sea: 0, town: 45, dune: 90, hint: 109, terrace: 135, pool: 150, snow: 165, again: 180, rush: 187, let: 210,
  // six small pictures, one sentence, one button, and nobody presses it
  all: 220, nobody: 255,
  // Bo takes the word "Nobody" out of the sentence, and puts a name there
  grab: 298, out: 310, take: 333, name: 348, flood: 360,
  // she goes near, and pulls once: the others' favourites glide past her, and her own stops in the middle
  near: 375, look: 408, pick: 495, open: 501, go: 512,
  // the picture closes into the name
  close: 570, spell: 579, line: 600, last: 630,
} as const;
const shots = {main: {from: 0, to: G.total, events: E}} satisfies Timing['shots'];
export const T = shots;
export const TIMING: Timing = {grid: G, shots};
