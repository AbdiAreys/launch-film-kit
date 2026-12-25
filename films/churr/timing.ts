// Churr's timing: the one place where a frame number is written down. 120 BPM: a beat is 15 frames, a bar 60, 16 bars.
// When each bird sings is in calls.json, which sound/calls.py writes together with the birds' track and the picture of it.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 16);
const {at} = G;

const shots = {
  // 1. A wood at night, and somebody in it. The trees are read from left to right and come out as what was heard.
  wood: {from: at(1), to: at(3), events: {find: 4, line: 16, read: 78}},
  // 2. The night goes by as sound. Every call gets a box, a name and a line in the list. The last box is opened.
  hear: {from: at(3), to: at(6), events: {name: [20, 36, 66, 92, 122], point: 118, press: 159}, join: {how: 'carry', what: 'the picture of the sound: the trees have turned into it, cell by cell'}},
  // 3. The cells of the owl's call are the owl. The way on is through its eye.
  face: {from: at(6), to: at(7), events: {name: 13, eye: 42}, join: {how: 'carry', what: 'the box that was pressed: it grows until its cells fill the frame and turn into the bird'}},
  // 4. Who sings when: a question with two holes in it, and the birds that answer it on a wheel.
  who: {from: at(7), to: at(9), events: {turn: [38, 74], press: 104}, join: {how: 'carry', what: 'the black of the eye: the camera goes in and the wheel is there'}},
  // 5. One bird, everything known about it, and its song playing.
  bird: {from: at(9), to: at(11), events: {play: 4, next: 40, again: 60, map: 78, open: 107}, join: {how: 'carry', what: 'the card that was picked: it opens into the page'}},
  // 6. The wood from above: where each of them was.
  map: {from: at(11), to: at(12, 2), events: {ring: [6, 21, 36, 51], dawn: 64}, join: {how: 'carry', what: 'the map on the page: it opens until it is the frame'}},
  // 7. Morning. Everybody sings at once, over the same trees, and the phone knows all of them.
  dawn: {from: at(12, 2), to: at(15), events: {phone: 14, rows: [30, 38, 46, 54, 62, 70], up: 128}, join: {how: 'carry', what: 'the ring of the last call: it does not stop, and inside it the wood is there and it is morning'}},
  // 8. One call left. It is the mark.
  end: {from: at(15), to: at(G.bars + 1), events: {name: 10, call: 30, mark: 53, line: 59}, join: {how: 'carry', what: 'the mist: the camera has gone up into it, and the last call is written on it'}},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};
