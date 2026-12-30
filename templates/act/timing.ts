// __NAME__'s timing: the one place where a frame number is written down. The film moves on it, the mix places every sound on it (npm run sound), and the checks read it.
// 30 frames a second. A beat is a whole number of frames, and changes land on beats. With `flow` the frame of an event is the frame on which its move is fastest.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(__BPM__, __BARS__);
const {beat} = G;
/** The beat nearest to this share of the film. It only spreads the starter's parts: write your own beats instead, `7 * beat`, as soon as you have your table of changes. */
const at = (share: number) => Math.round((share * G.total) / beat) * beat;

/** When what happens. Name it after what somebody sees: the act three times, then the product does it, then the name. */
export const E = {one: 0, two: at(0.13), three: at(0.25), screen: at(0.38), press: at(0.5), name: at(0.78), line: at(0.87)} as const;

const shots = {main: {from: 0, to: G.total, events: E}} satisfies Timing['shots'];
export const T = shots;
export const TIMING: Timing = {grid: G, shots};
