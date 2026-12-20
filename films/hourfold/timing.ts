// Hourfold's timing: the one place where a frame number is written down. The shots animate from it, the mix places every
// sound on it (npm run sound), and the checks read it (npm run check). 120 BPM: a beat is 15 frames, a bar 60, 14 bars.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 14);
const {at} = G;

const shots = {
  // 1. A night goes by and it is everyone's nine o'clock. Then each row slides to where its day really is, and takes its
  //    slice of the words with it.
  nine: {from: at(1), to: at(3), events: {slide: 36, land: 60}},
  // 2. The camera stands back: the rows are six rings on one drum, and a window looks for the hour they share.
  find: {
    from: at(3),
    to: at(6),
    events: {spin: 2, line: 18, hop: [45, 60, 75, 90], lock: 105, open: 160},
    join: {how: 'carry', what: 'the six rows on the same pixels: the camera pulls back from them'},
  },
  // 3. That hour opens into its sky, and it is a different time for each of them.
  own: {
    from: at(6),
    to: at(9),
    events: {line: 12, turn: [30, 60, 90, 120, 150]},
    join: {how: 'seam', at: 0.5, bend: 0.5, frames: 20},
  },
  // 4. The hard case: two of the six put their clocks forward, and the meeting follows.
  clocks: {
    from: at(9),
    to: at(12),
    events: {line: 24, shift: 60, move: 90},
    join: {how: 'front', from: [0.5, 0.56], cell: 60, jitter: 0.16, rim: 0.12, ink: '#FFC58F', frames: 22},
  },
  // 5. The drum unrolls and folds into the mark.
  end: {
    from: at(12),
    to: at(G.bars + 1),
    events: {fold: 0, word: 60, line: 90},
    join: {how: 'carry', what: 'the drum itself: it unrolls and folds down until it is the mark beside the name'},
  },
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};
