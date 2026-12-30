// __NAME__'s timing: the one place where a frame number is written down. The shots animate from it, the mix places every
// sound on it (npm run sound), and the checks read it (npm run check). A beat is a whole number of frames at 30 fps, and
// every cut sits on a beat: makeGrid says so when the BPM does not allow it.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

// A new film is as long as its proof. It gets more bars when the proof holds (docs/pictures/taste.md), and no sooner.
export const G = makeGrid(__BPM__, __BARS__);
const {at, beat} = G;

const shots = {
  // 1. All the jobs at once, each with a clock of its own: rows against rows, and half way through they are rings.
  many: {from: at(1), to: at(2), events: {ring: 2 * beat}},
  // 2. One of them is picked. Somebody says when they want it, and presses. What the word means is there for half a second.
  ask: {from: at(2), to: at(3), events: {pick: 0, type: 5, press: 3 * beat}, join: {how: 'carry', what: 'the picked job, and all the others round it'}},
  // 3. It goes out from there through all of them, while we watch. Every bar they stand in another way.
  done: {from: at(3), to: at(G.bars), events: {rise: 0}, join: {how: 'carry', what: 'the picked job, which is the ground now'}},
  // 4. All of them come round the name, and go on by one place a beat to the last frame.
  end: {from: at(G.bars), to: at(G.bars + 1), events: {name: 0, line: beat}, join: {how: 'carry', what: 'the jobs, which come round the name'}},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {
  grid: G,
  shots,
  // the one old picture in the film: a beat long, on the word that means it (docs/pictures/flashes.md)
  flashes: [{from: shots.ask.from + shots.ask.events.press, to: shots.ask.to, word: 'sunrise', photo: 'flash-aurora'}],
};
