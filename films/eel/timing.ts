// Eel, a made-up night train: twelve seconds in one line. 120 BPM, a beat is 15 frames, six bars. The picture and sound/score.mjs read this file.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 6);

const shots = {
  // 1. So close that we do not see it is a line: lit windows run by. The camera stands back, the sentence comes in on board, the train brakes, and the windows shut like eyes.
  evening: {from: 0, to: 45, events: {back: 7, rest: 30, shut: [29, 31, 33, 35, 37, 39, 41, 43]}},
  // 2. It lies down and is somebody asleep. One window is still awake, rides up the hill, and shuts too. Then the sentence leaves.
  sleep: {from: 45, to: 90, events: {bend: 0, lie: 20, last: 22, leave: 30}, join: {how: 'carry', what: 'the line itself: the train lies down and is a sleeper'}},
  // 3. The camera stands back and the sleeper is the night's timetable, on the product's own screen. The train runs down it from station to station.
  night: {from: 90, to: 195, events: {pull: 0, land: [13, 16, 19, 22, 25], depart: 30, arrive: 98}, join: {how: 'carry', what: 'the line: the hill of the sleeper is the slope from Paris to Vienna'}},
  // 4. The end of the line is the morning. The train runs out into it and its carriages become the new line, green on pink. That line backs out with its sentence until its end is where the name begins, and comes again and writes it.
  morning: {from: 195, to: 360, events: {inside: 24, rest: 41, leave: 45, write: 55, loops: [72, 78, 84], written: 103, tour: 90, stand: 135}, join: {how: 'carry', what: 'the pink end of the line, which becomes the whole frame, and the train in it, which becomes the line'}},
} satisfies Timing['shots'];

export const T = shots;
export const TIMING: Timing = {grid: G, shots};
