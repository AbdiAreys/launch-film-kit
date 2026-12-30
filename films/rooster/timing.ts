// Every frame number lives here. 30 frames a second. A beat is a whole number of frames.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';
export const G = makeGrid(120, 7); // 7 bars of 4 beats at 120 BPM: 14 seconds, 420 frames, a beat is 15 frames
const events = {
  // A cry is at full voice four frames after its number, and that is on a beat. Then the word stands, for two thirds of a second or so, until the button is pressed.
  crow1: 11, turn1: 50, crow2: 56, turn2: 95, crow3: 101, // it says it in Japanese, in French, in English
  swallow: 143, same: 152, // it takes the last word back in and grows until its comb carries the words; they stand from 172 on
  flood: 190, shrink: 199, // the comb fills the picture and gets as small as the mark in the button
  osaka: 206, paulo: 236, lyon: 266, half: 15, all: 304, // the call: each says it, and half a second later it is in English, one after the other; then all three lines stand. The last one asks for bigger and gets it
  open: 315, name: 326, tag: 352,
};
const shots = {main: {from: 0, to: G.total, events}} satisfies Timing['shots'];
export const T = shots;
export const E = events;
export const TIMING: Timing = {grid: G, shots};
