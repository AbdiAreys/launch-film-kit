// Every frame number lives here. 30 frames a second. A beat is a whole number of frames.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';
export const G = makeGrid(120, 5); // 5 bars of 4 beats at 120 BPM: 10 seconds, 300 frames, a beat is 15 frames
const events = {
  crow1: 3, turn1: 32, crow2: 38, turn2: 66, crow3: 72, // it says it in Japanese, in French, in English
  swallow: 103, same: 112, // it takes the last word back in and grows until its comb carries the words
  flood: 144, shrink: 153, // the comb fills the picture and gets as small as the mark in the button
  osaka: 160, paulo: 183, lyon: 206, half: 15, all: 231, // the call: each says it, and half a second later it is in English; the last one asks for bigger and gets it
  open: 242, name: 247, tag: 259,
};
const shots = {main: {from: 0, to: G.total, events}} satisfies Timing['shots'];
export const T = shots;
export const E = events;
export const TIMING: Timing = {grid: G, shots};
