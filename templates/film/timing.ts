// __NAME__'s timing: the one place where a frame number is written down. The shots animate from it, the mix places every
// sound on it (npm run sound), and the checks read it (npm run check). A beat is a whole number of frames at 30 fps, and
// every cut sits on a beat: makeGrid says so when the BPM does not allow it.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(__BPM__, __BARS__);
const {at} = G;

const shots = {
  // 1. The hook: three lines, one a beat, the first on frame 0. Something specific is moving before anybody can scroll.
  ask: {from: at(1), to: at(3), events: {land: [0, G.beat, 2 * G.beat]}},
  // 2. The middle: one thing a bar. A list of events can be built, so it grows with the film. When you know your things, give each a shot
  // of its own. Every shot after the first says how it is joined (`join`, explained in src/engine/grid.ts): `carry` names the
  // thing that visibly crosses.
  things: {from: at(3), to: at(G.bars - 1), events: {step: Array.from({length: G.bars - 4}, (_, i) => i * G.bar)}, join: {how: 'carry', what: 'the card stands where it was, and crosses to be the first thing'}},
  // 3. The card becomes the mark, then the name, what it is, and where to get it. The last shot ends exactly on the last frame of the film.
  end: {from: at(G.bars - 1), to: at(G.bars + 1), events: {land: G.beat, line: G.bar, url: G.bar + G.beat}, join: {how: 'carry', what: 'the card, which shrinks into the mark'}},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};
