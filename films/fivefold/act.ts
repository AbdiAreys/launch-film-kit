import {flow, flowBox, go, type Box} from '../../src/engine/flow';
import {clamp01} from '../../src/engine/motion';
import {ARMS, aim, type Arm, type Body, type Lie, type Piece} from './star';
import {C, H, W} from './kit';
import {E} from './timing';

// What the star does, frame by frame. It is one star from the first frame to the last.

export const FULL: Box = {x: 0, y: 0, w: W, h: H, r: 0};
/** The part of the product's page that the star lives in. */
export const PANEL: Box = {x: 40, y: 40, w: 1130, h: 1000, r: 30};
export const panel = (f: number) => flowBox(f, [[0, FULL], [E.screen, PANEL], [E.claim, FULL]], 0.36);

const HERO: Lie = {x: 1180, y: 470, k: 1, r: 0};
const ALONE: Lie = {x: 900, y: 310, k: 1.1, r: 0};
const TILE: Lie = {x: 612, y: 408, k: 0.66, r: 0};
/** One arm and the stumps in the panel are as large as the panel. */
const TILE_ALONE: Lie = {x: 330, y: 340, k: 0.92, r: 0};
const CLAIM: Lie = {x: 1350, y: 430, k: 0.85, r: 0};
/** The five that come of it, each where its first arm pointed. The name has the middle. */
const FIRST: Record<Arm, number> = {c: 0, d: 0.8, b: 1.6, e: 2.4, a: 3.2};
const FIVE: Record<Arm, Lie> = {
  e: {x: 330, y: 176, k: 0.34, r: 0.24}, a: {x: 975, y: 168, k: 0.32, r: 0.4}, b: {x: 1600, y: 174, k: 0.34, r: 0.3},
  d: {x: 640, y: 850, k: 0.31, r: 0.02}, c: {x: 1340, y: 852, k: 0.31, r: 0.16},
};
const LIES: [number, Lie][] = [[0, HERO], [E.snap4 + 7, ALONE], [E.whole, HERO], [E.screen, TILE], [E.cut + 7, TILE_ALONE], [E.back, TILE], [E.claim, CLAIM]];
/** What breaks off pushes the rest the other way. */
const kick = (f: number, at: number) => go(f, at + 1, 0.8) - go(f, at + 12, 0.32);
export const lie = (f: number): Lie => {
  const one = (q: keyof Lie) => flow(f, LIES.map(([at, l]) => [at, l[q]] as const), 0.36);
  const [first, second] = [kick(f, E.snap1), kick(f, E.snap2)];
  return {x: one('x') - 52 * first + 44 * second, y: one('y') - 22 * first + 40 * second, k: one('k'), r: one('r') - 0.3 * (1 - go(f, 6, 0.42)) - 0.07 * first + 0.08 * second};
};

/** What it loses and when it is whole again. What is lost lies an arm's width away until the new arms push it out, and with `gone` it goes at once. */
type Loss = {arms: Arm[]; white: number; snap: number; back: number; gone?: boolean; comet?: number};
const but = (keep: Arm) => ARMS.filter((a) => a !== keep);
const LOSSES: Loss[] = [
  {arms: ['b'], white: -8, snap: E.snap1, back: E.back1},
  {arms: ['a', 'e'], white: E.two - 2, snap: E.snap2, back: E.back2},
  {arms: but('c'), gone: true, white: E.four - 2, snap: E.snap4, comet: E.comet, back: E.whole},
  {arms: but('c'), gone: true, white: E.press + 1, snap: E.cut, back: E.back},
];
/** A stump is there as soon as the arm has left it, and what grows, grows out of the stump. */
const STUMP = 0.26;
const grown = (f: number, l: Loss) => flow(f, [[l.snap - 2, 0], [l.snap + 1.5, STUMP, 0.8], ...(l.comet ? [[l.comet, 0.4]] as const : []), [l.back, 1]], 0.36);
/** Where a lost arm comes to lie, and how it is turned. */
const LIES_AT: Record<Arm, [number, number, number]> = {a: [-262, -8, -0.27], b: [70, -185, -0.24], c: [0, 0, 0], d: [-60, 210, 0.14], e: [-205, 0, 0.07]};
const PACE: Record<Arm, [number, number]> = {a: [131, 0.4], b: [157, 2.1], c: [143, 4], d: [171, 5.2], e: [119, 1.2]};
/** No two arms do anything on the same frame. */
const LATE: Record<Arm, number> = {b: 0, d: 1, a: 2, e: 4, c: 5};
/** What the arms do together, like the fingers of a hand. They are drawn in when the film begins, and open. Before a loss they draw in, when something breaks they are thrown open, and when the star is whole it stretches, one arm after the other. */
const hand = (a: Arm, f: number) => LOSSES.reduce((s, l, i) => {
  const d = LATE[a]; const open = go(f, l.snap + 2 + d, 0.7);
  return s + (i ? 0.72 * (go(f, l.snap - 7 + d, 0.5) - open) : 0) - 0.3 * (open - go(f, l.snap + 14 + d, 0.3)) - 0.38 * (go(f, l.back + 6 + 2 * d, 0.5) - go(f, l.back + 18 + 2 * d, 0.3));
}, 1.15 * (1 - go(f, 5 + LATE[a], 0.5)));
/** The one that is left feels about for the others. */
const alone = (a: Arm, f: number) => LOSSES.reduce((s, l) => s + (!l.gone || l.arms.includes(a) ? 0 : (go(f, l.snap + 12, 0.25) - go(f, l.back - 2, 0.3)) * 0.5 * Math.sin((2 * Math.PI * (f - l.snap)) / 64)), 0);
/** An arm is never quite still: it curls and lets go, each in its own time. What has died is stiff, and a new arm comes rolled up. */
const curl = (a: Arm, f: number, g = 1, dead = 0) => {
  const [long, from] = PACE[a];
  return 0.17 * Math.sin((2 * Math.PI * f) / long + from) + alone(a, f) + (a === 'b' || a === 'd' ? -1 : 1) * (hand(a, f) * g * (1 - dead) + 1.2 * (1 - g));
};

/** It comes apart into five, and every arm brings back the other four. Until they part, the five lie on each other and are the one star. */
const five = (f: number): Body[] => ARMS.map((own, i) => {
  const from = lie(f); const to = FIVE[own]; const p = go(f, E.name + FIRST[own], 0.34); const g = STUMP * go(f, E.name - 3 + FIRST[own], 0.7) + (1 - STUMP) * go(f, E.name + 8 + FIRST[own], 0.3);
  const mix = (q: keyof Lie) => from[q] + (to[q] - from[q]) * p;
  return {lie: {x: mix('x'), y: mix('y'), k: mix('k'), r: mix('r')}, disc: {}, pieces: ARMS.map((arm): Piece => { const grow = arm === own ? 1 : g; return {arm, grow, curl: curl(arm, f + 37 * i * p, grow)}; })};
});

export const bodies = (f: number): Body[] => {
  if (f >= E.name - 6) return five(f);
  const at = lie(f); const out: Body[] = [];
  const now = [...LOSSES].reverse().find((l) => f >= l.snap);          // the loss that has happened
  const next = LOSSES.find((l) => f < l.snap && f >= l.white);          // the one that is on its way
  const going = (a: Arm) => (next?.arms.includes(a) ? clamp01((f - next.white) / (next.snap - 2 - next.white)) : 0);
  const leave = now && (now.gone ? now.snap + 9 : now.back + 1);
  if (now && leave && f < leave + 18) {
    const here = now.gone ? lie(now.snap) : at;
    out.push({lie: here, pieces: now.arms.map((arm): Piece => {
      const crack = go(f, now.snap + 2, 0.6); const away = go(f, leave + (now.gone ? 0.6 * LATE[arm] : 0), 0.36) * (arm === 'a' ? 1250 : 1750); const [x, y, r] = LIES_AT[arm];
      return {arm, white: 1, curl: curl(arm, now.snap, 1, 1), off: {x: x * crack + away * Math.cos(aim(arm)), y: y * crack + away * Math.sin(aim(arm)), r: r * crack}};
    })});
  }
  const g = now ? grown(f, now) : 1;
  out.push({lie: at, disc: {}, pieces: ARMS.map((arm): Piece => { const grow = now?.arms.includes(arm) ? g : 1; const dead = going(arm); return {arm, grow, curl: curl(arm, f, grow, dead), white: dead}; })});
  return out;
};

/** The ground. Coral opens where something broke, shell and the sea spread out from the star when it is whole. */
const TURNS: {at: number; to: string; star?: boolean}[] = [
  {at: -99, to: C.lost}, {at: E.back1 + 2, to: C.whole, star: true}, {at: E.snap2 + 1, to: C.lost}, {at: E.back2 + 2, to: C.whole, star: true}, {at: E.snap4 + 1, to: C.lost}, {at: E.whole + 2, to: C.whole, star: true},
  {at: E.cut + 1, to: C.lost}, {at: E.back + 2, to: C.whole, star: true}, {at: E.name + 2, to: C.sea, star: true},
];
export const ground = (f: number) => {
  const i = TURNS.reduce((k, t, n) => (f >= t.at - 9 ? n : k), 0);
  const l = lie(f); const t = TURNS[i];
  return {under: TURNS[Math.max(0, i - 1)].to, over: t.to, star: t.star, p: go(f, t.at, t.star ? 0.25 : 0.34), at: l, from: [l.x, l.y] as const};
};
