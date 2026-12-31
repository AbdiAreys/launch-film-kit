import {makeGrid, type Timing} from '../../src/engine/grid.ts';

// Every frame number of the film. 112.5 beats a minute: a beat is 16 frames, a bar 64. A move is fastest on the frame of its event (src/engine/flow.ts).
export const G = makeGrid(112.5, 18);
const b = (bar: number, beat = 1) => (bar - 1) * 64 + (beat - 1) * 16;

export const E = {
  // 1, 2  two people, one line
  start: 0, you: b(1, 1.5), jonah: b(1, 3), push: b(2, 1), shove: b(2, 2), squeeze: b(2, 3),
  // 3, 4  the file, as Git leaves it
  file: b(3), asks: b(3, 4), typed: b(4, 1.5), sent: b(4, 3),
  // 5, 6  the zip
  zip: b(5), pull: b(5, 2), pull2: b(5, 3.5), whole: b(6), result: b(6, 1.5),
  // 7, 8  two flocks, one number
  dusk: b(7), same: b(7, 2), renumber: b(8), skein: b(8, 1.5), wing: b(9) - 6,
  // 9, 10  the yard
  yard: b(9), routes: b(9, 2), roll: b(9, 3), coupled: b(10, 2.5), slack: b(11) - 8,
  // 11, 12  all the rest
  knit: b(11), rest: b(11, 2), go: b(11, 3), last: b(12, 2.5), dark: b(13) - 4,
  // 13, 14  the one that is not a machine's
  one: b(13), yours: b(13, 2), answer: b(13, 4.5), called: b(14, 2), through: b(14, 4),
  // 15, 16  seven and seven and seven, in the order Git writes them
  row1: b(15), row2: b(15, 2), row3: b(15, 3), row4: b(15, 4), row5: b(16, 1), row6: b(16, 2), row7: b(16, 3), off: b(16, 4),
  // 17, 18  Paloma
  open: b(17), name: b(17, 2), line: b(17, 3), flock: b(18),
} as const;
export const ROWS = [E.row1, E.row2, E.row3, E.row4, E.row5, E.row6, E.row7] as const;
const shots = {main: {from: 0, to: G.total, events: E}} satisfies Timing['shots'];
export const T = shots;
export const TIMING: Timing = {grid: G, shots};
