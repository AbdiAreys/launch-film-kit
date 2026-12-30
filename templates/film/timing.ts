// __NAME__'s timing: the one place where a frame number is written down. The film moves on it, the mix places every sound on it (npm run sound), and the checks read it.
// 30 frames a second. A beat is a whole number of frames, and changes land on beats.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(__BPM__, __BARS__);
const {beat} = G;

/** When what happens. Name it after what somebody sees: press, morph, wall, fail, back, end. */
export const E = {name: 0, line: 2 * beat} as const;

const shots = {main: {from: 0, to: G.total, events: E}} satisfies Timing['shots'];
export const T = shots;
export const TIMING: Timing = {grid: G, shots};
