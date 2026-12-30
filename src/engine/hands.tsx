import React from 'react';
import {go} from './flow';
import {clamp01, lerp, press} from './motion';

// Hands that are somebody, and never jerk. Each one has a temper, and the temper decides how it goes: how quickly, how round its way is, how far it leans.
// The rest of a character is what it does: it stops short, thinks again, drags a thing, comes late. It is not in shaking, jumping or shooting past the place.
// films/sayso is made of four of them.

/** `w` quickness, as in flow: 0.42 is the most that still looks smooth over a long way. `bow`: how round the way is (minus is the other side). `lean`: how much it leans into its way. */
export type Temper = {w: number; bow: number; lean: number};
export const TEMPER = {
  /** First to be there. */
  eager: {w: 0.4, bow: 0.07, lean: 1},
  /** In a straight line, slowly, and exactly there. */
  heavy: {w: 0.3, bow: 0, lean: 0.5},
  /** Never straight. */
  dreamy: {w: 0.28, bow: 0.24, lean: 1},
  /** It would rather not: let it stop halfway once. */
  shy: {w: 0.34, bow: -0.12, lean: 0.8},
} satisfies Record<string, Temper>;

/** Where it goes, and the frame on which it is fastest on its way there. The last part changes its temper for this one way. */
export type Way = readonly [at: number, x: number, y: number, as?: Partial<Temper>];
/** While it holds a thing it is where the thing is. It takes hold and lets go in SOFT frames, so end its way near the thing. */
export type Hold = {from: number; to: number; at: (f: number) => readonly [number, number]};
type Point = [number, number];
const SOFT = 9;
const even = (p: number) => { const k = clamp01(p); return k * k * k * (k * (6 * k - 15) + 10); };

const where = (f: number, ways: readonly Way[], t: Temper, holds: readonly Hold[]): Point => {
  let [, x, y] = ways[0];
  for (let i = 1; i < ways.length; i++) {
    const [at, tx, ty, as] = ways[i];
    const q = {...t, ...as};
    const [dx, dy] = [tx - ways[i - 1][1], ty - ways[i - 1][2]];
    const s = go(f, at, q.w);
    const side = 4 * s * (1 - s) * q.bow;
    x += dx * s - dy * side;
    y += dy * s + dx * side;
  }
  // a hand that waits lies still
  for (const h of holds) {
    const k = even((f - h.from + SOFT) / SOFT) * (1 - even((f - h.to) / SOFT));
    if (k <= 0) continue;
    const [hx, hy] = h.at(f);
    [x, y] = [lerp(x, hx, k), lerp(y, hy, k)];
  }
  return [x, y];
};

export type Pose = {x: number; y: number; turn: number; tag: Point; swing: number};
const limit = (v: number, m: number) => m * Math.tanh(v / m);
/** Behind it there is room, and over the arrow there is not. */
const trail = (v: number, m: number) => (v < 0 ? limit(v, m * 0.25) : limit(v, m));
/** Where it is on frame `f`, how far it leans, and where its name tag is: the tag hangs behind it, so it comes a little later. */
export const pose = (f: number, ways: readonly Way[], t: Temper, holds: readonly Hold[] = []): Pose => {
  const at = (g: number) => where(g, ways, t, holds);
  const [x, y] = at(f);
  const [ax, ay] = at(f - 3);
  const [bx] = at(f - 6);
  const [cx] = at(f + 3);
  return {x, y, turn: limit(((cx - ax) / 6) * 0.22 * t.lean, 13), tag: [trail((ax - x) * 0.3, 26), trail((ay - y) * 0.3, 20)], swing: limit(-((x - bx) / 6) * 0.12, 7)};
};

/** A small jump for joy, in pixels to take away from y. It leaves the ground softly, and it lands softly. */
export const hop = (f: number, at: number, high = 34, long = 20) => high * Math.sin(Math.PI * clamp01((f - at) / long)) ** 2;

/** The arrow, (x, y) is its point and it turns round that. What it says hangs on it: give the tag as children. */
export const Hand: React.FC<{p: Pose; s?: number; ink: string; edge?: string; down?: number; up?: number; children?: React.ReactNode}> = ({p, s = 1.7, ink, edge = '#fff', down = 0, up = 0, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, translate: `${p.x}px ${p.y - up}px`}}>
    {children && <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${34 * s + p.tag[0]}px, ${46 * s + p.tag[1]}px) rotate(${p.swing}deg)`, transformOrigin: '0 0'}}>{children}</div>}
    <svg width={66 * s} height={66 * s} viewBox="0 0 66 66" style={{position: 'absolute', left: -5 * s, top: -4 * s, overflow: 'visible', transform: `rotate(${p.turn}deg) scale(${1 - 0.14 * down})`, transformOrigin: `${5 * s}px ${4 * s}px`, filter: `drop-shadow(0 ${5 - 3 * down}px ${7 - 3 * down}px rgba(0,0,0,.28))`}}>
      <path d="M7 6 L57 26.500 L35 35 L26.500 57 Z" fill={ink} stroke={edge} strokeWidth={5} strokeLinejoin="round" />
    </svg>
  </div>
);
/** 0..1 for every frame in `at` on which it presses. */
export const taps = (f: number, at: readonly number[]) => Math.max(0, ...at.map((a) => press(f, a)));
