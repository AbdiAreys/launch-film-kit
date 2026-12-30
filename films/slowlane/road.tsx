import React from 'react';
import {clamp01, ease, lerp, rand} from '../../src/engine/motion';
import {C, PH, PW, Phone, STAYS, abs, type Stay} from './kit';

/** A road seen from above, and every car on it is somebody's phone. Lanes stand 240 apart and are counted from the middle of the frame: lane 0 is the one in the middle. */
export const LANE = 240;
export const CAR = 196; // the width of a phone on it
export const CARH = (CAR * PH) / PW;
export type See = 'old' | 'new' | 'bad';
export type Car = {lane: number; i: number; x: number; y: number; stay: Stay; d: number};

/** How far a lane has driven at frame f. Nothing jumps: the speed goes from `v` to `to` between two frames. */
export const drive = (f: number, v: number, stops: readonly (readonly [number, number, number])[] = []) => {
  let y = 0;
  let at = 0;
  let now = v;
  for (const [a, b, to] of stops) {
    if (f <= a) break;
    y += now * (a - at);
    const t = Math.min(f, b) - a;
    y += now * t + ((to - now) * t * t) / (2 * (b - a));
    at = Math.min(f, b);
    if (f < b) return y;
    now = to;
  }
  return y + now * (f - at);
};
/** No two lanes go at one speed. */
export const speed = (lane: number) => 7 + 5 * rand(lane * 3.7 + 20);
const gap = (lane: number) => 34 + 26 * rand(lane * 9.1 + 4);

/** The cars of one lane that can be seen between `top` and `bottom`. */
export const cars = (lane: number, dist: number, top: number, bottom: number, jam = 0): Car[] => {
  const pitch = CARH + gap(lane);
  // a jam: the first one stops at the top of what is seen, and the others drive up behind it
  const close = lerp(1, (CARH + 13) / pitch, jam);
  const base = 540 - CARH / 2 + (rand(lane * 5.3 + 1) - 0.5) * pitch - dist;
  const out: Car[] = [];
  for (let i = Math.ceil((top - CARH - base) / pitch); ; i++) {
    const x = 960 + lane * LANE;
    const y = top + (base + i * pitch - top) * close;
    if (y >= bottom) break;
    out.push({lane, i, x, y, stay: STAYS[(((lane * 7 + i * 5) % 18) + 18) % 18], d: Math.hypot(x - 960, y + CARH / 2 - 540)});
  }
  return out;
};

/** The paint: a broken line between two lanes, going by with the slower of them. */
export const Paint: React.FC<{x: number; dist: number; ink?: string; w?: number; top?: number; bottom?: number; long?: number}> = ({x, dist, ink = '#D9D9D2', w = 6, top = -20, bottom = 1100, long = 64}) => {
  const every = long * 2;
  const from = top - ((((dist % every) + every) % every) + 0);
  return <div style={{...abs(x - w / 2, top, w, bottom - top), overflow: 'hidden'}}><div style={{...abs(0, from - top, w, bottom - from + every), backgroundImage: `linear-gradient(to bottom, ${ink} 0 ${long}px, transparent ${long}px ${every}px)`, backgroundSize: `${w}px ${every}px`}} /></div>;
};

/** Lanes of phones. `clear` leaves out the lanes in the middle, where the words stand. */
export const Road: React.FC<{f: number; lanes: number[]; dist: (lane: number) => number; see: (c: Car) => See; jam?: number; top?: number; bottom?: number; ink?: string; wait?: (c: Car) => number; fade?: (c: Car) => number; lines?: boolean; own?: (c: Car) => Stay | null}> = ({f, lanes, dist, see, jam = 0, top = 0, bottom = 1080, ink, wait, fade, lines = true, own}) => (
  <>
    {lines && lanes.map((l) => <Paint key={`p${l}`} x={960 + (l + (l < 0 ? 0.5 : -0.5)) * LANE} dist={dist(l) * 0.8} ink={ink} top={top - 20} bottom={bottom + 20} />)}
    {lanes.flatMap((l) => cars(l, dist(l), top, bottom, jam)).map((c) => {
      // everybody looks on, at a time of their own
      const every = 80 + ((((c.i * 29 + c.lane * 11) % 5) + 5) % 5) * 14;
      const x = f + ((((c.i * 47 + c.lane * 31) % every) + every) % every);
      const k = Math.floor(x / every);
      const pick = (n: number) => STAYS[(((c.lane * 7 + c.i * 5 + n * 5) % 18) + 18) % 18];
      const what = see(c);
      const mine = own?.(c);
      const next = what === 'old' ? ease.inOut(clamp01((x % every) / 12 - (every - 12) / 12)) : 0;
      return <Phone key={`${c.lane}:${c.i}`} stay={mine ?? (what === 'old' ? pick(k) : c.stay)} then={pick(k + 1)} next={mine ? 0 : next} see={what} h={CARH} wait={wait?.(c) ?? 0} style={{left: c.x - CAR / 2, top: c.y, opacity: fade?.(c) ?? 1}} />;
    })}
  </>
);

/** Yellow paint with the black dashes of the mark, as wide as you like: the lane this film is about. */
export const Lane: React.FC<{x: number; w: number; dist: number; top?: number; h?: number; dash?: number; long?: number}> = ({x, w, dist, top = 0, h = 1080, dash = 0, long = 120}) => (
  <div style={{...abs(x - w / 2, top, w, h), background: C.lane, overflow: 'hidden'}}>
    {dash > 0 && <Paint x={w / 2} dist={dist} ink={C.ink} w={dash} long={long} top={0} bottom={h} />}
  </div>
);
