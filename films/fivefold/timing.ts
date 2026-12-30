// Fivefold's timing: the one place where a frame number is written down. The film moves on it, the mix places every sound on it (npm run sound), and the checks read it.
// 30 frames a second. A beat is 15 frames, a bar 60. With `flow` the frame of an event is the frame on which its move is fastest.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 8);

/** When what happens. One film, no cuts. */
export const E = {
  snap1: 15, // Frankfurt breaks off, and "one." goes with it. It has been turning white since before the first frame
  back1: 45, // and is back: the new arm pushes the old one out, and "two." stands on it
  pale2: 60, // the next two turn white
  snap2: 75,
  back2: 105, // "Lose" and "four." on the new ones
  pale4: 119,
  snap4: 135, // everything goes but one arm
  keep: 153, // that arm runs from edge to edge and carries "Keep one."
  sold: 165, // under it the tickets go on
  home: 175, // and somebody gets home
  comet: 198, // the four stumps begin to grow
  screen: 225, // whole again, and the frame is the product's screen. The number goes along to its place on it
  press: 255, // a hand unplugs four of them
  cut: 270, // they are gone, and the number takes all their room
  back: 315, // whole again
  claim: 345, // Always up.
  fail: 361, // four arms give up one after another, each has its successor under it, and the words stand
  name: 390, // it comes apart into five, each a whole star
  many: 416, // and each of them into five
  word: 434, // the name on top of all of them
} as const;

const shots = {main: {from: 0, to: G.total, events: E}} satisfies Timing['shots'];
export const T = shots;
export const TIMING: Timing = {grid: G, shots};
