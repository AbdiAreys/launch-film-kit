import React from 'react';
import {AbsoluteFill, interpolateColors} from 'remotion';
import {clock, lerp, ramp, wave} from '../../src/engine/motion';
import type {TypeStyle} from '../../src/engine/type';
import {C, H, SAY, SAY_TRACK, W} from './theme';
import {G, T} from './timing';

// The things of this film: the product's one round button, as many times as there are jobs. All of them take `t`, the frame of the film, because they live longer than one shot.
// The jobs, the places and the words are stand-ins. Make yours from the one part of your product that acts, the way docs/pictures/kinetic.md says, and nothing here is left.

/** Gets going, flies, and stops dead: for everything that has to land on a beat. */
export const strike = (x: number) => x ** 1.9 * (1.9 - 0.9 * x);
/** Leaves fast and settles in its place. */
export const land = (x: number) => 1 - (1 - x) ** 4;

export const say = (size: number, o: Partial<TypeStyle> = {}): TypeStyle => ({family: SAY, size, weight: 500, tracking: SAY_TRACK, color: C.cloud, ...o});

/** The button that somebody presses: where it is born, where it stands while they ask, and that is where the sun stands in the picture of the flash. */
export const HOME = {x: W / 2, y: H / 2, r: 240};
export const SUN = {x: 785, y: 330, r: 179};
export const PRESS = T.ask.from + T.ask.events.press;

type Place = {x: number; y: number; r: number};
const MANY = 41;
const loop = (v: number, n: number) => ((v % n) + n) % n;
const beats = (t: number, every: number, late = 0) => clock(t, G.beat, every, late);

/** Lanes of large and small ones, each going its own way: `at` is where the lane is, `n` how many are in it, `every` its clock. A lane is as long as what is in it, so nobody is seen to jump back. */
type Lane = {at: number; r: number; n: number; every: number};
const lanes = (across: boolean, list: readonly Lane[]) => (t: number, i: number): Place => {
  let k = 0;
  while (i >= list[k].n) i -= list[k++].n;
  const {at, r, n, every} = list[k];
  const on = loop((i + 0.5 * beats(t, every)) * 2.3 * r, 2.3 * r * n) - 1.2 * r;
  return across ? {x: on, y: at, r} : {x: at, y: on, r};
};
/** Rings round a point, one against the next. The last one is near us, and larger than the frame. */
const rings = (at: {x: number; y: number}, list: readonly Lane[]) => (t: number, i: number): Place => {
  let k = 0;
  while (i >= list[k].n) i -= list[k++].n;
  const a = ((i + 0.5 * beats(t, list[k].every)) / list[k].n) * 2 * Math.PI;
  return {x: at.x + list[k].at * Math.cos(a), y: at.y + list[k].at * Math.sin(a), r: list[k].r};
};
const ROUND = [{at: 420, r: 94, n: 12, every: 1}, {at: 690, r: 104, n: 19, every: -0.5}, {at: 1080, r: 230, n: 10, every: 1}];

/** The ways they stand. None holds longer than two seconds, and in each of them neighbours go against each other. The change runs out from (x, y): the nearest goes first. */
const WAYS: {at: number; x: number; y: number; way: (t: number, i: number) => Place}[] = [
  {at: 0, x: 0, y: 0, way: lanes(true, [{at: 70, r: 96, n: 10, every: 1}, {at: 390, r: 204, n: 6, every: -1}, {at: 684, r: 70, n: 18, every: 0.5}, {at: 936, r: 162, n: 7, every: -0.5}])},
  {at: T.many.from + T.many.events.ring, ...HOME, way: rings(HOME, ROUND)},
  {at: T.ask.from, ...HOME, way: lanes(true, [{at: 64, r: 60, n: 19, every: -0.5}, {at: 690, r: 138, n: 9, every: 1}, {at: 958, r: 104, n: 13, every: -0.5}])},
  ...Array.from({length: Math.round((T.done.to - T.done.from) / G.bar)}, (_, n) => ({
    at: T.done.from + n * G.bar + (n ? 0 : 5),
    ...SUN,
    way: n % 2
      ? lanes(false, [{at: 130, r: 200, n: 5, every: 1}, {at: 466, r: 112, n: 8, every: -0.5}, {at: 790, r: 184, n: 5, every: -1}, {at: 1086, r: 90, n: 10, every: 0.5}, {at: 1404, r: 200, n: 5, every: 1}, {at: 1742, r: 112, n: 8, every: -0.5}])
      : rings(SUN, [{at: 330, r: 82, n: 11, every: 1}, {at: 640, r: 150, n: 12, every: -1}, {at: 1130, r: 178, n: 18, every: 1}]),
  })),
  {at: T.end.from, ...HOME, way: rings(HOME, ROUND)},
];
const LEAD = 9; // a change starts before its beat, so that the crowd lands on it

/** What they wear. The next coat runs out from the button with the ground. */
const COATS = [
  {at: 0, ...HOME, disc: C.cloud, mark: C.night},
  {at: T.ask.from, ...HOME, disc: C.night, mark: C.sea},
  {at: T.done.from, ...SUN, disc: C.cloud, mark: C.night},
];

/** All the jobs, on one drawing. Each arrow goes round by its own clock until the press reaches it. From then on it points up. */
export const Jobs: React.FC<{t: number}> = ({t}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: MANY}, (_, i) => {
      let p = WAYS[0].way(t, i);
      for (const {at, x, y, way} of WAYS.slice(1)) {
        const go = wave(t, at - LEAD, Math.hypot(p.x - x, p.y - y), {spread: 7, take: 15, e: strike});
        if (go <= 0) continue;
        const q = way(t, i);
        p = {x: lerp(p.x, q.x, go), y: lerp(p.y, q.y, go), r: lerp(p.r, q.r, go)};
      }
      let {disc, mark} = COATS[0];
      for (const c of COATS.slice(1)) {
        const on = wave(t, c.at, Math.hypot(p.x - c.x, p.y - c.y), {spread: 11, take: 3});
        if (on > 0) [disc, mark] = [interpolateColors(on, [0, 1], [disc, c.disc]), interpolateColors(on, [0, 1], [mark, c.mark])];
      }
      const done = wave(t, T.done.from, Math.hypot(p.x - SUN.x, p.y - SUN.y), {spread: 22, take: 12, e: land});
      const turn = 90 * beats(t, i % 3 ? (i % 2 ? 1 : -2) : -1, (i % 4) / 4);
      return (
        <g key={i} transform={`translate(${p.x} ${p.y}) scale(${(p.r / 100) * (1 + 0.14 * Math.sin(Math.PI * done))})`}>
          <circle r={100} fill={disc} />
          <Arrow turn={lerp(turn, 360 * Math.round(turn / 360), done)} ink={mark} />
        </g>
      );
    })}
  </svg>
);

const Arrow: React.FC<{turn?: number; ink: string}> = ({turn = 0, ink}) => (
  <path transform={`rotate(${turn})`} d="M0 46V-46M-34 -12L0 -46L34 -12" fill="none" stroke={ink} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
);

/** The one that is picked. */
export const Button: React.FC<Place & {press?: number; turn?: number; bare?: boolean}> = ({x, y, r, press = 0, turn = 0, bare}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(${x} ${y}) scale(${(r / 100) * (1 - 0.12 * press)})`}><circle r={100} fill={C.sun} />{!bare && <Arrow turn={turn} ink={C.night} />}</g>
  </svg>
);

/** The ground runs out of the button, and is the next colour from then on. */
const GROUNDS = [{at: T.ask.from, ...HOME, color: C.sea}, {at: T.done.from, ...SUN, color: C.sun}, {at: T.end.from, ...HOME, color: C.sea}];
export const Ground: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
  <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {GROUNDS.map(({at, x, y, r, color}) => t > at - 1 && <circle key={at} cx={x} cy={y} r={r + 2000 * ramp(t, at - 1, at + 11, (u) => u ** 1.5)} fill={color} />)}
    </svg>
    {children}
  </AbsoluteFill>
);
