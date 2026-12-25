// The page: one working week of an invented calendar, in the page's own pixels, and where everything on it is at each frame. No React here, so a plain
// script can ask it anything.
import {ease, keyed, lerp, ramp} from '../../src/engine/motion.ts';
import {zoomed} from '../../src/engine/shapes.ts';
import {type Plate, type Sun, type View, type Wall, blend, lateness} from '../../src/engine/sun.ts';
import {T, when} from './timing.ts';

export const HOUR = 90;
export const NINE = 460;
export const GUTTER = 130;
export const DAY = 390;
export const yOf = (hour: number) => NINE + (hour - 9) * HOUR;
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;
export const DATES = [12, 13, 14, 15, 16] as const;

export const C = {
  noon: '#FFF3DF', evening: '#FF9E85',
  shadeNoon: '#7F74E6', shadeEvening: '#5C40D6', rim: '#FF6A3D',
  ink: '#2C1045',
  card: '#FFFBF2', cardSide: '#8C6CC4',
  sun: '#FFE03D', sunSide: '#D4622C',
};

export const SAYS = ['A meeting is longer', 'than it looks.'] as const;
/** The sentence, cut where it comes apart: the middle word stays and is the first half of the name. */
export const ANSWER = ['Nothing after ', 'noon', '.', 'ward'] as const;
export const KEY = 'Move before noon';
export const LINE = 'Meetings before noon. Afternoons in the sun.';
export const ADDRESS = 'noonward.example';
export const BACK = 'Back to work at 4:40';

/** Day, first hour, hours, what it is, and how tall it stands: how much of the day it takes with it. */
type Meeting = {day: number; at: number; long: number; title: string; tall: number};
export const HERO = 'Quick sync';
/** Its day: the second. The first sentence begins up on the left, and from here the eye has a third less way to go to it than from Thursday. */
export const HERO_DAY = 1;
export const WEEK: readonly Meeting[] = [
  {day: 0, at: 9.5, long: 0.5, title: 'Stand-up', tall: 42},
  {day: 0, at: 11.5, long: 0.5, title: 'One to one', tall: 56},
  {day: 0, at: 15, long: 1, title: 'Planning', tall: 60},
  {day: 1, at: 10, long: 0.5, title: 'Budget', tall: 50},
  {day: HERO_DAY, at: 14, long: 0.5, title: HERO, tall: 75},
  {day: 2, at: 9.5, long: 0.5, title: 'Stand-up', tall: 42},
  {day: 2, at: 12, long: 0.5, title: 'Demo', tall: 66},
  {day: 2, at: 15.5, long: 0.5, title: 'Retro', tall: 54},
  {day: 3, at: 9.5, long: 0.5, title: 'Stand-up', tall: 66},
  {day: 3, at: 11, long: 1, title: 'Roadmap', tall: 24},
  {day: 3, at: 14, long: 0.5, title: 'Check-in', tall: 40},
  {day: 3, at: 16, long: 0.5, title: 'Vendor call', tall: 46},
  {day: 4, at: 10, long: 0.5, title: 'Hiring chat', tall: 74},
  {day: 4, at: 12, long: 1, title: 'Design review', tall: 22},
];
/** Where the shadow of the yellow meeting ends when the sun is where the first shot leaves it: 2:30 and 75 x 2.6 px, which is 4:40. */
export const LATE = 2.6;
export const BACK_AT = 14.5 + (75 * LATE) / HOUR;

/** The first free half hour once the meetings of a day stand one after the other from half past nine. */
const closed = WEEK.map((m, i) => 9.5 + WEEK.slice(0, i).filter((o) => o.day === m.day).reduce((n, o) => n + o.long, 0));

const W = {fall: when('long', 'fall'), touch: when('long', 'touch'), pull: when('week', 'pull'), wall: when('week', 'wall'), reads: when('week', 'reads'), pointer: when('week', 'pointer'), press: when('noon', 'press'), climb: when('noon', 'climb'), gather: when('noon', 'gather'), overhead: when('noon', 'overhead'), lands: when('noon', 'lands'), sink: when('close', 'sink'), square: when('close', 'square'), evening: when('close', 'evening'), name: when('close', 'name')};
const END = T.close.to;

/** One sun for everything. While something is read it creeps to the side and the camera rests. It stands
 * still once, at noon. */
export const sunAt = (f: number): Sun => [
  keyed(f, [[W.fall - 10, -0.6], [W.touch, 0.1, ease.sway], [W.pull, 0.13, ease.linear], [W.reads, 0.2, ease.inOut], [W.climb, 0.25, ease.linear], [W.overhead, 0, ease.inOut], [W.evening, 0], [W.name, 1.12, ease.inOut], [END, 1.2, ease.linear]]),
  keyed(f, [[W.fall - 10, 0], [W.touch, LATE, ease.sway], [W.pull, LATE], [W.reads, 3.1, ease.inOut], [W.climb, 3.1], [W.overhead, 0, ease.inOut], [W.evening, 0], [W.name, 1.12, ease.inOut], [END, 1.17, ease.linear]]),
];
export const groundAt = (f: number) => blend(C.noon, C.evening, lateness(sunAt(f), 2));
export const shadeAt = (f: number) => blend(C.shadeNoon, C.shadeEvening, lateness(sunAt(f), 2));

/** Where the word "noon" stands from the moment it is sharp until the film ends, and how large. The sentence, the mark and the camera are laid out from it. */
export const NOON = {x: 1290, y: 913, size: 184, tracking: -4};
export const LIFT = 0.35;
/** The middle of the yellow meeting's day: where the first shot looks. */
const CLOSE = GUTTER + (HERO_DAY + 0.5) * DAY;
export const viewAt = (f: number): View => {
  const k = (keys: [number, number, ((t: number) => number)?][]) => keyed(f, keys);
  const [a, b, c, d] = [W.pull, W.reads, W.climb, W.sink];
  const zoom = Math.exp(k([[W.fall - 12, Math.log(3.3)], [W.touch, Math.log(2.9), ease.arrive], [a, Math.log(2.9)], [b, Math.log(0.86), ease.inOut], [c, Math.log(0.86)], [W.lands, Math.log(0.92), ease.inOut], [d, Math.log(0.92)], [W.name, Math.log(1.24), ease.inOut]]));
  return {
    x: k([[W.touch, CLOSE], [a, CLOSE], [b, 1040, ease.inOut], [c, 1040], [W.lands, 1100, ease.inOut], [d, 1100], [W.name, NOON.x + 174, ease.inOut]]),
    y: k([[W.fall - 12, 975], [W.touch, 1015, ease.arrive], [a, 1015], [b, 582, ease.inOut], [c, 582], [W.lands, 740, ease.inOut], [d, 740], [W.name, NOON.y - 12, ease.inOut]]),
    zoom, lift: LIFT,
  };
};

export type Standing = {id: string; title: string; box: [number, number, number, number]; r: number; tall: number; flat: number; words: number; hero: boolean; long: number};
export const MARK: [number, number, number, number] = [NOON.x - 417, NOON.y - 130, 184, 184];
export const meetingsAt = (f: number): Standing[] =>
  WEEK.map((m, i) => {
    const hero = m.title === HERO;
    const nth = Math.abs(m.day - HERO_DAY) + (m.day + i) % 3;
    const go = ramp(f, W.gather + nth, W.gather + nth + 26, ease.inOut);
    const box: [number, number, number, number] = [GUTTER + m.day * DAY + 14, yOf(lerp(m.at, closed[i], go)) + 1.5, DAY - 28, m.long * HOUR - 3];
    // down first, and only then into the colour of the page: a thing that is nearly flat and nearly gone leaves its outline behind
    const gone = ramp(f, W.sink + nth, W.sink + nth + 9, ease.in);
    const base = {id: `${m.day}-${m.at}`, title: m.title, long: m.long, hero};
    if (!hero) return {...base, box, r: 6, tall: m.tall * (1 - gone), flat: ramp(f, W.sink + nth + 8, W.sink + nth + 14, ease.linear), words: 1 - ramp(f, W.sink + nth, W.sink + nth + 8, ease.linear)};
    // to the left first and down second, so that neither it nor its shade ever lies on the word that stays
    const t = ramp(f, W.square, W.name - 9, ease.inOut);
    const low = ramp(f, W.square + 13, W.name, ease.inOut);
    return {...base, box: box.map((v, k) => lerp(v, MARK[k], k % 2 ? low : t)) as [number, number, number, number], r: lerp(6, 17, t), tall: lerp(m.tall, 152, low), flat: 0, words: 1 - ramp(f, W.square, W.square + 8, ease.linear)};
  });

export const KEY_BOX: [number, number, number, number] = [1668, 176, 398, 112];
/** The key goes down, and once its work is done it goes all the way into the page. */
export const keyTall = (f: number) => lerp(20, 6, ramp(f, W.press - 2, W.press + 1, ease.out)) * (1 - ramp(f, W.gather + 8, W.gather + 18, ease.inOut));
export const keyFlat = (f: number) => ramp(f, W.gather + 10, W.gather + 22, ease.linear);

/** The wall with the first sentence cut out of it. It tips up as the camera draws back, and the climbing sun folds its light away again. */
export const wallAt = (f: number, font: string): Wall[] =>
  f < W.wall || f >= W.overhead ? [] : [{
    at: [-400, -60], w: 1990, h: 434, reach: 3.1, up: ramp(f, W.wall, W.reads, ease.travel),
    cuts: SAYS.map((text, i) => ({text, font: `500 160px ${font}`, x: 400 + GUTTER, y: 192 + i * 168, tracking: -2.8})),
  }];

/** Words that come down out of the sky until their shade is sharp. When the week sinks, the sentence goes up again but for one word, and the rest of the name
 * comes down beside it. `wide` is how wide the four pieces of ANSWER are. */
export const platesAt = (f: number, font: string, wide: readonly number[]): Plate[] => {
  const [before, noon, stop, ward] = ANSWER;
  const say = (text: string, x: number) => ({text, font: `500 ${NOON.size}px ${font}`, x, y: NOON.y, tracking: NOON.tracking});
  const out: Plate[] = [];
  const a = [W.lands - 18, W.lands] as const;
  if (f < a[0]) return out;
  const down = ramp(f, a[0], a[1], ease.out);
  const haze = 1 - ramp(f, a[0], a[0] + 6, ease.linear);
  out.push({high: zoomed(12000, 20, down), thin: haze, cuts: [say(noon, NOON.x)]});
  if (f < W.sink + 14) {
    const up = ramp(f, W.sink, W.sink + 14, ease.in);
    out.push({high: zoomed(12000, 20, down - up), thin: haze + ramp(f, W.sink + 6, W.sink + 14, ease.linear), cuts: [say(before, NOON.x - wide[0]), say(stop, NOON.x + wide[1])]});
  }
  const n = [W.name - 14, W.name + 4] as const;
  if (f >= n[0]) out.push({high: zoomed(7000, 20, ramp(f, n[0], n[1], ease.out)), thin: 1 - ramp(f, n[0], n[0] + 6, ease.linear), cuts: [say(ward, NOON.x + wide[1])]});
  return out;
};

/** The person: where the pointer is on the page and how high over it. It stays low, a finger's width over the key, so that its shade is at its heel and is never
 * taken for a second pointer, and it stops beside the words on the key, not on them. */
export const pointerAt = (f: number) => {
  const come = ramp(f, W.pointer, W.press - 3, ease.travel);
  const go = ramp(f, W.press + 8, W.press + 30, ease.in);
  const down = ramp(f, W.press - 4, W.press, ease.inOut) - ramp(f, W.press + 3, W.press + 10, ease.out);
  return {x: lerp(2230, 2016, come) + 380 * go, y: lerp(690, 226, come) + 60 * Math.sin(Math.PI * come) - 160 * go, high: 27 - 19 * down, here: f >= W.pointer && f < W.press + 31};
};
/** The line the shadow of the yellow meeting reaches, and the words under it: they are there while it is true. */
export const backAt = (f: number) => ramp(f, W.touch - 7, W.touch + 5, ease.out) * (1 - ramp(f, W.pull + 2, W.pull + 9, ease.linear));
/** How long the other meetings are is printed on them only while the camera is close. From afar it would be 9 pixels high and in nobody's way but the eye's. */
export const nearAt = (f: number) => 1 - ramp(f, W.pull + 4, W.reads - 12, ease.linear);
/** What is printed on the page leaves as the page becomes the ground of the name. The noon line stays. */
export const printAt = (f: number) => 1 - ramp(f, W.sink + 2, W.sink + 18, ease.inOut);
