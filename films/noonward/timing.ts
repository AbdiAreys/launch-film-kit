// Noonward: twelve seconds in one place. Every frame number is here; the whole film is one page, one sun and one camera.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 6);
const {at, beat: b} = G;
const carry = (what: string) => ({how: 'carry' as const, what});

const shots = {
  /** half an hour stands on the page, and the sun goes down behind it */
  long: {from: at(1), to: at(2), events: {fall: 0, touch: 38}},
  /** the whole week, late in the day, and a wall with a sentence cut out of it */
  week: {from: at(2), to: at(3, 1), events: {pull: 0, wall: 8, reads: 38, pointer: 50}, join: carry('the meeting and its shadow, which turn out to be one of fourteen')},
  /** the key goes down, the sun goes up, the meetings close ranks before noon */
  noon: {from: at(3, 1), to: at(4, 2), events: {press: 6, climb: 10, gather: 13, overhead: 44, lands: 52}, join: carry('the page and the pointer on its way to the key')},
  /** the week goes back into the page. One word of the sentence stays and becomes the name, and the yellow meeting comes to stand beside it.
   * The line comes as the name settles, and then there are two seconds and more to read it in. */
  close: {from: at(4, 2), to: at(7), events: {sink: 4, square: 5, evening: 6, name: 3 * b, line: 3 * b + 5, address: 5 * b - 5}, join: carry('the word noon, which becomes the name, and the yellow meeting, which becomes the mark')},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};

/** An event as a frame of the film. */
export const when = <S extends ShotId>(shot: S, event: keyof (typeof shots)[S]['events']): number => shots[shot].from + (shots[shot].events as Record<string, number>)[event as string];
