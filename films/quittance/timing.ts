// Every frame number of the sample. One continuous place: the world reads the film's frame, and these are the moments in it.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 5);
const b = G.beat;
const carry = (what: string) => ({how: 'carry' as const, what});

const shots = {
  /** so close that a line is a line of writing, and back until it is a line */
  near: {from: 0, to: 3 * b, events: {back: 6, words: 33, wide: 38}},
  /** the sentence stands on the orange thread, and the thread goes once round the next words: that is the key */
  say: {from: 3 * b, to: 7 * b, events: {leave: 40, key: 43, comes: 32}, join: carry('the orange thread: it was read, and now it is stood on')},
  /** the key fills with ink, and the ink runs out over everything. Behind its edge the threads lie down in their rows */
  match: {from: 7 * b, to: 13 * b, events: {down: 0, run: 4, laid: 28, tail: 18, grab: 39, join: 60, clear: 81}, join: carry('the key, which is the orange thread gone once round')},
  /** all of them wind up into the seal; the one that was missing stays out and carries the name */
  seal: {from: 13 * b, to: 20 * b, events: {wind: 0, wound: 38, name: 36, line: 46, address: 54}, join: carry('all 84 threads: each closes into a ring, and the orange one goes round them')},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};

/** The same moments as frames of the film. */
const film = <E extends Record<string, number>>(s: {from: number; events: E}) => Object.fromEntries(Object.entries(s.events).map(([k, v]) => [k, s.from + v])) as E;
export const N = film(T.near);
export const S = film(T.say);
export const M = film(T.match);
export const Z = film(T.seal);
