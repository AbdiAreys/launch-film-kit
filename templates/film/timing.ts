// __NAME__'s timing: the one place where a frame number is written down. The film moves on it, the mix places every sound on it (npm run sound), and the checks read it.
// 30 frames a second. A beat is a whole number of frames, and changes land on beats. With `flow` the frame of an event is the frame on which its move is fastest.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(__BPM__, __BARS__);
const {beat} = G;
/** The beat nearest to this share of the film. It only spreads the starter's parts: write your own beats instead, `7 * beat`, as soon as you have your table of changes. */
const at = (share: number) => Math.round((share * G.total) / beat) * beat;

/** When what happens. Name it after what somebody sees: press, morph, wall, fail, back, end. */
export const E = {wrong: at(0.11), name: at(0.25), window: at(0.32), press: at(0.42), all: at(0.72), end: at(0.86), line: at(0.9)} as const;

const shots = {main: {from: 0, to: G.total, events: E}} satisfies Timing['shots'];
export const T = shots;
export const TIMING: Timing = {grid: G, shots};
