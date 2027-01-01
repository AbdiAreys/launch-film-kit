// Every frame number lives here. 30 frames a second, 120 beats a minute: a beat is 15 frames, a bar is 60. 22.5 seconds.
// With `flow` the frame of an event is the frame on which its movement is FASTEST: it begins about five frames before and settles ten after.
// With `struck` it is the frame of the press, and most of the way is over one frame later.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';
export const G = makeGrid(120, 11.25);
export const E = {
  // which picture opens the site? Ines has pressed hers, and the film begins with it whole. Bo presses his
  sea: 0, town: 30,
  // then all four of them: one press on the first beat, two on the second, three on the third, four on the last
  storm: [60, 75, 83, 90, 95, 100, 105, 109, 112, 116],
  // it stops. Six small pictures, one sentence, one button, and nobody presses it. Three come near, one after another, and go back
  let: 120, all: 127, nobody: 165, lean: [150, 162, 178], back: [170, 184, 200],
  // Bo takes the word "Nobody" out of the sentence, and puts a name there
  grab: 214, out: 223, take: 247, name: 258, flood: 270,
  // she goes near, and two of them stand and are read. She pulls once, and her own stands in the middle
  near: 300, look: 345, pick: 390, come: 397, joy: [408, 411, 414, 417],
  // it stands from 435. Then the same sentence for other questions: a beat, a beat, four halves, three thirds
  ask: [480, 510, 525], answer: [495, 518, 533], quick: [540, 545, 550], hers: 555,
  // everything closes into the name
  close: 585, spell: 592, line: 600, last: 630,
} as const;
const shots = {main: {from: 0, to: G.total, events: E}} satisfies Timing['shots'];
export const T = shots;
export const TIMING: Timing = {grid: G, shots};
