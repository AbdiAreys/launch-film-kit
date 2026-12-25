// Every frame number of the film. 17.6 seconds, eleven bars at 150.
//
// 150 because of the watch: it ticks five times a second, which is every sixth frame, which is an eighth note. When the watch runs, it is the
// band's clock. The first three parts are set down on beats (12 frames), the rest on sixteenths (3), and they go home on eighths (6), so the
// hands play the tune.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(150, 11);
const {at} = G;
const carry = (what: string) => ({how: 'carry' as const, what});

const shots = {
  stop: {from: at(1), to: at(3), events: {tick: 0, stops: 24}},
  apart: {from: at(3), to: at(5), events: {down: 0, second: 12, third: 24, kept: 32, settled: 75}, join: carry('the first screw: the camera goes with it from the watch to the mat')},
  back: {from: at(5), to: at(8), events: {home: 24, train: 60}, join: carry('the parts where the mat kept them')},
  left: {from: at(8), to: at(10), events: {whole: 0, flip: 18, dive: 27, grip: 52, seat: 80, turn: 82}, join: carry('one outline the mat did not wipe')},
  runs: {from: at(10), to: at(11) + G.bar, events: {tick: 0, wipe: 1, name: 30}, join: carry('the last screw lands and the watch starts')},
} satisfies Timing['shots'];
export const TIMING: Timing = {grid: G, shots};

type Shots = typeof shots;
/** An event as a frame of the film. The film is one place, so everything reads one clock. */
const on = <S extends keyof Shots>(shot: S, event: keyof Shots[S]['events']) => shots[shot].from + (shots[shot].events as Record<keyof Shots[S]['events'], number>)[event];

/** One tick of a watch that beats 18,000 times an hour. */
export const TICK = 6;

export const E = {
  stops: on('stop', 'stops'),
  /** The first part touches the mat. The first `slow` parts are seen from close by, a beat apart, and the rest rain down. */
  down: on('apart', 'down'),
  slow: 3,
  everySlow: on('apart', 'second') - on('apart', 'down'),
  everyDown: 3,
  kept: on('apart', 'kept'),
  /** The first part is home in the watch, and the time from one to the next: two beats while the mat draws the way, then an eighth. */
  home: on('back', 'home'),
  ways: 2,
  everyWay: 2 * G.beat,
  everyHome: TICK,
  flip: on('left', 'flip'),
  grip: on('left', 'grip'),
  seat: on('left', 'seat'),
  turn: on('left', 'turn'),
  runs: on('runs', 'tick'),
  wipe: on('runs', 'wipe'),
  name: on('runs', 'name'),
};

/** How long a part is in the air (the first one is followed, so it takes longer), how long the mat takes to draw round it, how long the way home
 * takes to draw, and how long one letter does and how soon the next one begins. */
export const LONG = {out: 16, first: 22, home: 20, draw: 9, drawSlow: 14, way: 7, flip: 22, wipe: 30, turn: 14, letter: 10, nextLetter: 0.75, unwrite: 9};

/** Longer than the film: print that stays. */
const NEVER = 1e6;
/** What the mat writes, and when: [first letter, when it takes the line back]. */
export const PRINT = {
  stopped: [E.stops + 7, E.down - 20],
  job: [E.kept - 6, NEVER],
  kept: [E.kept, at(5) - 9],
  next: [at(5) - 6, at(6) + 10],
  looks: [at(7) + 26, E.grip - 12],
  left: [E.flip + 4, E.grip + 20],
  name: [E.name, NEVER],
  line: [E.name + 10, NEVER],
  what: [E.name + 16, NEVER],
} as const;

/** The camera's journeys: [leaves, lands]. */
export const CAMERA = {
  stopped: [E.stops + 3, E.stops + 23],
  first: [E.down - 20, E.down + 3],
  back: [E.down + 2 * G.beat - 2, E.down + 2 * G.beat + 28],
  mid: [at(5) - 6, at(5) + 16],
  train: [at(6) + 1, at(6) + 24],
  whole: [at(7) + 19, at(7) + 46],
  dive: [E.flip + 9, E.flip + 31],
  carry: [E.grip + 4, E.seat],
  end: [E.runs + 8, E.runs + 38],
} as const;

/** The tweezers: they leave the bench, close, let go, draw back and lie down again. */
export const TWEEZERS = {leave: E.flip + 6, there: E.grip - 4, close: E.grip, open: E.seat, clear: E.seat + 12, bench: E.runs + 36} as const;
