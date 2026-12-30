import React from 'react';
import {go, lead} from './flow';
import {lerp, press, rand} from './motion';

// Hands that are somebody. An arrow that goes from A to B in the same curve every time is a machine. Here each one has a temper, and the temper decides
// how it goes: how quickly, how far past the place and back, how round its way is, how it waits. What it does is up to the film: it stops short, thinks
// again, runs away, drags a thing that is too heavy. films/sayso is made of four of them.

/** `w` quickness, as in flow. `over`: how far it goes past the place before it comes back, as a share of the way. `bow`: how round the way is (minus is the other side).
 *  `idle`: how many pixels it shifts while it waits, and `slow`: how many frames lie between two of those. `lean`: how much it leans into its way. */
export type Temper = {w: number; over: number; bow: number; idle: number; slow: number; lean: number};
export const TEMPER = {
  /** First to be there, and then a little too far. */
  eager: {w: 0.62, over: 0.09, bow: 0.05, idle: 9, slow: 26, lean: 1.1},
  /** In a straight line, slowly, and exactly there. */
  heavy: {w: 0.36, over: 0, bow: 0, idle: 4, slow: 70, lean: 0.5},
  /** Never straight, and it looks about while it waits. */
  dreamy: {w: 0.32, over: 0.03, bow: 0.3, idle: 22, slow: 34, lean: 0.9},
  /** Small quick steps, and it would rather not. */
  shy: {w: 0.55, over: 0, bow: -0.12, idle: 10, slow: 19, lean: 0.8},
} satisfies Record<string, Temper>;

/** Where it goes, and the frame on which it is fastest on its way there. The last part changes its temper for this one way. */
export type Way = readonly [at: number, x: number, y: number, as?: Partial<Temper>];
/** While it holds a thing it is where the thing is. It lets go in four frames. */
export type Hold = {from: number; to: number; at: (f: number) => readonly [number, number]};
type Point = [number, number];

const past = (f: number, at: number, w: number) => { const p = (w * (f - at + lead(w))) / 7.2; return p <= 0 ? 0 : p ** 6 * Math.exp(6 * (1 - p)); };
const where = (f: number, ways: readonly Way[], t: Temper, holds: readonly Hold[]): Point => {
  let [, x, y] = ways[0];
  for (let i = 1; i < ways.length; i++) {
    const [at, tx, ty, as] = ways[i];
    const q = {...t, ...as};
    const [dx, dy] = [tx - ways[i - 1][1], ty - ways[i - 1][2]];
    const s = go(f, at, q.w);
    const k = s + q.over * past(f, at, q.w);
    const side = 4 * s * (1 - s) * q.bow;
    x += dx * k - dy * side;
    y += dy * k + dx * side;
  }
  // a hand that waits lies still, and now and then it shifts a little. It never floats
  const n = Math.floor(f / t.slow);
  const k = go(f, n * t.slow + 6, 0.55);
  const spot = (i: number, c: number) => (rand(i * 3.7 + c + ways[0][1] * 0.13 + ways[0][2] * 0.07) * 2 - 1) * t.idle;
  x += lerp(spot(n - 1, 0), spot(n, 0), k);
  y += lerp(spot(n - 1, 50), spot(n, 50), k) * 0.7;
  for (const h of holds) {
    if (f < h.from || f > h.to + 4) continue;
    const [hx, hy] = h.at(Math.min(f, h.to));
    const k = f <= h.to ? 1 : 1 - (f - h.to) / 4;
    [x, y] = [lerp(x, hx, k), lerp(y, hy, k)];
  }
  return [x, y];
};

export type Pose = {x: number; y: number; turn: number; tag: Point; swing: number};
const limit = (v: number, m: number) => m * Math.tanh(v / m);
/** Behind it there is room, and over the arrow there is not. */
const trail = (v: number, m: number) => (v < 0 ? limit(v, m * 0.22) : limit(v, m));
/** Where it is on frame `f`, how far it leans, and where its name tag is: the tag hangs behind it, so it comes a little later and swings. */
export const pose = (f: number, ways: readonly Way[], t: Temper, holds: readonly Hold[] = []): Pose => {
  const at = (g: number) => where(g, ways, t, holds);
  const [x, y] = at(f);
  const [ax, ay] = at(f - 4);
  const [bx, by] = at(f - 8);
  return {x, y, turn: limit(((x - ax) / 4) * 0.55 * t.lean, 24), tag: [trail(ax - x, 52), trail(ay - y, 40)], swing: limit(-((ax - bx) / 4) * 0.3, 14)};
};

/** A small jump for joy, in pixels to take away from y. */
export const hop = (f: number, at: number, high = 46, long = 11) => { const p = (f - at) / long; return p <= 0 || p >= 1 ? 0 : 4 * high * p * (1 - p); };

/** The arrow, (x, y) is its point and it turns round that. What it says hangs on it: give the tag as children. */
export const Hand: React.FC<{p: Pose; s?: number; ink: string; edge?: string; down?: number; up?: number; children?: React.ReactNode}> = ({p, s = 1.7, ink, edge = '#fff', down = 0, up = 0, children}) => (
  <div style={{position: 'absolute', left: p.x, top: p.y - up}}>
    {children && <div style={{position: 'absolute', left: 34 * s + p.tag[0], top: 46 * s + p.tag[1], transform: `rotate(${p.swing}deg)`, transformOrigin: '0 0'}}>{children}</div>}
    <svg width={66 * s} height={66 * s} viewBox="0 0 66 66" style={{position: 'absolute', left: -5 * s, top: -4 * s, overflow: 'visible', transform: `rotate(${p.turn}deg) scale(${1 - 0.16 * down})`, transformOrigin: `${5 * s}px ${4 * s}px`, filter: `drop-shadow(0 ${5 - 3 * down}px ${7 - 3 * down}px rgba(0,0,0,.28))`}}>
      <path d="M7 6 L57 26.500 L35 35 L26.500 57 Z" fill={ink} stroke={edge} strokeWidth={5} strokeLinejoin="round" />
    </svg>
  </div>
);
/** 0..1 for every frame in `at` on which it presses. */
export const taps = (f: number, at: readonly number[]) => Math.max(0, ...at.map((a) => press(f, a)));
