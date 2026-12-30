// The timing of this film: the one place where a frame number is written down. The shots animate from it, the mix places every sound on it (npm run sound), and the
// checks read it (npm run check). At 112.5 BPM a beat is 16 frames, and it halves down to one: a half is 8, a sixteenth 4. Whatever you see hit, hits on one of those: a picture changes on it, a
// thing that flies stops dead on it, and a thing that bursts out leaves on it.
import {type Timing, filmEvents, makeGrid} from '../../src/engine/grid.ts';

export const G = makeGrid(112.5, 15);
const {at, beat} = G;
const run = (n: number, from: number, step = 1) => Array.from({length: n}, (_, i) => from + i * step);

const WIND = 3 * beat; // frames the wheel turns for
/** How far the wheel has turned, 0 to 1. It starts gently, flies, and stops dead on the beat. */
export const wound = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x ** 1.9 * (1.9 - 0.9 * x));
/** The clock on the disc while the film is made: from 0:00 to the length of this film, in whole seconds. */
export const clockAt = (x: number) => Math.floor(G.seconds * wound(x));

const shots = {
  // One round thing in eight pictures by eight people, changed the way a drummer fills a bar. Somebody picks it: that is the product. Its film is dealt out as cards, and the ask for it is typed on the control.
  night: {
    from: at(1), to: at(4),
    events: {print: [0, 16, 32, 40, 48, 52, 56, 60], drag: 4 * beat, let: 4.5 * beat, crop: 5 * beat, card: [96, 97, 98, 99, 101, 102], strip: 7 * beat, key: run(18, 7.5 * beat, 2), click: 11.5 * beat},
  },
  // Play. The frame has flooded, four round pictures go by, and the last of them opens into a paper wheel. The clock of the film runs with it.
  back: {
    from: at(4), to: at(5),
    events: {sky: [0, 8, 12, 16], bloom: beat},
    join: {how: 'carry', what: 'the button and the wine round it, which has filled the frame on this beat'},
  },
  // It stops dead, and on the next beat the clock is the play button again: cut 1 is there.
  line: {from: at(5), to: at(6), events: {stop: 0, say: beat}, join: {how: 'carry', what: 'the wheel, which has just stopped, and the disc'}},
  // The first change is about movement. The rings fly past, and a disc of 1893 spins up behind the button until the beat catches it: then its couple dances. The next change is typed while they do.
  move: {
    from: at(6), to: at(8),
    events: {walk: 0, key: run(9, 4, 4), send: 3 * beat, lock: 4 * beat, ask: 6 * beat, love: run(8, 6 * beat + 4, 3)},
    join: {how: 'carry', what: 'the wheel, the disc and the control, which only opens wider'},
  },
  // The second is about sound. The dance rolls out of the frame, and a love song written as a circle rolls in after it and is played. The other song of that book is a heart: the round sheet draws itself into one, whole all the time, and it beats.
  song: {
    from: at(8), to: at(10),
    events: {roll: 0, dock: beat, bar: run(4, beat, beat), turn: 5 * beat, heart: 6 * beat, throb: 7 * beat},
    join: {how: 'carry', what: 'the disc and the dancing couple, which roll away together'},
  },
  // The third is about colour. The heart rounds itself into the moon, which comes out of the button in red, and the band of numbers closes round it.
  pink: {from: at(10), to: at(11), events: {open: 0, throb: [0, beat], key: run(8, 4, 3), part: 2 * beat}, join: {how: 'carry', what: 'the heart, which goes on beating, and the disc'}},
  // The second cut comes out from behind the first. One of them is pressed, and there is one.
  twice: {
    from: at(11), to: at(12),
    events: {split: [0, beat], reach: beat, press: 2 * beat, merge: 2 * beat, pick: run(7, 2 * beat + 3, 3), leave: 2 * beat + 5, one: 3 * beat},
    join: {how: 'carry', what: 'the moon, its band of numbers and the control'},
  },
  // The control closes on the moon that was picked, and everything the film has shown comes back to it whole, one ring on each beat: the numbers, the dance, the carved peonies, the stars. It is one machine now, and it winds itself
  // up until the day goes dark round the moon. Then, on the first beat of the bar, it stands still and the light comes out from behind the moon, through the paper: an eclipse, with the couples dancing in front of it.
  // The name is on the moon, and on the last chord the sun comes round its edge and the whole machine takes its last long turn.
  end: {
    from: at(12), to: at(16),
    events: {shut: 0, ring: [beat, 2 * beat, 3 * beat], wind: 4 * beat, dark: 6 * beat, home: 7 * beat, dawn: 8 * beat, name: 9 * beat, tag: 10 * beat, gem: 12 * beat},
    join: {how: 'carry', what: 'the moon that was picked with its band of numbers, and the control, which closes on it'},
  },
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {
  grid: G, shots,
  declared: [
    {from: 16, to: 61, why: 'a burst: eight pictures by eight people, changed in place on the beat round a disc that does not move'},
    {from: 192, to: 209, why: 'a burst: four round pictures, on the beat and between, on one slow turn that the paper wheel takes over'},
  ],
};
/** Every event as a frame of the film: E['move.send'], E['night.print.3']. The things in this film live longer than one shot. */
export const E = filmEvents(TIMING);
export {WIND};
