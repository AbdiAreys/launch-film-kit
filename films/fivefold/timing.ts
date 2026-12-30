// Fivefold's timing: the one place where a frame number is written down. The film moves on it, the mix places every sound on it (npm run sound), and the checks read it.
// 30 frames a second. A beat is 15 frames, a bar 60. With `flow` the frame of an event is the frame on which its move is fastest.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 9);

/** When what happens. One film, no cuts. */
export const E = {
  snap1: 15, // Frankfurt breaks off. It has been turning white since before the first frame
  back1: 45, // and is back: the new arm pushes the old one out
  two: 75, // "two.", and the next two turn white
  snap2: 90,
  back2: 120,
  four: 150, // "four."
  snap4: 165, // everything goes but one arm
  keep: 183, // "Keep one." One arm, the middle, and four stumps: never an arm alone
  comet: 213, // the four stumps begin to grow
  whole: 240,
  screen: 270, // the frame is a panel of the product
  press: 315, // a hand pulls the plug on four
  cut: 330, // they are gone, and the tickets go on
  back: 375, // whole again
  claim: 435, // Always up.
  name: 480, // it comes apart into five, each becomes a whole star, and the name stands among them
} as const;

const shots = {main: {from: 0, to: G.total, events: E}} satisfies Timing['shots'];
export const T = shots;
export const TIMING: Timing = {grid: G, shots};
