import {flow, flowBox, go, type Box} from '../../src/engine/flow';
import {clamp01, ramp} from '../../src/engine/motion';
import {ARMS, aim, type Arm, type Body, type Lie, type Piece} from './star';
import {C, H, W} from './kit';
import {E} from './timing';

// What the star does, frame by frame. It is one star from the first frame to the last.

export const FULL: Box = {x: 0, y: 0, w: W, h: H, r: 0};
/** The part of the product's page that the star lives in. */
export const PANEL: Box = {x: 40, y: 40, w: 1130, h: 1000, r: 30};
export const panel = (f: number) => flowBox(f, [[0, FULL], [E.screen, PANEL], [E.claim, FULL]], 0.36);

const HERO: Lie = {x: 1180, y: 470, k: 1, r: 0};
const ALONE: Lie = {x: 770, y: 176, k: 1.25, r: 0};
const TILE: Lie = {x: 612, y: 408, k: 0.66, r: 0};
/** One arm alone in the panel is as large as the panel. */
const TILE_ALONE: Lie = {x: 170, y: 286, k: 1.06, r: 0};
const ASTERISK: Lie = {x: 1590, y: 338, k: 0.34, r: 2.76};
/** And the arm that stays lies over the words. */
const OVER: Lie = {x: 1730, y: 330, k: 1, r: 1.14};
const RISE: Lie = {x: 1690, y: 384, k: 0.46, r: 1.8}; // on its way there it turns first and grows after
/** The widest gap between its arms looks down, and the name stands in it. */
const END: Lie = {x: 980, y: 118, k: 1.36, r: 2.8};
const LIES: [at: number, to: Lie, turns?: number][] = [[0, HERO], [E.snap4 + 7, ALONE], [E.whole, HERO], [E.screen, TILE], [E.cut + 7, TILE_ALONE], [E.back, TILE], [E.claim, ASTERISK], [E.last + 6, RISE], [E.last + 13, OVER], [E.name, END, E.name - 5]];
/** What breaks off pushes the rest the other way. */
const kick = (f: number, at: number) => go(f, at + 1, 0.8) - go(f, at + 12, 0.32);
export const lie = (f: number): Lie => {
  const one = (q: keyof Lie) => flow(f, LIES.map(([at, l, turns]) => [q === 'r' ? turns ?? at : at, l[q]] as const), 0.36);
  const [first, second] = [kick(f, E.snap1), kick(f, E.snap2)];
  return {x: one('x') - 52 * first + 44 * second, y: one('y') + 10 * first + 40 * second, k: one('k'), r: one('r') - 0.3 * (1 - go(f, 6, 0.42)) - 0.07 * first + 0.08 * second};
};

/** What it loses and when it is whole again. `one` is a loss of single arms, each pushed out by the arm that comes after it. Otherwise all but `keep` goes, in one piece. */
type Loss = {arms: Arm[]; one?: boolean; white: number; snap: number; back: number; comet?: number};
const but = (keep: Arm) => ARMS.filter((a) => a !== keep);
const LOSSES: Loss[] = [
  {arms: ['b'], one: true, white: -8, snap: E.snap1, back: E.back1},
  {arms: ['a', 'e'], one: true, white: E.two - 2, snap: E.snap2, back: E.back2},
  {arms: but('c'), white: E.four - 2, snap: E.snap4, comet: E.comet, back: E.whole},
  {arms: but('c'), white: E.press + 1, snap: E.cut, back: E.back},
  {arms: but('d'), white: E.last - 12, snap: E.last, back: E.name},
];
const grown = (f: number, l: Loss) => flow(f, l.comet ? [[l.snap, 0], [l.comet, 0.25], [l.back, 1]] : [[l.snap, 0], [l.back, 1]], 0.36);
const PACE: Record<Arm, [number, number]> = {a: [131, 0.4], b: [157, 2.1], c: [143, 4], d: [171, 5.2], e: [119, 1.2]};
/** No two arms do anything on the same frame. */
const LATE: Record<Arm, number> = {b: 0, d: 1, a: 2, e: 4, c: 5};
/** What the arms do together, like the fingers of a hand. They are drawn in when the film begins, and open. Before a loss they draw in, when something breaks they are thrown open, and when the star is whole it stretches, one arm after the other. */
const hand = (a: Arm, f: number) => LOSSES.reduce((s, l, i) => {
  const d = LATE[a]; const open = go(f, l.snap + 2 + d, 0.7);
  return s + (i ? 0.72 * (go(f, l.snap - 7 + d, 0.5) - open) : 0) - 0.3 * (open - go(f, l.snap + 14 + d, 0.3)) - 0.38 * (go(f, l.back + 6 + 2 * d, 0.5) - go(f, l.back + 18 + 2 * d, 0.3));
}, 1.15 * (1 - go(f, 5 + LATE[a], 0.5)));
/** The one that is left feels about for the others. */
const alone = (a: Arm, f: number) => LOSSES.reduce((s, l) => s + (l.one || l.arms.includes(a) ? 0 : (go(f, l.snap + 12, 0.25) - go(f, l.back - 2, 0.3)) * 0.5 * Math.sin((2 * Math.PI * (f - l.snap)) / 64)), 0);
/** An arm is never quite still: it curls and lets go, each in its own time. What has died is stiff, and a new arm comes rolled up. */
const curl = (a: Arm, f: number, g = 1, dead = 0) => {
  const [long, from] = PACE[a];
  return 0.17 * Math.sin((2 * Math.PI * f) / long + from) + alone(a, f) + (a === 'b' || a === 'd' ? -1 : 1) * (hand(a, f) * g * (1 - dead) + 1.5 * (1 - g));
};

export const bodies = (f: number): Body[] => {
  const at = lie(f); const out: Body[] = [];
  const now = [...LOSSES].reverse().find((l) => f >= l.snap);          // the loss that has happened
  const next = LOSSES.find((l) => f < l.snap && f >= l.white);          // the one that is on its way
  const going = (a: Arm) => (next?.arms.includes(a) ? clamp01((f - next.white) / (next.snap - 2 - next.white)) : 0);
  if (now && f < now.back + 16) {
    const [crack, push] = [go(f, now.snap + 1, 0.8), go(f, now.back + 1, 0.36)];
    if (now.one) out.push({lie: at, pieces: now.arms.map((arm): Piece => {
      const d = 66 * crack + (arm === 'a' ? 1150 : 1750) * push;
      return {arm, white: 1, curl: curl(arm, now.snap, 1, 1), off: {x: d * Math.cos(aim(arm)), y: d * Math.sin(aim(arm)), r: 0.07 * crack * (arm === 'a' ? -1 : 1)}};
    })});
    else {
      const from = lie(now.snap - 1); const away = go(f, now.snap + 9, 0.34);
      if (away < 0.995) out.push({lie: {...from, x: from.x + from.k * (34 * crack + 420 * away), y: from.y - from.k * (26 * crack + 2100 * away), r: from.r - 0.05 * crack - 0.35 * away},
        pieces: now.arms.map((arm) => ({arm, white: 1, curl: curl(arm, now.snap, 1, 1)})), disc: {white: 1}});
    }
  }
  const g = now ? grown(f, now) : 1;
  const whole = !now || now.one ? 1 : clamp01(g * (now.comet ? 2.4 - 1.4 * g : 1));
  out.push({
    lie: at,
    pieces: ARMS.map((arm): Piece => { const lost = now?.arms.includes(arm); const grow = lost ? g : 1; const root = lost || !now || now.one ? undefined : 1 - 0.88 * (1 - whole) * go(f, now.snap + 5, 0.5); const dead = going(arm); return {arm, grow, root, curl: curl(arm, f, grow, dead), white: dead}; }),
    disc: {size: whole, white: next && !next.one ? ramp(f, next.snap - 8, next.snap - 1) : 0},
  });
  return out;
};

/** The ground. Coral opens where something broke, shell and the sea spread out from the star when it is whole. */
const TURNS: {at: number; to: string; star?: boolean}[] = [
  {at: -99, to: C.lost}, {at: E.back1 + 2, to: C.whole, star: true}, {at: E.snap2 + 1, to: C.lost}, {at: E.back2 + 2, to: C.whole, star: true}, {at: E.snap4 + 1, to: C.lost}, {at: E.whole + 2, to: C.whole, star: true},
  {at: E.cut + 1, to: C.lost}, {at: E.back + 2, to: C.whole, star: true}, {at: E.last + 1, to: C.lost}, {at: E.name + 1, to: C.sea, star: true},
];
export const ground = (f: number) => {
  const i = TURNS.reduce((k, t, n) => (f >= t.at - 7 ? n : k), 0);
  const l = lie(f); const t = TURNS[i];
  return {under: TURNS[Math.max(0, i - 1)].to, over: t.to, star: t.star, p: go(f, t.at, 0.34), at: l, from: [l.x, l.y] as const};
};
