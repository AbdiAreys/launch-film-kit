// Farsill's timing: the one place where a frame number is written down. 120 BPM: a beat is 15 frames, a bar 60, 10 bars, 20 seconds.
// The film is one room and one camera (camera.ts), so a "shot" here is a stretch of that one take, and every join is a carry.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 10);
const {at} = G;

const shots = {
  // 1. Water, close. The camera draws back and the sea is in a bedroom, up to the window sill.
  sea: {from: at(1), to: at(3), events: {back: 0, say: 32, hush: 88, dive: 98}},
  // 2. The window is the product: its panes are places on the air, and they come on with the beat. One is pressed, and its picture goes on behind
  // all the others.
  window: {
    from: at(3),
    to: at(5),
    events: {wake: [0, 8, 15, 30], press: 60, back: 82},
    join: {how: 'carry', what: 'the camera is on its way to the window and the sea is still under it'},
  },
  // 3. What the window plays is what the room is full of: the sea is a hurricane now.
  storm: {
    from: at(5),
    to: at(6, 3),
    events: {say: 8, bolt: [36, 60], hush: 74, dive: 80},
    join: {how: 'carry', what: 'the same draw back from the same window'},
  },
  // 4. The last pane. The music stops with the storm: its eye opens, and there is no floor under it, only the Moon.
  moon: {
    from: at(6, 3),
    to: at(9),
    events: {press: 15, back: 45, say: 72, hush: 126},
    join: {how: 'carry', what: 'the camera lands on the window as the bar begins'},
  },
  // 5. The music comes back, and the camera goes on back: the room was one wall.
  far: {
    from: at(9),
    to: at(G.bars + 1),
    events: {back: 0, name: 30, line: 45},
    join: {how: 'carry', what: 'the wall, its window and its shadow stay where they are: only the camera moves'},
  },
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};

/** An event of a shot as a frame of the film. */
export const on = (s: {from: number}, event: number) => s.from + event;
