// Halyard's timing: the one place where a frame number is written down. The world, the camera, the mix and the checks all read it.
// One stretch of water and one camera. Seven stretches, every boundary on a beat (15 frames), 14 bars at 120.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 12);
const {at} = G;
const carry = (what: string) => ({how: 'carry' as const, what});

const shots = {
  open: {from: 0, to: 90, events: {water: 0, flag: 6, trim: 12, bow: 22, thursday: 36, short: 46}},
  ask: {from: 90, to: 285, events: {surface: 22, wind: 28, rows: 22, maya: 90, jonas: 108, press: 150}, join: carry('the boat\'s own wake, which opens into the crew screen')},
  come: {from: 285, to: 405, events: {lift: 2, yesMaya: 20, yesJonas: 40, near: 90}, join: carry('the two chosen rows, which are now two dinghies')},
  aboard: {from: 405, to: 480, events: {maya: 3, jonas: 12, flag: 16, full: 18}, join: carry('the two marks of initials, which step across into trim and bow')},
  plan: {from: 480, to: 555, events: {surface: 2, got: [20, 32, 44], dawn: 34}, join: carry('the water under the words Full boat, which opens into the plan')},
  go: {from: 555, to: 615, events: {sails: 0, turn: 8, out: 38, knot: 39}, join: carry('the boat with its crew, which sets its sails and turns')},
  close: {from: 615, to: at(13), events: {name: 22, line: 30, price: 40}, join: carry('the boat, whose wake writes the name')},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};

/** How long things take, in frames. */
export const LONG = {mayaTag: 41, flag: 30, comb: 24, yes: 16, combOut: 78, surface: 16, sink: [168, 192], morph: 28, hop: 16, dawn: 30, patch: 20, sails: 36, planSink: 549} as const;

/** Where the boat changes what it does: [frame, degrees] and [frame, pixels a frame]. Before the first it sails straight and slow. */
export const HELM = {
  turn: [[0, 210], [547, 210], [567, 268], [592, 360], [720, 360]],
  speed: [[0, 0.7], [543, 0.7], [565, 11], [592, 30], [665, 31], [720, 24]],
} as const;

/** The camera's frames. Where it is at each of them is in Film.tsx, in the same order. */
export const CAM = [0, 34, 62, 88, 122, 146, 166, 192, 236, 258, 285, 330, 370, 398, 414, 440, 476, 500, 530, 550, 585, 620, 655, 720] as const;
