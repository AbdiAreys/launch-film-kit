// The film's timing: the one place where a frame number is written down. 12 seconds, six bars at 120.
//
// One cloth from the first frame to the last. A month of payments lies every way at once, an edge combs it and the count is left in the nap; the
// edge comes back, and one payment will not lie down; the camera goes to it and it opens into the slip; the two wrong figures change places; the
// slip is a mark again, it lies down, and the ring it makes writes the name; then it is morning, and the light turns the whole cloth over.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 6);
const {at, beat: b} = G;
const carry = (what: string) => ({how: 'carry' as const, what});

const shots = {
  count: {from: 0, to: at(2), events: {comb: 0}},
  out: {from: at(2), to: at(2, 3), events: {back: 0, stand: 20}, join: carry('the same cloth, combed back the other way')},
  slip: {from: at(2, 3), to: at(4, 3), events: {dive: 0, open: 18, cross: 38, press: 5 * b, swap: 5 * b + 4}, join: carry('the one payment that stands up becomes its own slip')},
  name: {from: at(4, 3), to: at(6) + 4 * b, events: {close: 0, ring: b, morning: 3 * b}, join: carry('the slip is a mark again, and the ring from where it lies down writes the name')},
} satisfies Timing['shots'];

export const T = shots;
/** An event as a frame of the film. The whole film is one place, so everything reads the film's own clock. */
export const E = {
  comb: T.count.from + T.count.events.comb,
  back: T.out.from + T.out.events.back,
  stand: T.out.from + T.out.events.stand,
  dive: T.slip.from + T.slip.events.dive,
  open: T.slip.from + T.slip.events.open,
  cross: T.slip.from + T.slip.events.cross,
  press: T.slip.from + T.slip.events.press,
  swap: T.slip.from + T.slip.events.swap,
  close: T.name.from + T.name.events.close,
  ring: T.name.from + T.name.events.ring,
  morning: T.name.from + T.name.events.morning,
};
/** How long each move takes. The comb is under way on frame 0: it set off before the film did, and it is nearly at the far side when it comes back. */
export const LONG = {early: 12, comb: 66, back: 28, stand: 12, dive: 27, open: 20, cross: 10, pointer: 24, swap: 14, close: 16, pull: 30, ring: 40, morning: 36};
export const TIMING: Timing = {grid: G, shots};
