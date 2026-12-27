// The timing of this film: the one place where a frame number is written down. The shots animate from it, the mix places every sound on it (npm run sound), and the
// checks read it (npm run check). At 150 BPM a beat is 12 frames, and every cut sits on one.
import {type Timing, filmEvents, makeGrid} from '../../src/engine/grid.ts';

export const G = makeGrid(150, 7);
const {at} = G;
const run = (n: number, from: number, step = 1) => Array.from({length: n}, (_, i) => from + i * step);

const WIND = 31; // frames the wheel turns for
/** How far the wheel has turned, 0 to 1. It starts gently, flies, and stops dead on the beat. */
export const wound = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x ** 1.9 * (1.9 - 0.9 * x));
/** The clock on the disc while the film is made: from 0:00 to the length of this film, in whole seconds. */
export const clockAt = (x: number) => Math.floor(G.seconds * wound(x));

const shots = {
  // One moon through six nights by six people. Somebody picks it: that is the product. Its film is dealt out as cards, and the ask for it is typed on the control.
  night: {
    from: at(1), to: at(2, 3),
    events: {print: [0, 6, 12, 15, 18, 24], drag: 27, let: 38, card: [49, 50, 52, 53, 55, 56], strip: 52, key: run(14, 59), click: 83},
  },
  // Play. The frame floods, a picture every four frames, and the last of them is a paper wheel. The clock of the film runs with it.
  back: {
    from: at(2, 3), to: at(4),
    events: {flood: 0, sky: run(5, 10, 4), bloom: 29},
    join: {how: 'carry', what: 'the button and everything round it: the press happens on the last frame of the shot before'},
  },
  // It stops dead, and the clock is the play button again: cut 1 is there. Then the rings fly past, and the next thing is asked.
  line: {from: at(4), to: at(5), events: {stop: 0, say: 2, open: 28, walk: 30, key: run(12, 34)}, join: {how: 'carry', what: 'the wheel, which has just stopped, and the disc'}},
  // The second cut comes out from behind the first. One of them is pressed, and there is one.
  twice: {
    from: at(5), to: at(6, 1),
    events: {split: [0, 6], reach: 12, press: 24, merge: 25, pick: run(7, 27), leave: 28, one: 36},
    join: {how: 'carry', what: 'the moon, its band of numbers and the control'},
  },
  // The moon becomes the button again, and every picture of the film comes out from behind it.
  end: {from: at(6, 1), to: at(8), events: {shrink: 0, card: run(10, 3, 1), name: 12, tag: 16, land: 24}, join: {how: 'carry', what: 'the moon, which shrinks into the button, and the control'}},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {
  grid: G, shots,
  declared: [
    {from: 6, to: 25, why: 'a burst: six moons by six people, changed in place on the beat round a disc that does not move'},
    {from: 94, to: 111, why: 'a burst: five skies, four frames each, on one slow turn that the paper wheel takes over'},
  ],
};
/** Every event as a frame of the film: E['line.open'], E['night.print.3']. The things in this film live longer than one shot. */
export const E = filmEvents(TIMING);
export {WIND};
