import React from 'react';
import {ease, lerp, ramp} from '../../../src/engine/motion';
import {along, morph, outline} from '../../../src/engine/shapes';
import type {Point} from '../../../src/engine/stretch';
import {railway} from '../kit';

import {T} from '../timing';
import {GAP} from './arm';

// The other lines of the railway, before there is a map. They lie across the frame under the line the dot stands on, like the strings of an
// instrument. The dot presses all of them down, and when it lets go they fly out into their places on the map. Frames are counted from the start of the
// Rail shot; the shot before it draws them too.

const E = T.rail.events;
const Y = GAP.y;
/** The dot's place in the sentence that stands on the line. */
export const PX = 1090;
/** How wide the lines are on the map, and as strings. */
export const ROAD = 46;
const THIN = 32;
const NEXT = 53;

/** The lines on the map. None of them runs through a station's name. */
export const OTHERS = [
  {c: '#21C36B', way: railway([[1980, 300], [1700, 300], [1500, 500], [760, 500], [560, 700], [-60, 700]], 90), v: 21, gap: 420, back: true},
  {c: '#3D6BFF', way: railway([[1980, 90], [1760, 90], [1760, 720], [1980, 940]], 90), v: 17, gap: 330, back: true},
  {c: '#FF7DB8', way: railway([[120, -60], [120, 420], [420, 720], [420, 1140]], 90), v: 19, gap: 360, back: false},
  {c: '#FFD23F', way: railway([[-60, 960], [900, 960], [1120, 740], [1120, 560], [1380, 300], [1380, -60]], 90), v: 24, gap: 460, back: false},
  {c: '#8C7BFF', way: railway([[760, -60], [760, 330], [970, 540], [970, 1140]], 90), v: 18, gap: 380, back: false},
];
export type Line = (typeof OTHERS)[number];

/** The words of the sentence, where each lands on the line, and when. The line gives a little under each of them. */
export const LANDS = [210, 420, 660, 1420].map((x, i) => [x, E.lands[i]] as const);
const SAG = 158;
const bell = (x: number, at: number, wide: number) => Math.exp(-(((x - at) / wide) ** 2));
/** How far the line is down at x: under each word as it lands, and under the dot when it leans on it. When the dot lets go it swings. */
export const sag = (x: number, f: number) => {
  if (f >= E.go) {
    const t = f - E.go;
    return SAG * Math.exp(-t / 5) * Math.cos((t / 6.5) * Math.PI) * bell(x, PX, lerp(430, 250, Math.min(1, t / 8)));
  }
  const words = LANDS.reduce((v, [at, t]) => v + (f < t ? 0 : 26 * Math.exp(-(f - t) / 4) * Math.cos(((f - t) / 5) * Math.PI) * bell(x, at, 190)), 0);
  return words + SAG * ramp(f, E.press - 5, E.go - 2, ease.inOut) * bell(x, PX, 430);
};
/** The line as points from x0 to x1. */
export const pulled = (f: number, x0: number, x1: number, y = Y, share = 1): Point[] => Array.from({length: 61}, (_, i) => {
  const x = lerp(x0, x1, i / 60);
  return [x, y + share * sag(x, f)];
});

const N = 120;
const PATHS = OTHERS.map((l) => along(Array.from({length: 241}, (_, i): Point => [...l.way.walk((l.way.total * i) / 240)]), N));
export const flown = (i: number) => E.go + 13 + i * 1.2;

export const Strings: React.FC<{f: number}> = ({f}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    {OTHERS.map((l, i) => {
      // they shoot out from the dot one after the other, a beat before the shot begins
      const here = T.elbow.events.strings - (T.elbow.to - T.elbow.from) - 1 + i * 1.6;
      const out = ramp(f, here, here + 9, ease.out);
      if (out <= 0 || f >= flown(i)) return null;
      const line = pulled(f, lerp(GAP.x, -60, out), lerp(GAP.x, 1980, out), Y + 62 + i * NEXT, 1 - 0.13 * (i + 1)).map(([x, y]): Point => {
        // plucked as it arrives, it rings until it is still
        const t = Math.max(0, f - here - 6);
        return [x, y + (f < here + 6 ? 0 : 1) * 19 * Math.exp(-t / 7) * Math.sin(t * 1.25 + 0.4) * Math.sin(((x + 60) / 2040) * Math.PI * (3 + (i % 3)))];
      });
      const go = f < E.go - 0.5 ? line : morph(along(l.back ? [...line].reverse() : line, N), PATHS[i], (u) => ramp(f, E.go - 0.5 + 3 * Math.abs(u - 0.5), flown(i), ease.inOut));
      return <path key={l.c} d={outline(go, false)} stroke={l.c} strokeWidth={lerp(THIN, ROAD, ramp(f, E.go, E.go + 12, ease.inOut))} />;
    })}
  </g>
);
