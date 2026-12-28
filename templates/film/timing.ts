// __NAME__'s timing: the one place where a frame number is written down. The shots animate from it, the mix places every
// sound on it (npm run sound), and the checks read it (npm run check). A beat is a whole number of frames at 30 fps, and
// every cut sits on a beat: makeGrid says so when the BPM does not allow it.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

// A new film is as long as its proof. It gets more bars when the proof holds (docs/taste.md), and no sooner.
export const G = makeGrid(__BPM__, __BARS__);
const {at, beat} = G;

const shots = {
  // 1. One shape, three pictures of it, changed in place on the beat. The pointer goes through all of them, so there is always something on its way.
  find: {from: at(1), to: at(2), events: {plate: [0, beat, 2 * beat]}},
  // 2. It is picked, the control comes out of it, and somebody asks. The press is on the last beat.
  ask: {from: at(2), to: at(3), events: {pick: 0, type: 8, press: 3 * beat}, join: {how: 'carry', what: 'the picture, which goes on'}},
  // 3. It is done, while we watch: one thing on every beat, and each one arrives where it will stay.
  done: {from: at(3), to: at(G.bars - 1), events: {up: [beat, 2 * beat, 3 * beat]}, join: {how: 'carry', what: 'the picture, which goes on'}},
  // 4. The name, on the thing that was there from the start. Everything round it goes on, by one step a beat, to the last frame.
  end: {from: at(G.bars - 1), to: at(G.bars + 1), events: {name: 0, line: beat}, join: {how: 'carry', what: 'the picture, which goes on'}},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {
  grid: G,
  shots,
  // the pictures of the burst are changed in place, round a shape that stands still: it is meant, and `npm run smooth` prints it with the reason
  declared: shots.find.events.plate.slice(1).map((f) => ({from: f - 1, to: f + 1, why: 'a burst: the picture changes in place and the balloon does not move'})),
};
