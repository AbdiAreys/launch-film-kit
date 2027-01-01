// Every frame number lives here. 30 frames a second, 120 beats a minute: a beat is 15 frames, a bar 60. 24.5 seconds.
// With `flow` the frame of an event is the frame on which its movement is FASTEST: it begins about five frames before and settles ten after. What a press or a beat sets off (`struck`) is most of the way there on its own frame.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';
export const G = makeGrid(120, 12.25);
export const E = {
  // 5: the shop is dark. One thing is bought, then there are two, four, eight, sixteen and thirty-two, each time sooner, and each time the view takes a step back
  open: 0, buy: [7, 19, 28, 35, 41, 45],
  // 2: its tiles are the lines of an old file, and one of those looks useless
  file: 60, pick: 80, near: 90, say: 100, del: 120,
  // 5: what was deleted is the shop, and the light goes out in it, in the order in which it came
  wall: 135, dark: 144, part: 157,
  // 1: nothing else moves
  nobody: 160,
  // 3: the line had a reason: the two bars, and what they become
  back: 210, line1: 215, reason: 225, mark: 240, name: 248, knows: 255,
  // 2: the product, whole, and then its one control
  window: 285, point: 307, ask: 320, press: 340,
  // 5: back through ten years. It brakes on the day it was deleted, and goes on to the day it was written
  rush: 345, brake: 375, on: 390, letter: 405,
  // 1: the letter is the ground, and what matters in it is marked
  mark1: 432, mark2: 447,
  // 3: what is marked is the answer, and from behind the letter come what broke and who to ask
  answer: 480, beside: 495, asked: 515,
  // 2: somebody goes to delete it again, and is held on the first key
  again: 540, del2: 558, keep: 568, kept: 591,
  // 5: the shop is lit and everybody pays. Then out from behind every thing comes its reason, by the count of the beginning, until the frame is orange
  lit: 600, paid: 602, why: [615, 621, 626, 630, 633, 635], fill: 645,
  // 2: the one cut: of all the reasons five are left, large. The orange closes into the mark with them, and when it has left their place the name stands there, whole
  empty: 660, close: 667, sign: 682, line: 690,
} as const;
const shots = {main: {from: 0, to: G.total, events: E}} satisfies Timing['shots'];
export const T = shots;
export const TIMING: Timing = {grid: G, shots};
