// __NAME__'s timing: the one place where a frame number is written down. The film moves on it, the mix places every sound on it (npm run sound), and the checks read it.
// 30 frames a second. A beat is a whole number of frames, and changes land on beats. With `flow` the frame of an event is the frame on which its move is fastest.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(__BPM__, __BARS__);
const {beat} = G;
/** The beat nearest to this share of the film. It only spreads the starter's parts: write your own beats instead, `7 * beat`, as soon as you have your table of worlds. */
const at = (share: number) => Math.round((share * G.total) / beat) * beat;

/** When one world becomes the next, named after what is seen then, and when somebody begins to ask for it. The burst is on the event; after it nothing new comes until it has been seen. */
export const E = {
  askBig: at(0.07), big: at(0.14), rings: at(0.29),
  askAll: at(0.36), all: at(0.44), letters: at(0.56),
  askOne: at(0.62), one: at(0.71), name: at(0.83), line: at(0.9),
} as const;

const shots = {main: {from: 0, to: G.total, events: E}} satisfies Timing['shots'];
export const T = shots;
export const TIMING: Timing = {grid: G, shots};
