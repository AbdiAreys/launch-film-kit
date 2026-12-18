// __NAME__'s timing: the one place where a frame number is written down. The shots animate from it, the mix places every
// sound on it (npm run sound), and the checks read it (npm run check). A beat is a whole number of frames at 30 fps, and
// every cut sits on a beat: makeGrid says so when the BPM does not allow it.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(__BPM__, __BARS__);
const {at} = G;

const shots = {
  // 1. A line is said: three words, each one lands on its own frame. `land` is counted from the start of the shot.
  title: {from: at(1), to: at(3), events: {land: [6, 15, 24]}},
  // 2. The middle: one thing lands each bar. A list of events can be built, so it grows with the film.
  // Every cut after the first says what carries across it (`join`, explained in src/engine/grid.ts): here the title
  // pushes into its middle word and the field finishes the push.
  field: {from: at(3), to: at(G.bars - 1), events: {step: Array.from({length: G.bars - 4}, (_, i) => i * G.bar + 8)}, join: {how: 'zoom', at: [0.5, 0.52]}},
  // 3. The name. The last shot ends exactly on the last frame of the film. The camera is already pulling back as it cuts.
  end: {from: at(G.bars - 1), to: at(G.bars + 1), events: {land: 6, rule: 30}, join: {how: 'pull'}},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};
