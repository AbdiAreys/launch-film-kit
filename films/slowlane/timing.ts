// Every frame number lives here. 30 frames a second, 120 beats a minute: a beat is 15 frames. 26.5 seconds.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';
export const G = makeGrid(120, 13.25);
/** A photograph holds for half a beat. */
export const SWAP = 7.5;
export const E = {
  // the app that four million people have: eight places in four beats
  open: 0, use: 22,
  // it is one phone of many, and the button is for all of them
  road: 60, ship: 66, press: 105,
  // the bug goes out from the middle, and everything stands still
  bug: 109, jam: 120, all: 135,
  // the whole road
  wide: 150,
  // one lane is opened
  lane: 180, mark: 195,
  // the product, whole, and then nearer
  window: 240, lean: 270, pick: 285, start: 300,
  // one percent, and the rule
  near: 315, one: 318, fill: 319, rule: 345, auto: 360,
  // one lane is slow
  slow: 390, some: 402,
  // it breaks, and goes back by itself one second later
  watch: 435, fail: 465, back: 495,
  // what it cost
  few: 555, heal: 565, far: 585, not: 600,
  // fixed, and out to everybody
  again: 630, s1: 645, s5: 660, s25: 675, s100: 690,
  // the name
  end: 705, name: 711, line: 735,
} as const;
const shots = {main: {from: 0, to: G.total, events: E}} satisfies Timing['shots'];
export const T = shots;
export const TIMING: Timing = {grid: G, shots};
