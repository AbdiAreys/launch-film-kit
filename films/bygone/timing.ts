// Every frame number lives here. 30 frames a second, 120 beats a minute: a beat is 15 frames. 28 seconds.
// With `flow` the frame of an event is the frame on which its movement is FASTEST: it begins about five frames before and settles ten after.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';
export const G = makeGrid(120, 14);
export const E = {
  // the shop: people buy. Its tiles are the lines of an old file, and one of those looks useless
  open: 0, file: 30, pick: 52, near: 60, say: 75, del: 90,
  // the lines are tiles again: people buy, and then they cannot
  wall: 105, dark: 135, nobody: 147,
  // the line had a reason: the two bars, and what they become
  back: 180, line1: 188, reason: 195, mark: 225, name: 232, knows: 240,
  // the product, whole, and then its one control
  window: 270, point: 294, ask: 300, press: 315, choose: 337,
  // back through ten years: we fly to the first document, the hand pulls the year to the second, and a mark on the strip takes us to the letter
  dive1: 345, dive2: 390, dive3: 431, letter: 439, read: 456, mark1: 461, read2: 470,
  // what is marked in it is the answer, and the five things behind it, one after another as the hand comes to them
  answer: 495, card1: 510, card2: 518, card3: 525, card4: 533, card5: 540, asked: 555,
  // somebody goes to delete it again, and is held
  again: 576, del2: 604, keep: 615, kept: 630,
  // the shop is lit, everybody pays, and it stands
  lit: 645, paid: 657,
  // out from behind every thing comes its reason; they fill the frame, and they are the mark
  all: 690, fill: 736, close: 743, end: 750, line: 765, turn: 795,
} as const;
const shots = {main: {from: 0, to: G.total, events: E}} satisfies Timing['shots'];
export const T = shots;
export const TIMING: Timing = {grid: G, shots};
