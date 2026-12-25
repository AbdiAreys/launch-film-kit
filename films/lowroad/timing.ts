// Lowroad's timing: the one place where a frame number is written down. 120 beats a minute, a beat is 15 frames.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 6);
const {at, beat: b} = G;
const carry = (what: string) => ({how: 'carry' as const, what});

const shots = {
  // on top of the loudest corner, which jumps with every horn; then back until it is the map in the app
  loud: {from: at(1), to: at(2), events: {horn: [0, b, 2 * b], back: 2 * b, shelf: 3 * b}},
  // somebody pulls the line down and the walk slides off the hills
  pull: {from: at(2), to: at(3, 2), events: {grab: b + 6, let: 4 * b, dive: 5 * b}, join: carry('the land')},
  // down there, on foot
  walk: {from: at(3, 2), to: at(4, 3), events: {step: [3, 12, 21, 30, 39, 48, 57, 66], bird: [18, 45], past: 37}, join: carry('the way, which the camera now follows')},
  // the valley was a letter, and then the hills go down
  name: {from: at(4, 3), to: at(7), events: {out: 0, land: 2 * b, line: 2 * b + 6, sink: 4 * b, sunk: 6 * b}, join: carry('the valley, which is the first letter')},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};
