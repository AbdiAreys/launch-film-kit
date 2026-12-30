// Every frame number lives here. 30 frames a second. A beat is a whole number of frames.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';
export const G = makeGrid(120, 5); // 5 bars of 4 beats at 120 BPM: 10 seconds, 300 frames, a beat is 15 frames
/** One film, no cuts: every number is a frame of the whole film. */
export const E = {
  hit: 3, // the tongue reaches the word
  pull: 7, // and takes it
  shut: 17, // the mouth closes on it
  blue: 20, // the skin turns, from the throat
  out: 30, // the mouth opens again: Oui
  land: 37,
  gold: 57, // the skin turns again, from behind, through the tongue, into the word
  sim: 64,
  call: 94, // the frame becomes a tile of the call
  press: 119, // Tongues is switched on
  reach: 121, // the tongue goes through the call
  oui: 127,
  si: 131,
  step: 160, // it climbs out of its tile
  cette: 191,
  essa: 210,
  name: 234, // the branch becomes the name
  voice: 250,
  joins: 266, // and the name joins the call
} as const;
const shots = {main: {from: 0, to: G.total, events: E}} satisfies Timing['shots'];
export const T = shots;
export const TIMING: Timing = {grid: G, shots};
