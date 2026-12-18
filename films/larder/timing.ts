// Larder's timing: the one place where a frame number is written down. The shots animate from it, the mix places every
// sound on it (npm run sound), and the checks read it (npm run check). 90 BPM: a beat is 20 frames, a bar 80.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(90, 12);
const {at} = G;

export const STAMP_TEXTS = ['½ LEMON', '3 EGGS', '1 SPINACH LEAF', 'SOME RICE'] as const;
export const STAMP_ROTS = [-3, 2, -2, 3] as const;

export const APP_ITEMS = [
  {key: 'lemon', name: '½ lemon'},
  {key: 'eggs', name: '3 eggs'},
  {key: 'spinach', name: '1 spinach leaf'},
  {key: 'rice', name: 'some rice'},
] as const;

export const RECIPE_STEPS = ['1  Fry the rice hot and dry', '2  Push aside, scramble the eggs', '3  Spinach in, lemon over, done'] as const;

const shots = {
  // 1. What is already in the kitchen: four photos, four stamps, then all four at once and the question.
  leftovers: {from: at(1), to: at(4), events: {cut: [0, 40, 80, 120], stamp: [3, 43, 83, 123], grid: 160, ask: 184}},
  // 2. The app: four boxes tick, the list slides away and the recipe lands, then its three steps.
  // The camera dives into the oat band behind "Dinner?" until oat fills the frame; the app opens on the same oat.
  app: {
    from: at(4),
    to: at(8),
    events: {check: [20, 40, 60, 80], match: 120, step: [180, 200, 220]},
    join: {how: 'zoom', at: [0.2, 0.5], to: [0.5, 0.5], amount: 120, frames: 12},
  },
  // 3. The board: four tiles snap into a 2x2 grid, one a beat, and the extras slide away.
  // A whip left takes the app into the real board.
  board: {from: at(8), to: at(11), events: {snap: [40, 80, 120, 160], clear: 190}, join: {how: 'whip', dir: 'left'}},
  // 4. The name and the line; the last shot holds to the end of the film.
  // The camera finishes pulling back: the end card starts at 112% and settles to rest around the name.
  end: {
    from: at(11),
    to: G.total,
    events: {word: 0, line: 40},
    join: {how: 'pull', amount: 0.12},
  },
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};
