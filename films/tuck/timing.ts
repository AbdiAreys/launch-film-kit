// Tuck's timing: the one place where a frame number is written down. 30 frames a second, 120 beats a minute, a beat is 15 frames.
// With `flow` the frame of an event is the frame on which its move is fastest.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 8); // 8 bars: 16 seconds, 480 frames

/** One film, no cuts. */
export const E = {
  down1: 3, // login goes down behind the ducks
  eye1: 14, // the last one opens an eye
  up1: 24, // and login is up again
  shut1: 40,
  search: 53, // the night goes on: the next hour of it
  down2: 70,
  eye2: 77,
  up2: 85,
  shut2: 96,
  checkout: 105, // the third hour
  down3: 122,
  eye3: 128,
  near: 142, // into the eye
  wide: 160, // its pupil opens
  page: 176, // and is the ground of the product's page
  beak: 190, // the head comes in, and looks at "Wake Mara"
  turn: 220, // no
  peck: 233, // it goes back to 217
  back: 241,
  fixed: 249, // checkout is up
  mara: 276, // Mara asleep, from her picture on the page to the whole frame
  seven: 304, // the last part of the night is the morning
  wake: 315, // Mara is up
  row: 350, // one of five
  name: 368, // Tuck comes up behind them
  line: 386,
  wink: 438, // the one that sleeps opens an eye
  shut: 456,
} as const;

const shots = {main: {from: 0, to: G.total, events: E}} satisfies Timing['shots'];
export const T = shots;
export const TIMING: Timing = {grid: G, shots};
