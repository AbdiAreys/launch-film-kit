// __NAME__'s timing: the one place where a frame number is written down. The shots animate from it, the mix places every sound on it
// (npm run sound), and the checks read it (npm run check). A beat is a whole number of frames at 30 fps.
//
// The film begins as the three boards that were approved, in the order that tells it: something changes, the product does its job, the one
// picture, the name. They are the slate. Now make them one place that the camera goes through, and give each stretch its own events.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(__BPM__, __BARS__);
const {at, beat: b} = G;
const carry = (what: string) => ({how: 'carry' as const, what});

/** How long the approved move is, as it was shown. */
export const MOVE = __MOVE_FRAMES__;

const shots = {
  move: {from: at(__MOVE__), to: at(__USE__), events: {change: 2 * b}},
  use: {from: at(__USE__), to: at(__KEY__), events: {act: 4 * b, done: (__N_USE__ * 4 - 6) * b}, join: carry('nothing yet')}, // PLACEHOLDER: what stays on screen from the move, and carries us to the product
  key: {from: at(__KEY__), to: at(__CLOSE__), events: {seen: 0}, join: carry('nothing yet')}, // PLACEHOLDER: what the product left changed, which is the one picture
  close: {from: at(__CLOSE__), to: at(__END__), events: {name: b, line: 3 * b, address: 5 * b}, join: carry('nothing yet')}, // PLACEHOLDER: what in the picture becomes the mark
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};
