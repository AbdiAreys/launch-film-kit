// Cairn's timing: the one place where a frame number is written down. The shots animate from it, the mix places every
// sound on it (npm run sound), and the checks read it (npm run check). 100 BPM: a beat is 18 frames, a bar 72.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(100, 21);
const {at} = G;

/** The question, typed. One frame per character, with a breath where a person would take one. */
export const QUESTION = 'Why did we drop the annual plan?';
const KEYS = (() => {
  const out: number[] = [];
  let f = 20;
  // uneven on purpose: bursts inside words, a beat of thought between them
  const step = [2, 2, 3, 2, 3, 2, 2, 3];
  [...QUESTION].forEach((ch, i) => {
    out.push(f);
    f += step[(i * 5) % step.length] + (ch === ' ' ? 1 : 0);
  });
  return out;
})();

const shots = {
  // 1. The problem
  hook: {from: at(1), to: at(2), events: {land: [6, 15, 24, 33]}},
  nobody: {from: at(2), to: at(2, 3), events: {land: [4, 22], fall: 47}},
  flash: {from: at(2, 3), to: at(3), events: {hit: 5}},
  // 2. The mark (the music drops on bar 3)
  stack: {from: at(3), to: at(5), events: {stone: [5, 23, 41], word: 48, glide: 90, line: 106}},
  // 3. The fog, and the question
  fog: {from: at(5), to: at(6), events: {msg: [2, 18, 36, 54]}},
  ask: {from: at(6), to: at(8), events: {click: 8, keys: KEYS, enter: 108, found: [114, 121, 128]}},
  // 4. The work nobody sees
  table: {from: at(8), to: at(10), events: {cards: 4, stone: [36, 54, 72], wind: 92, label: [110, 116, 122]}},
  pages: {from: at(10), to: at(11), events: {mark: [5, 23, 41, 59]}},
  blaze: {from: at(11), to: at(12), events: {stroke: [18, 28, 38], word: 54}},
  // 5. The answer
  receipt: {from: at(12), to: at(13), events: {settle: 8}},
  answer: {from: at(13), to: at(15), events: {tick: [18, 36, 54], scroll: 74, revisit: 90}},
  inline: {from: at(15), to: at(16), events: {asked: 4, doc: 20, chat: 38}},
  // 6. Who it is for: someone new, and the trail they can follow
  person: {from: at(16), to: at(17), events: {day: 4, why: 36}},
  trail: {from: at(17), to: at(19), events: {pass: [0, 18, 36, 54], arrive: 72, line: [90, 95, 99, 104]}},
  // 7. The character, and the sign-off
  settled: {from: at(19), to: at(20), events: {hop: 8, land: 20, wobble: [27, 34, 40], lock: 48}},
  sign: {from: at(20), to: at(22), events: {slip: 10, word: 16, glide: 24, dot: 44, tag: 54, url: 66}},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};
