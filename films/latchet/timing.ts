// Every frame number of the film. It is one continuous fall, so the shots are only stretches of it: the world reads the film's frame, and `at` below
// gives the same moments as frames of the film.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 8);
const b = G.beat;
const carry = (what: string) => ({how: 'carry' as const, what});

const shots = {
  /** a case on a fast belt. A gantry goes over it and takes its paper label along */
  belt: {from: 0, to: 4 * b, events: {tear: 30, dive: 54}},
  /** down to the tag that was under the label. The next gantry wakes it, and by `seen` it is off the chip */
  tag: {from: 4 * b, to: 8 * b, events: {land: 18, read: 23, seen: 25, dive: 48}},
  /** down to the chip in the tag, and the one word in its memory */
  chip: {from: 8 * b, to: 12 * b, events: {land: 12, say: 4, word: 15, down: 52}},
  /** its wiring is the baggage hall. The case comes to the fork, and the fork turns it */
  hall: {from: 12 * b, to: 20 * b, events: {turn: 0, real: 32, fork: 60, say: 66, follow: 108}},
  /** through the curtain, onto the carousel, and close to the case again */
  home: {from: 20 * b, to: 32 * b, events: {curtain: 22, close: 28, land: 64, name: 70, line: 85, address: 100}},
} satisfies Timing['shots'];

/** The joins, beside the shots they lead into. */
export const TIMING: Timing = {
  grid: G,
  shots: {
    belt: shots.belt,
    tag: {...shots.tag, join: carry('the case: the camera is already falling towards its tag')},
    chip: {...shots.chip, join: carry('the current: it ran in along the copper, and the camera goes in after it')},
    hall: {...shots.hall, join: carry('the wiring: each gold track is a belt, and the word on the chip is the word on the floor')},
    home: {...shots.home, join: carry('the case: the belt has taken it to the curtain')},
  },
};

const film = <E extends Record<string, number>>(s: {from: number; events: E}) => Object.fromEntries(Object.entries(s.events).map(([k, v]) => [k, s.from + v])) as E;
export const B = film(shots.belt);
export const T = film(shots.tag);
export const C = film(shots.chip);
export const H = film(shots.hall);
export const E = film(shots.home);
