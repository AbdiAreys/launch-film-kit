// Hush's timing: the one place where a frame number is written down. The shots animate from it, the mix places every
// sound on it (npm run sound), and the checks read it (npm run check). 100 BPM: a beat is 18 frames, a bar 72.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(100, 13);
const {at} = G;

// Banners: every 9 frames (the 8th-note grid) through bar 1, then every 4 frames through bar 2, 24 in all.
const BANNERS = [
  ...Array.from({length: 6}, (_, i) => 18 + i * 9),
  ...Array.from({length: 18}, (_, i) => 72 + i * 4),
];

const shots = {
  // 1. A calm sentence, then the notifications arrive faster and faster until they bury it.
  calm: {from: at(1), to: at(3), events: {banner: BANNERS}},
  // 2. One amber sweep clears it, the held count lands, black, then the name.
  // The cut holds the buried banner stack on the same pixels: the sweep opens on the frame calm ended on.
  sweep: {from: at(3), to: at(4), events: {sweep: 2, lock: 13, black: 36, name: 54}, join: {how: 'carry', what: 'the buried banner stack is held frozen on the same pixels across the cut'}},
  // 3. The Blender shot: slabs slide into the 12:30 slot, then its shutter opens.
  // From the name on night to a change of place: the 3D slot world enters on the same leftward move.
  slots: {from: at(4), to: at(7), events: {slide: [18, 36, 54, 72, 90, 108, 126, 144], open: 180}, join: {how: 'whip', dir: 'left'}},
  // 4. A calm lock screen. The held count ticks up, then the time jumps to the delivery.
  // The camera pushes into the open 12:30 slot (measured on the full-size still at [0.5, 0.527]) and the lock screen is what is inside it.
  phone: {from: at(7), to: at(10), events: {tick: [18, 54, 90, 126], jump: 180}, join: {how: 'zoom', at: [0.5, 0.527], to: [0.5, 0.5], amount: 0.8}},
  // 5. The batch arrives one line per beat, and Noise collapses with its count struck through.
  // The same 700x1000 screen panel stays at the same place and size across the cut, now showing what the 47 became.
  digest: {from: at(10), to: at(12), events: {land: [10, 28, 46, 64, 82, 100], strike: 110}, join: {how: 'carry', what: 'the same screen panel at the same position and size, now showing the 12:30 batch'}},
  // 6. The name and the line, held still to the last frame. The word is already in frame on the cut; the camera pulls
  // back from the batch detail to the whole mark.
  end: {from: at(12), to: at(G.bars + 1), events: {word: 0, line: 30}, join: {how: 'pull', amount: 0.12}},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};
