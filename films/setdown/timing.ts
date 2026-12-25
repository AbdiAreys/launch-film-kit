// Every frame number of the film. 17.6 seconds, eleven bars at 150.
//
// 150 because of the watch: it ticks five times a second, which is every sixth frame, which is an eighth note. When the watch runs, it is the
// band's clock. Parts are set down on sixteenths (3 frames) and go home on eighths (6 frames), so the hands play the tune.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(150, 11);
const {at} = G;
const carry = (what: string) => ({how: 'carry' as const, what});

const shots = {
  stop: {from: at(1), to: at(2), events: {tick: 0, stops: 36}},
  apart: {from: at(2), to: at(5), events: {down: 24, kept: 48, settled: 78}, join: carry('the stopped watch: the camera draws back and it comes apart')},
  back: {from: at(5), to: at(8), events: {home: 36, train: 60, whole: 138}, join: carry('the parts where the mat kept them')},
  left: {from: at(8), to: at(10), events: {flip: 18, dive: 27, grip: 52, seat: 80, turn: 82}, join: carry('one outline the mat did not wipe')},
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
  /** The first part touches the mat, and the time from one to the next. */
  down: on('apart', 'down'),
  everyDown: 3,
  kept: on('apart', 'kept'),
  /** The first part is home in the watch, and the time from one to the next. */
  home: on('back', 'home'),
  everyHome: TICK,
  flip: on('left', 'flip'),
  grip: on('left', 'grip'),
  seat: on('left', 'seat'),
  turn: on('left', 'turn'),
  runs: on('runs', 'tick'),
  wipe: on('runs', 'wipe'),
  name: on('runs', 'name'),
};

/** How long a part is in the air, how long the mat takes to draw round it, and how early the way home is drawn. */
export const LONG = {out: 16, home: 20, draw: 7, way: 9, flip: 22, wipe: 30, turn: 14, word: 6, nextWord: 3};

/** Longer than the film: print that stays. */
const NEVER = 1e6;
/** What the mat prints, and when: [first word, start of the wipe]. */
export const PRINT = {
  stopped: [2, at(2) - 1],
  job: [E.down - 8, NEVER],
  kept: [E.kept, at(5) - 16],
  next: [at(5) - 8, at(7) - 4],
  looks: [E.home + 17 * TICK - 8, E.grip - 12],
  left: [E.flip + 4, E.grip + 20],
  name: [E.name, NEVER],
  line: [E.name + 10, NEVER],
  what: [E.name + 18, NEVER],
} as const;

/** The camera's journeys: [leaves, lands]. */
export const CAMERA = {
  back: [at(2) + 6, at(2) + 40],
  mid: [at(5) - 2, at(5) + 21],
  train: [at(6) - 6, at(6) + 17],
  whole: [at(7) + 16, at(7) + 43],
  dive: [E.flip + 9, E.flip + 31],
  carry: [E.grip + 4, E.seat],
  end: [E.runs + 8, E.runs + 38],
} as const;

/** The tweezers: they leave the bench, close, let go, draw back and lie down again. */
export const TWEEZERS = {leave: E.flip + 6, there: E.grip - 4, close: E.grip, open: E.seat, clear: E.seat + 12, bench: E.runs + 36} as const;
