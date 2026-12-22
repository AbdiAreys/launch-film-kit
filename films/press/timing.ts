// Every frame number in the film. 150 BPM: a beat is 12 frames, a bar 48. 24 bars, 38 seconds.
// One thing turns into the next, all the way through. A wedge of melon is a play button; pressed, it is a whole melon,
// which is the lid of a can; three more cans arrive as drawings and are made real; inside the can it is dark, and in the
// dark a line of type opens; one of its letters grows into a mountain; the line that climbs it pulls
// tight and is a guitar string; and the pick that plays it is a play button again. Pressed, the button opens on the kit making this very film.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(150, 24);
const {at} = G;

const carry = (what: string) => ({how: 'carry' as const, what});
const shots = {
  soda: {from: at(1), to: at(7), events: {land: 5, flip: 18, down: 28, press: 48, up: 53, fan: [60, 64, 68, 72, 76], pop: 96, stand: 127, whip: [137, 162, 186, 209], hits: [156, 180, 204], crane: 234, tab: 264, dive: 268}},
  font: {from: at(7), to: at(11), events: {pluck: 0, name: 36, tall: 60, taller: 72, loud: 84, drum: [96, 102, 105, 108, 114, 117, 120], dance: 120, through: 158, peak: 170, push: 191}, join: carry('the camera is inside the can, where it is black, and the first letter opens in the black')},
  climb: {from: at(11), to: at(15), events: {name: 6, zoom: 42, start: 50, top: 84, app: 86, route: [120, 138], tight: 158, twang: 180}, join: carry('the A is the mountain: its sides break into ridges and it is made real')},
  song: {from: at(15), to: at(18), events: {split: 0, rise: 3, strum: [12, 24, 72, 84, 96], pick: Array.from({length: 12}, (_, k) => 36 + 3 * k), up: 120}, join: carry('the route has pulled tight and is a string')},
  marks: {from: at(18), to: at(19) + 24, events: {land: [12, 24, 30, 36, 42, 48, 54, 60]}, join: carry('the pick is so close to the lens that it is all there is, and it falls away')},
  kit: {from: at(19) + 24, to: at(22), events: {open: 0, ask: 2, draw: 24, film: 48, score: 72, close: 99}, join: carry('the play button has landed, is pressed, and opens like a window')},
  name: {from: at(22), to: at(25), events: {turn: 0, name: 12, line: 26, free: 36, clone: 48, wave: [54, 74, 96, 113]}, join: carry('the window has closed on the play button')},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};
