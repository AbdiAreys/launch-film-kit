// Every frame number lives here. 30 frames a second, 120 beats a minute: a beat is 15 frames. 25.5 seconds.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';
export const G = makeGrid(120, 12.75);
/** When each photograph comes: a beat, half a beat, a quarter, and the last one stays. */
export const SHOW = [0, 15, 23, 30, 34, 38, 42, 45] as const;
/** The view steps back from the jam, one step on each half beat. */
export const BACK = [165, 173, 180, 188] as const;
/** And from one phone to the dot that is 400 of them. */
export const FARTHER = [495, 503, 510, 518] as const;
/** Everybody has it: the app again, as large as the frame, a picture every four frames. */
export const STORM = [630, 634, 638, 642, 646, 650, 654] as const;
export const E = {
  // the app that four million people have: eight places, faster and faster
  open: 0, use: 15,
  // it is one phone of many, and the button is for all of them
  road: 65, ship: 69, press: 98,
  // the bug goes out from the middle
  bug: 102,
  // the drums leave, and everything stands still
  jam: 120, all: 135,
  // the whole road
  wide: BACK[0],
  // one lane is opened
  lane: 195, mark: 210,
  // the product, whole, and then nearer
  window: 240, lean: 255, pick: 270, start: 285,
  // one percent, and the rule
  near: 297, one: 300, fill: 301, rule: 315, auto: 330,
  // one lane is slow
  slow: 360, some: 368,
  // it breaks, and goes back by itself one second later
  watch: 405, fail: 420, back: 450,
  // what it cost
  few: FARTHER[0], heal: 498, far: FARTHER[1], cost: 507, not: 530,
  // fixed, and out to everybody
  again: 570, open2: 585, s1: 600, s5: 608, s25: 615, s100: 623,
  // and all of them can pay
  storm: STORM[0],
  // the name
  name: 660, side: 683, sign: 690, line: 705, stand: 724,
} as const;
const shots = {main: {from: 0, to: G.total, events: E}} satisfies Timing['shots'];
export const T = shots;
export const TIMING: Timing = {grid: G, shots};
