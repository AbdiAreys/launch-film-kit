import {makeGrid, type ShotTiming, type Timing} from '../../src/engine/grid.ts';

// Two clocks. The shots were drawn at 112.5 BPM, a beat of 16 frames and a sixteenth of 4, and they still read that clock: T is in drawn frames.
// The music is techno, a beat of 14 frames (128.57 BPM), so the whole film plays 8/7 as fast (Film.tsx) and TIMING is what plays: the sound and the checks read it.
// Shots tile the film; events count from the start of their shot.
const DRAWN = makeGrid(112.5, 22);
export const GRID = makeGrid(1800 / 14, 22);
export const SPEED = DRAWN.beat / GRID.beat;
const at = DRAWN.at;
const B = DRAWN.beat;

export const T = {
  ask: {
    from: at(1), to: at(3),
    events: {shrink: 0, type: 12, second: 40, send: 68, press: 72, eat: 76, says: 82, work: [88, 96, 104, 112]},
  },
  grey: {
    from: at(3), to: at(5), join: {how: 'carry', what: 'the mark in front of the last file is the knob inside the screenshot'},
    events: {open: 0, drag: 14, wake: 48, slide: 56, apart: 64, says: 70, fold: 112},
  },
  elbow: {
    from: at(5), to: at(7), join: {how: 'carry', what: 'the slider has folded at its knob and is an arm'},
    events: {folds: [0, 4, 8, 11], roll: 12, grip: 22, real: 26, swing: 36, letters: [44, 48, 52, 56], place: 72, open: 74, line: 100, strings: 103, dark: 107},
  },
  rail: {
    from: at(7), to: at(9, 2), join: {how: 'carry', what: 'a line has shot out of the dot, and the dark has opened along it'},
    events: {ask: 0, lands: [3, 6, 9, 13], press: 18, go: 32, stops: [48, 64, 80], word: 84, second: 112, curl: 144},
  },
  nod: {
    from: at(9, 2), to: at(12), join: {how: 'carry', what: 'the line of the name has run on and closed round the dot: it is a switch, and the switch puts the light on'},
    events: {light: 3, row: 11, flips: [32, 48], pours: [24, 35, 51], many: 70, waves: [72, 86], word: 100, nods: [112, 128], alone: 142},
  },
  table: {
    from: at(12), to: at(14), join: {how: 'carry', what: 'only the o of the name is still lit, and it is the o of the next word, with the dot in it'},
    // a word on each hit; then the run is run.json, note by note: the dot is on each key when it sounds
    events: {play: 0, beats: [16, 28, 40, 52], swell: 64, run: [64, 76, 88, 96, 104, 108, 112, 116], stop: 120},
  },
  // a hard cut on the last hit: the keyboard is gone with the music, and only the dot is left, the last minute of a night
  days: {
    from: at(14), to: at(17), join: {how: 'carry', what: 'the dot stays where the last note left it, and everything round it is gone'},
    events: {fall: 0, count: 8, named: [10, 28, 54, 68, 100], says: 18, last: 112, give: 124, dawn: 137},
  },
  all: {
    from: at(17), to: at(20), join: {how: 'carry', what: 'the day is the sun, and the sun is the hub of an engine'},
    events: {hit: 0, flash: [8, 16, 24, 32, 36, 40, 44, 48, 52, 56, 60], four: 64, sixteen: 96, line: 116, gather: 164, swell: 172, whole: 184},
  },
  name: {
    from: at(20), to: at(23), join: {how: 'carry', what: 'sixteen dots have run into one as large as the frame, and it closes to the button'},
    // pressed, it plays the whole film behind the name, a place on every sixteenth; at the end it opens to the first frame
    events: {one: 4, roll: 14, stop: 46, press: 64, plays: [64, 68, 72, 76, 80, 84, 88, 92], rest: 96, line: 98, clone: 108, free: 124, last: 128, again: 177},
  },
} as const satisfies Record<string, ShotTiming>;

export type ShotId = keyof typeof T;
const shots = Object.entries<ShotTiming>(T);
const played = (from: number, x: number) => Math.round((from + x) / SPEED) - Math.round(from / SPEED);
/** The shots as they were drawn, for the edit; Film.tsx runs it at SPEED. */
export const AS_DRAWN: Timing = {grid: DRAWN, shots: T};
export const TIMING: Timing = {
  grid: GRID,
  shots: Object.fromEntries(shots.map(([id, s]) => [id, {
    ...s,
    from: Math.round(s.from / SPEED),
    to: Math.round(s.to / SPEED),
    events: Object.fromEntries(Object.entries(s.events).map(([name, v]) => [name, typeof v === 'number' ? played(s.from, v) : v.map((x) => played(s.from, x))])),
  }])),
};
