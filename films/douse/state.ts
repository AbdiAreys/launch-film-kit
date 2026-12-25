// What is true on each frame: how hard the phone pulls, where the camera is, where the lid is. One place, so that nothing disagrees.
import {type View, visits} from '../../src/engine/place.ts';
import {clamp01, ease, keyed, lerp, ramp} from '../../src/engine/motion.ts';
import type {Bend} from './bend.ts';
import {LEFT, LID, PHONE, SEE, TYPE} from './place.ts';
import {BUZZES, SHUT, T} from './timing.ts';

const [read, pull, quiet, turn] = [T.read, T.pull, T.quiet, T.turn];
/** how far down the table is after each buzz. It never rests: between two buzzes it goes on sinking, slowly */
const DEEP = [0.5, 0.85, 1.15, 1.5, 1.9, 2.3, 2.65];
const SINK = BUZZES.flatMap((b, i) => {
  const next = BUZZES[i + 1] ?? pull.from + pull.events.tip;
  return [[b, i ? DEEP[i - 1] + 0.1 : 0], [b + 11, DEEP[i], ease.arrive], [next, DEEP[i] + 0.1, ease.linear]] as [number, number, ((t: number) => number)?][];
}).filter(([f], i, all) => i === 0 || f > all[i - 1][0]);

export const FLAT = SHUT + 24;
export const pullAt = (f: number) =>
  f < SHUT ? keyed(f, [...SINK, [SHUT, 3.7, ease.in]]) : 3.7 * (1 - ramp(f, SHUT, FLAT, ease.arrive));

export const bendAt = (f: number): Bend => ({
  at: PHONE,
  pull: pullAt(f),
  wide: 330 + 45 * Math.min(3.6, pullAt(f)),
  rings: f < SHUT ? BUZZES.map((b) => f - b) : [],
});

/** 1 while the phone shakes */
export const shakes = (f: number) => Math.max(0, ...BUZZES.map((b) => (f >= b && f < b + 10 ? 1 - ((f - b) / 10) ** 3 : 0)));
/** the light of the phone. It comes on with the first buzz, jumps with every one, and the lid shuts it in */
export const lit = (f: number) => (f >= SHUT ? 0 : ramp(f, BUZZES[0] - 1, BUZZES[0] + 3) * (0.62 + 0.38 * Math.max(0, ...BUZZES.map((b) => (f >= b ? Math.exp(-(f - b) / 14) : 0)))));

const {line, table, sunk, page, name} = SEE;
export const eyeAt = (f: number): View =>
  visits(f, line, [
    [read.from + read.events.back, pull.from + 24, table, ease.inOut],
    [pull.from + pull.events.buzz[2], SHUT, sunk, ease.sway],
    [SHUT + 2, SHUT + 40, page, ease.travel],
    [turn.from - 4, turn.from + turn.events.name, name, ease.inOut],
  ]);

export type Pose = {x: number; y: number; turn: number; size: number; high: number};
/** The lid is the heaviest thing here. It holds out longest, and then it is pulled in by the very thing it is for. */
export const lidAt = (f: number): Pose => {
  const tip = pull.from + pull.events.tip;
  const slip = 0.13 * clamp01((pullAt(f) - 1.4) / 1.6) ** 2;
  const go = f < tip ? slip : lerp(slip, 1, ramp(f, tip, SHUT, (t) => t ** 2.3));
  const over = Math.sin(Math.PI * clamp01((go - 0.42) / 0.58)); // up over the edge of the phone, and down
  const thrum = f - quiet.from - quiet.events.thrum;
  const tremble = thrum >= 0 && thrum < 11 ? 1.2 * Math.sin(thrum * 2.6) * (1 - thrum / 11) : 0;
  return {
    x: lerp(LID.x, PHONE.x, go) + tremble,
    y: lerp(LID.y, PHONE.y, go) - 30 * Math.sin(Math.PI * go),
    turn: lerp(LID.turn, PHONE.turn, go ** 1.5),
    size: 1 + 0.07 * over,
    high: over,
  };
};
/** Where the film moves fast enough for an open shutter, and how many moments are drawn for one frame there. */
export const moments = (f: number) => {
  if (f >= SHUT && f < SHUT + 9) return 16;
  if (f >= SHUT - 16 && f < SHUT + 30) return 8;
  if (f >= read.from + read.events.back && f < pull.from + 24) return 4;
  if (f >= pull.from + pull.events.leave && f < SHUT + 42) return 6;
  if (f >= turn.from - 4 && f < turn.from + turn.events.name + 4) return 8;
  return BUZZES.some((b) => f >= b && f < b + 6) ? 8 : BUZZES.some((b) => f >= b && f < b + 12) ? 4 : 1;
};
/** While only letters are fast, the table under them is painted once for a frame and not for every moment. It is the slow part. */
export const slowTable = (f: number) => f >= pull.from + pull.events.leave && f < SHUT - 16 && !BUZZES.some((b) => f >= b && f < b + 12);
/** how much of the steam over the tea one sees: it was there all the time, and nobody looked */
export const steamAt = (f: number) => ramp(f, SHUT + 14, SHUT + 60, ease.sway);
/** Where somebody is reading now, and how much. It has weight, as the phone had: the line gives a little under it. Two lines, and then the page is turned. */
export const gazeAt = (f: number) => {
  const [from, to] = [quiet.from + quiet.events.read - 2, turn.from];
  const each = (to - from) / 2;
  const i = Math.min(1, Math.max(0, Math.floor((f - from) / each)));
  const along = (f - from - i * each) / each; // over the line, and quickly back to the next one
  const next = i ? 0 : ramp(along, 0.84, 1, ease.inOut);
  const wide = 356;
  return {
    x: LEFT + wide * (next ? lerp(0.97, 0.04, next) : lerp(0.04, 0.97, clamp01(along / 0.84))),
    y: TYPE.first - 6 + TYPE.line * (i + next),
    much: ramp(f, from - 4, from + 8, ease.sway) * (1 - ramp(f, to - 9, to - 1, ease.sway)),
  };
};
