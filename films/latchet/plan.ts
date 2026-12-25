// One plan, drawn twice: as the wiring of a chip and as the floor of a baggage hall. Everything here is arithmetic: where the belts run, where every bag
// is at a frame, and where the camera is. Three sizes sit inside each other:
//
//   the hall   its own units. A belt is 240 wide
//   the case   lies in the hall at CASE (0.3 of its own units), and is 900 x 580
//   the chip   lies in the case's tag at DIE, and holds the whole hall again, very small
import {between, see, type View} from '../../src/engine/place';
import {ease, lerp, ramp, rand} from '../../src/engine/motion';
import {B, C, E, H, T} from './timing';
import {CODE} from './words';

export type Pt = readonly [number, number];

/** A case in the hall. */
export const CASE = 0.3;
export const HALL = 4400;
/** The chip in the case: its upper left corner, and how large one unit of the hall is there. */
export const DIE = {x: 292.5, y: -2.5, k: 5 / HALL};
/** The black body the chip sits in, in case units. */
export const BODY = {x: 289.1, y: -3.3, w: 9.2, h: 6.6};
export const TAG = {x: 180, y: -43, w: 230, h: 86};

export const WALL = {x: 3930, w: 80};
export const FORK: Pt = [2300, 2200];
export const MEMORY = {x: 2260, y: 985, cell: 46};

const START = -600;
export const ROUTES = {
  home: [[START, 2200], FORK, [3000, 1500], [9600, 1500]],
  on: [[START, 2200], [5200, 2200]],
  back: [[5200, 500], [START, 500]],
  join: [[START, 1250], [1500, 1250], [1950, 800], [5200, 800]],
  low: [[START, 2200], [3150, 2200], [3650, 2700], [5200, 2700]],
  foot: [[START, 2750], [1500, 2750], [2050, 3300], [5200, 3300]],
  last: [[5200, 3900], [START, 3900]],
} satisfies Record<string, readonly Pt[]>;
export type Route = keyof typeof ROUTES;

/** The route as a drawing, with its corners rounded so that the ribs of a belt fan out in them. */
export const pathOf = (r: Route, round = 190) => {
  const pts: readonly Pt[] = ROUTES[r];
  const near = (a: Pt, b: Pt) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return `${a[0] + ((b[0] - a[0]) * round) / l} ${a[1] + ((b[1] - a[1]) * round) / l}`;
  };
  return pts.map((p, i) => (i === 0 ? `M${p[0]} ${p[1]}` : i === pts.length - 1 ? `L${p[0]} ${p[1]}` : `L${near(p, pts[i - 1])}Q${p[0]} ${p[1]} ${near(p, pts[i + 1])}`)).join('');
};

const lengths = Object.fromEntries(
  Object.entries(ROUTES).map(([k, pts]) => [k, (pts as readonly Pt[]).slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]))]),
) as Record<Route, number[]>;
const whole = (r: Route) => lengths[r].reduce((a, b) => a + b, 0);

const pointAt = (r: Route, s: number): Pt => {
  const pts: readonly Pt[] = ROUTES[r];
  let left = s;
  for (let i = 0; i < lengths[r].length; i++) {
    const l = lengths[r][i];
    if (left <= l || i === lengths[r].length - 1) return [pts[i][0] + ((pts[i + 1][0] - pts[i][0]) * left) / l, pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * left) / l];
    left -= l;
  }
  return pts[0];
};
/** Where a bag is that has gone `s` along a route, and how far it is turned: a long thing cuts the corner, so it looks at a stretch and not a point. */
export const travel = (r: Route, s: number) => {
  const [a, b] = [pointAt(r, s - 135), pointAt(r, s + 135)];
  return {x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, turn: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI};
};

/** Belt speed in the hall: from the turn of the picture to the fork is 1400 units. */
export const SPEED = 1400 / (H.fork - H.turn);
/** How far the case has gone. It is at the fork on H.fork. */
export const gone = (f: number) => FORK[0] - START + SPEED * (f - H.fork);
export const hero = (f: number) => travel('home', gone(f));

// The line the case is on has a place every 560 units. Most go straight on. These turn off at the fork, like the case, which is number 0;
// those in LOWS go down at the one after it.
const TURNS = new Set([0, 3, 5, -4]);
const LOWS = new Set([2, 6, 8, -2, -6]);
/** What the labels say: every bag on a belt goes where that belt goes. */
const GOES: Record<Route, string> = {home: CODE, on: 'OSL', back: 'NBO', join: 'YYZ', low: 'LIM', foot: 'KEF', last: 'NBO'};
export type Bag = {id: number; code: string; x: number; y: number; turn: number; hero?: boolean};
const line = (f: number): Bag[] =>
  Array.from({length: 25}, (_, i) => i - 12).flatMap((n) => {
    const r: Route = TURNS.has(n) ? 'home' : LOWS.has(n) ? 'low' : 'on';
    const s = gone(f) + 560 * n + (n ? 90 * (rand(n + 40) - 0.5) : 0);
    return s < 140 || s > whole(r) - 140 ? [] : [{id: n, code: GOES[r], ...travel(r, s), hero: n === 0}];
  });
const steady = (r: Route, f: number, first: number, speed: number, gap: number): Bag[] => {
  const n0 = Math.ceil((140 - speed * f) / gap);
  const n1 = Math.floor((whole(r) - 140 - speed * f) / gap);
  return Array.from({length: Math.max(0, n1 - n0 + 1)}, (_, i) => n0 + i)
    .filter((n) => rand(first + n * 3.7) > 0.18) // a few places are empty
    .map((n) => ({id: first + n, code: GOES[r], ...travel(r, speed * f + gap * n)}));
};
/** Every bag in the hall at frame `f`, the case last so that nothing lies on it. On the chip the same list is the pulses in the wires. */
export const bags = (f: number): Bag[] => [
  ...steady('back', f, 200, 31, 640), ...steady('join', f, 300, 20, 600), ...steady('foot', f, 500, 27, 580), ...steady('last', f, 600, 22, 700),
  ...line(f).sort((a, b) => Number(a.hero ?? false) - Number(b.hero ?? false)),
];

/** The small wheels in the fork: flat for what goes straight on, turned for what turns off. 0 to 1. */
export const wheels = (f: number) => Math.max(...[...TURNS].map((n) => {
  const at = H.fork - (560 * n) / SPEED;
  return ramp(f, at - 10, at - 3, ease.inOut) * (1 - ramp(f, at + 8, at + 17, ease.inOut));
}));

/** The gantries over the first belt, in case units: 44 a frame, one over the label's loose end on B.tear and one over the tag on T.read. */
export const PASS = 44;
export const LABEL = {x: -45, w: 497};
export const gantries = (f: number) => [LABEL.x + PASS * (B.tear - f), TAG.x + TAG.w / 2 + PASS * (T.read - f)];

// The camera. Down to the chip it is given in case units, and after it in hall units; `inHall` takes one to the other.
export const inHall = (v: View): View => ({x: (v.x - DIE.x) / DIE.k, y: (v.y - DIE.y) / DIE.k, z: v.z * DIE.k});
const BELT: View = {x: 163, y: 0, z: 0.92};
/** The tag at the right with the edge of the case beside it, and the empty case at the left for what is printed there. */
const TAGGED: View = {x: 222, y: 0, z: 4.2};
const CHIP: View = {x: 2200, y: 1600, z: 0.34};
const FLOOR: View = {x: 2350, y: 1800, z: 0.55};
/** Where the case is in the frame when the camera keeps up with it, and how large: beside the carousel, and at the end with its smooth panel on the left
 * and the tag on the right. */
const BESIDE = {x: 960, y: 540, z: 1.25};
const CLOSE = {x: 874, y: 540, z: 2.15 / CASE};

/** From a view that rests to one that goes along with a thing. The thing's place in the frame is what moves evenly, so it can never be left behind. */
const follow = (v: View, thing: {x: number; y: number}, to: {x: number; y: number; z: number}, t: number): View => {
  const [was, z] = [see(v, thing.x, thing.y), v.z * (to.z / v.z) ** t];
  return {x: thing.x - (lerp(was.x, to.x, t) - 960) / z, y: thing.y - (lerp(was.y, to.y, t) - 540) / z, z};
};

export const camera = (f: number): View => {
  const near = between(BELT, TAGGED, ramp(f, B.dive, T.land, ease.inOut));
  const chip = between(inHall(near), CHIP, ramp(f, T.dive, C.land, ease.inOut));
  const floor = between(chip, FLOOR, ramp(f, C.down, H.real, ease.inOut));
  const c = hero(f);
  return follow(follow(floor, c, BESIDE, ramp(f, H.follow, E.curtain, ease.inOut)), c, CLOSE, ramp(f, E.close, E.land, ease.inOut));
};
