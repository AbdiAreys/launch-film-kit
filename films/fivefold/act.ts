import {flow, flowBox, go, type Box} from '../../src/engine/flow';
import {clamp01, rand} from '../../src/engine/motion';
import {ARMS, aim, type Arm, type Body, type Lie, type Piece, type Words} from './star';
import {C, H, W} from './kit';
import {E} from './timing';

// What the star does, frame by frame. It is one star from the first frame to the one where it becomes many, and the words stand on its arms: they go when the arm goes.

export const FULL: Box = {x: 0, y: 0, w: W, h: H, r: 0};
/** The product's screen. The star is as large on it as it was before. */
export const PANEL: Box = {x: 28, y: 28, w: W - 56, h: H - 56, r: 36};
export const panel = (f: number) => flowBox(f, [[0, FULL], [E.screen, PANEL], [E.claim, FULL]], 0.36);

/** Each time it comes back it is a little larger. */
const HERO = (k: number): Lie => ({x: 1000, y: 572, k, r: 0});
/** One arm from edge to edge, lying flat. */
const ALONE: Lie = {x: 205, y: 505, k: 2, r: -0.47};
const TILE: Lie = {x: 965, y: 604, k: 1.02, r: 0};
/** One arm along the bottom, under the number. */
const TILE_ALONE: Lie = {x: 330, y: 790, k: 1.72, r: -0.47};
const CLAIM: Lie = {x: 1010, y: 600, k: 1.2, r: 0};
const LIES: [number, Lie][] = [[0, HERO(1.06)], [E.back1, HERO(1.12)], [E.back2, HERO(1.18)], [E.snap4 + 8, ALONE], [E.screen, TILE], [E.cut + 7, TILE_ALONE], [E.back, TILE], [E.claim, CLAIM]];
/** What breaks off pushes the rest the other way. */
const kick = (f: number, at: number) => go(f, at + 1, 0.8) - go(f, at + 7, 0.5);
export const lie = (f: number): Lie => {
  const one = (q: keyof Lie) => flow(f, LIES.map(([at, l]) => [at, l[q]] as const), 0.36);
  const [first, second] = [kick(f, E.snap1), kick(f, E.snap2)];
  return {x: one('x') - 46 * first, y: one('y') + 26 * first + 44 * second, k: one('k'), r: one('r') - 0.16 * (1 - go(f, 6, 0.42)) + 0.05 * first};
};

/** What it loses and when it is whole again. What is lost lies an arm's width away until the new arms push it out, and with `gone` it goes at once. */
type Loss = {arms: Arm[]; white: number; snap: number; back: number; gone?: boolean; comet?: number};
const but = (keep: Arm) => ARMS.filter((a) => a !== keep);
const LOSSES: Loss[] = [
  {arms: ['b'], white: -8, snap: E.snap1, back: E.back1},
  {arms: ['b', 'e'], white: E.pale2, snap: E.snap2, back: E.back2},
  {arms: but('c'), gone: true, white: E.pale4, snap: E.snap4, comet: E.comet, back: E.screen},
  {arms: but('c'), gone: true, white: E.press + 1, snap: E.cut, back: E.back},
];
/** What stands on an arm. The count is on Frankfurt: one, two, four. */
const COUNT = ['one.', 'two.', 'four.'];
const said = (arm: Arm, f: number): Piece['say'] => {
  const lost = LOSSES.filter((l) => f >= l.snap).length;
  if (f < E.snap4 + 30 && lost < 3) return arm === 'b' ? {text: COUNT[lost], em: 262, from: 0.985, end: true} : arm === 'e' ? {text: 'Lose', em: 262, from: 0.9} : undefined;
  if (arm === 'c' && f > E.keep - 6 && f < E.screen) return {text: 'Keep one.', em: 130, from: 0.25, see: Math.min(clamp01((f - E.keep + 2) / 5), clamp01((E.screen - 11 - f) / 4)), then: clamp01((f - E.keep - 3) / 5)};
  const up = Math.min(clamp01((f - E.claim - 3) / 5), clamp01((E.name - 6 - f) / 4));
  return up <= 0 || f < E.claim ? undefined : arm === 'e' ? {text: 'Always', em: 206, from: 0.92, see: up, lift: 0.03} : arm === 'b' ? {text: 'up.', em: 206, from: 0.24, lift: 0.03, see: Math.min(up, clamp01((f - E.claim - 7) / 5))} : undefined;
};
/** What is sold runs in along the arms, from the tip to the middle. When four are gone the last one takes all of it: twice as many, and faster. */
const PRICES = ['€94', '€71', '€38', '€46', '€138', '€19', '€42', '€58', '€115', '€33'];
const GAP = 235;
const ease = (p: number) => p * p * (3 - 2 * p);
const rides = (arm: Arm, f: number): Words[] => {
  const see = Math.min(clamp01((f - E.screen - 3) / 6), clamp01((E.claim - 7 - f) / 5)); if (see <= 0) return [];
  const on = ARMS.indexOf(arm); const busy = arm === 'c' ? go(f, E.cut + 5, 0.36) - go(f, E.back, 0.36) : 0;
  const way = 2.4 * f + 4 * Math.min(E.back - E.cut, Math.max(0, f - E.cut)) + 97 * on; const last = Math.floor(way / GAP);
  return Array.from({length: 5}, (_, n): Words => {
    const i = last - n; const d = way - i * GAP; const text = PRICES[(((i * 3 + on * 2) % 10) + 10) % 10]; const wide = 0.6 * 84 * text.length; const back = arm !== 'b' && arm !== 'c';
    return {text, em: 84, from: 1 - (d + 60) / 800 + ((back ? 1 : -1) * wide) / 1600, see: 1, lift: -0.95 * (1 - see * (i % 2 ? busy : 1) * ease(clamp01(d / 55)) * ease(clamp01((560 - d) / 55)))};
  }).filter((r) => r.lift! > -0.94);
};
/** A stump is there as soon as the arm has left it, and what grows, grows out of the stump. */
const STUMP = 0.24;
const grown = (f: number, l: Loss) => flow(f, [[l.snap - 2, 0], [l.snap + 1.5, STUMP, 0.8], ...(l.comet ? [[l.comet, 0.34]] as const : []), [l.back, 1]], 0.36);
/** Where a lost arm comes to lie, and how it is turned. */
const LIES_AT: Record<Arm, [number, number, number]> = {a: [-6, -170, 0.06], b: [92, -148, 0.05], c: [0, 0, 0], d: [-60, 210, 0.14], e: [-72, -128, -0.05]};
const PACE: Record<Arm, [number, number]> = {a: [131, 0.4], b: [157, 2.1], c: [143, 4], d: [171, 5.2], e: [119, 1.2]};
/** No two arms do anything on the same frame. */
const LATE: Record<Arm, number> = {b: 0, d: 1, a: 2, e: 4, c: 5};
/** What the arms do together, like the fingers of a hand. They are drawn in when the film begins, and open. Before a loss they draw in, when something breaks they are thrown open, and when the star is whole it stretches, one arm after the other. */
const hand = (a: Arm, f: number) => LOSSES.reduce((s, l, i) => {
  const d = LATE[a]; const open = go(f, l.snap + 2 + d, 0.7);
  return s + (i ? 0.72 * (go(f, l.snap - 7 + d, 0.5) - open) : 0) - 0.3 * (open - go(f, l.snap + 8 + d, 0.5)) - 0.38 * (go(f, l.back + 6 + 2 * d, 0.5) - go(f, l.back + 18 + 2 * d, 0.3));
}, 1.15 * (1 - go(f, 5 + LATE[a], 0.5)));
/** The one that is left feels about for the others. */
const alone = (a: Arm, f: number) => LOSSES.reduce((s, l) => s + (!l.gone || l.arms.includes(a) ? 0 : (go(f, l.snap + 12, 0.25) - go(f, l.back - 2, 0.3)) * (l.comet ? 0.1 : 0.5) * Math.sin((2 * Math.PI * (f - l.snap)) / 64)), 0);
/** An arm that carries a word holds it still, and the one that points up makes room for it. */
const calm = (a: Arm, f: number) => (a === 'b' || a === 'e' ? 1 - 0.8 * (1 - go(f, E.screen, 0.3)) - 0.8 * go(f, E.claim, 0.3) + 0.8 * go(f, E.name + 4, 0.3) : 1);
const room = (a: Arm, f: number) => (a === 'a' ? 0.62 * (1 - go(f, E.screen, 0.3)) + 0.9 * go(f, E.claim, 0.36) - 0.9 * go(f, E.name + 4, 0.3) : 0);
/** An arm is never quite still: it curls and lets go, each in its own time. What has died is stiff, and a new arm comes rolled up. */
const curl = (a: Arm, f: number, g = 1, dead = 0) => {
  const [long, from] = PACE[a]; const still = calm(a, f);
  return 0.17 * still * Math.sin((2 * Math.PI * f) / long + from) + alone(a, f) + room(a, f) + (a === 'b' || a === 'd' ? -1 : 1) * (still * hand(a, f) * g * (1 - dead) + 1.2 * (1 - g));
};

/** Under "Always up." four arms fail, one after another. Each has its successor under it already, so nothing that stands on them moves. */
const FAIL: [Arm, number][] = [['d', 0], ['b', 5], ['a', 10], ['e', 15]];
const failing = (a: Arm, f: number) => { const w = FAIL.find(([arm]) => arm === a); return w && f < E.fail + w[1] ? clamp01((f - E.fail - w[1] + 11) / 9) : 0; };

/** Out of one, five: `own` is the arm that a star has had from the beginning, the other four grow. Until they part they lie on each other and are the one star. */
const child = (own: Arm, from: Lie, to: Lie, f: number, at: number, w: number, seed: number): Body => {
  const p = go(f, at, w); const g = STUMP * go(f, at - 3, 0.7) + (1 - STUMP) * go(f, at + 7, 0.34);
  const mix = (q: keyof Lie) => from[q] + (to[q] - from[q]) * p;
  return {lie: {x: mix('x'), y: mix('y'), k: mix('k'), r: mix('r')}, disc: {}, pieces: ARMS.map((arm): Piece => { const grow = arm === own ? 1 : g; return {arm, grow, curl: curl(arm, f + seed * p, grow) * hush(f)}; })};
};
const FIRST: Record<Arm, number> = {c: 0, d: 0.7, b: 1.4, e: 2.1, a: 2.8};
const FIVE: Record<Arm, Lie> = {
  a: {x: 800, y: 262, k: 0.5, r: 0.5}, b: {x: 1545, y: 300, k: 0.52, r: 0.25}, c: {x: 1330, y: 800, k: 0.52, r: -0.3}, d: {x: 690, y: 820, k: 0.5, r: 0.12}, e: {x: 255, y: 480, k: 0.52, r: 0.66},
};
/** The places of the twenty-five: five rows of five, none quite in line, over the edges of the frame. Each star takes the ones nearest to it. */
const PLACES = Array.from({length: 25}, (_, i): Lie => ({x: ((i % 5) + 0.5 + 0.42 * (rand(i * 3 + 1) - 0.5) + (Math.floor(i / 5) % 2 ? 0.22 : -0.22)) * (W / 5), y: (Math.floor(i / 5) + 0.5 + 0.4 * (rand(i * 5 + 2) - 0.5)) * (H / 5), k: 0.56 + 0.1 * rand(i * 7 + 3), r: 0}));
const FAMILY = (() => {
  const free = new Set(PLACES.map((_, i) => i)); const out = {a: [], b: [], c: [], d: [], e: []} as Record<Arm, number[]>;
  for (let n = 0; n < 5; n++) for (const own of ARMS) { const best = [...free].sort((p, q) => Math.hypot(PLACES[p].x - FIVE[own].x, PLACES[p].y - FIVE[own].y) - Math.hypot(PLACES[q].x - FIVE[own].x, PLACES[q].y - FIVE[own].y))[0]; free.delete(best); out[own].push(best); }
  return out;
})();
/** The name lies in the heap and not on it: these of the twenty-five are over its letters. */
const TOP = [13, 16, 17, 19];
/** The twenty-five go on growing until the last frame. */
const swell = (f: number) => 1 + 0.07 * clamp01((f - E.many) / 60);
/** And they grow calm under the name. */
const hush = (f: number) => 1 - 0.7 * go(f, E.word + 3, 0.34);
const five = (f: number): Body[] => ARMS.flatMap((own): Body[] => {
  const parent = child(own, lie(f), FIVE[own], f, E.name + FIRST[own], 0.4, 37 * ARMS.indexOf(own));
  if (f < E.many + 0.6 * FIRST[own] - 5) return [parent];
  return FAMILY[own].map((place, i) => {
    const to = PLACES[place]; const arm = ARMS[(i + ARMS.indexOf(own)) % 5]; const turn = FIVE[own].r + 1.5 * (rand(place * 11 + 4) - 0.5);
    return {...child(arm, parent.lie, {...to, k: to.k * swell(f), r: turn}, f, E.many + 0.6 * FIRST[own] + 0.3 * i, 0.42, 37 * ARMS.indexOf(own) + 23 * place), top: TOP.includes(5 * ARMS.indexOf(own) + i)};
  });
});

export const bodies = (f: number): Body[] => {
  if (f >= E.name - 6) return five(f);
  const at = lie(f); const out: Body[] = [];
  const now = [...LOSSES].reverse().find((l) => f >= l.snap);          // the loss that has happened
  const next = LOSSES.find((l) => f < l.snap && f >= l.white);          // the one that is on its way
  const going = (a: Arm) => (next?.arms.includes(a) ? clamp01((f - next.white) / (next.snap - 2 - next.white)) : failing(a, f));
  const leave = now && (now.gone ? now.snap + 9 : now.back + 1);
  if (now && leave && f < leave + 18) {
    const here = now.gone ? lie(now.snap) : at;
    out.push({lie: here, pieces: now.arms.map((arm): Piece => {
      const crack = go(f, now.snap + 2, 0.6); const away = go(f, leave + (now.gone ? 0.6 * LATE[arm] : 0), 0.36) * (arm === 'a' ? 1250 : 1900); const word = now.snap < E.screen; const to = aim(arm) + (word && arm === 'a' ? 0.6 : 0); const [x, y, r] = word || arm !== 'b' ? LIES_AT[arm] : [90, 24, 0.12]; // Oregon goes straight up, past the word, and later Frankfurt under the number
      return {arm, white: 1, say: said(arm, now.snap - 3), ride: rides(arm, now.snap - 3), curl: curl(arm, now.snap, 1, 1), off: {x: x * crack + away * Math.cos(to), y: y * crack + away * Math.sin(to), r: r * crack}};
    })});
  }
  const g = now ? grown(f, now) : 1;
  out.push({lie: at, disc: {}, pieces: ARMS.map((arm): Piece => { const grow = now?.arms.includes(arm) ? g : 1; const dead = going(arm); return {arm, grow, say: said(arm, f), ride: grow > 0.5 ? rides(arm, f) : [], curl: curl(arm, f, grow, f > E.claim ? 0 : dead), white: dead}; })});
  for (const [arm, late] of FAIL) {
    const t = E.fail + late; if (f < t || f > t + 22) continue;
    const away = go(f, t + 5, 0.36) * 1900; const side = arm === 'b' || arm === 'e' ? 130 * go(f, t + 1, 0.6) : 0; // under the word, not through it
    out.push({lie: at, pieces: [{arm, white: 1, curl: curl(arm, t, 1), off: {x: away * Math.cos(aim(arm)), y: away * Math.sin(aim(arm)) + side + 0.2 * away * (side ? 1 : 0), r: (arm === 'b' ? 0.3 : -0.3) * go(f, t + 4, 0.4)}}]});
  }
  return out;
};

/** The ground. Coral opens where something broke, shell and the sea spread out from the star when it is whole. */
const TURNS: {at: number; to: string; star?: boolean}[] = [
  {at: -99, to: C.lost}, {at: E.back1 + 2, to: C.whole, star: true}, {at: E.snap2 + 1, to: C.lost}, {at: E.back2 + 2, to: C.whole, star: true}, {at: E.snap4 + 1, to: C.lost}, {at: E.screen + 2, to: C.whole, star: true},
  {at: E.cut + 1, to: C.lost}, {at: E.back + 2, to: C.whole, star: true}, {at: E.name + 2, to: C.sea, star: true},
];
export const ground = (f: number) => {
  const i = TURNS.reduce((k, t, n) => (f >= t.at - 9 ? n : k), 0);
  const l = lie(f); const t = TURNS[i];
  return {under: TURNS[Math.max(0, i - 1)].to, over: t.to, star: t.star, p: go(f, t.at, t.star ? 0.25 : 0.34), at: l, from: [l.x, l.y] as const};
};
