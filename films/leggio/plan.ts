// Where everything is, at every frame. The film is one place in world pixels: the parts lie in a list from y = 0 down, 18 rows of 150, and
// the stage is under the last screenful of them. Nothing here draws.
import {clamp01, ease, lerp, ramp} from '../../src/engine/motion.ts';
import {between, visits, type View} from '../../src/engine/place.ts';
import {BAR} from './music/engrave.ts';
import {CUT, OPENED, PARTS, VIOLINS} from './music/parts.ts';
import {AT} from './timing.ts';

// ---- the list ----
export const SPACE = 11; // one space of a stave
export const ROW = 150;
export const STAVE = {x: 392, y: 52, h: 4 * SPACE};
export const BAR_W = BAR * SPACE;
export const LABEL_X = 60;
export const FIRST_X = 500; // bar 47 begins
export const CUT_X = FIRST_X + CUT.from * BAR_W;
export const CUT_W = CUT.bars * BAR_W;
export const TAIL_BARS = PARTS[0].bars.length - CUT.from - CUT.bars;
const GAP = 150;

/** How far the pencil and the fold have got in one part. Ours is first; the others follow from the top of the list down. */
export const change = (f: number, part: number) => {
  if (part === VIOLINS) return {strike: lerp(0.6, 1, ramp(f, AT.cut.strike, AT.cut.land, ease.arrive)), open: 1 - ramp(f, AT.one.fold, AT.one.shut, ease.inOut), lit: 1};
  const s = AT.all.spread + Math.min(OPENED.indexOf(part) - 1, 4) * 6;
  const done = ramp(f, s + 9, s + 27, ease.inOut);
  return {strike: ramp(f, s, s + 10, ease.sway), open: 1 - done, lit: done};
};

/** The room under the first violins that the second line stands in. */
export const gap = (f: number) => GAP * ramp(f, AT.one.gap, AT.one.gap + 16, ease.travel) * (1 - ramp(f, AT.one.close, AT.one.close + 16, ease.inOut));

/** Top of a row, and how far it is off the table. The one we follow is picked up, goes furthest and lands last. */
export const rowAt = (f: number, part: number) => {
  const from = OPENED.indexOf(part);
  if (part === VIOLINS) return {y: ROW * lerp(from, part, ramp(f, AT.score.ride, AT.score.land, ease.inOut)), lift: ramp(f, AT.score.lift, AT.score.lift + 6) * (1 - ramp(f, AT.score.land - 6, AT.score.land + 1, ease.inOut))};
  const s = AT.score.lift + (part % 6) * 1.5;
  return {y: ROW * lerp(from, part, ramp(f, s, s + 44, ease.inOut)) + (from > 0 ? gap(f) : 0), lift: 0};
};

/** Instruments of one kind share their bar lines. */
const KINDS = [[0, 7], [8, 11], [12, 12], [13, 17]];
export const joined = (part: number) => {
  const [a, b] = KINDS.find(([p, q]) => part >= p && part <= q) as number[];
  return {above: part > a, below: part < b};
};

// ---- the stage ----
export const STAGE_Y = PARTS.length * ROW - 1080;
export const BOARD = 46;
export const LEAF = {w: 62, h: 84};
/** One leaf in the pixels of the list: the first line on it is the row it was. */
export const SHEET = {w: 760, h: (760 * LEAF.h) / LEAF.w};
/** The orchestra is not in the middle: it runs out of the frame on the right and below, and the floor on the left is free for the words. */
export const PODIUM = {x: 1290, y: STAGE_Y + 204};

export type Seat = {part: number; desk: number; x: number; y: number; turn: number; chairs: number; rank: number};
const WIDE = 1.27;
/** [part, desk, rank, degrees from the middle]. We look from behind the orchestra, so the first violins are on the right. */
const RANKS = [222, 388, 548, 698, 854];
const PLAN: [string, number, number, number][] = [
  ['Violin I', 0, 0, 66], ['Violin II', 0, 0, 22], ['Viola', 0, 0, -22], ['Cello', 0, 0, -66],
  ['Violin I', 1, 1, 73], ['Violin I', 2, 1, 49], ['Violin II', 1, 1, 26], ['Violin II', 2, 1, 7], ['Viola', 1, 1, -13], ['Cello', 1, 1, -38], ['Cello', 2, 1, -66],
  ['Violin I', 3, 2, 68], ['Violin I', 4, 2, 53], ['Violin II', 3, 2, 38], ['Flute 1', 0, 2, 22], ['Flute 2', 0, 2, 9], ['Oboe 1', 0, 2, -4], ['Oboe 2', 0, 2, -17], ['Viola', 2, 2, -32], ['Double bass', 0, 2, -57],
  ['Trumpet 2', 0, 3, 47], ['Trumpet 1', 0, 3, 36], ['Clarinet 2', 0, 3, 23], ['Clarinet 1', 0, 3, 12], ['Bassoon 1', 0, 3, 0], ['Bassoon 2', 0, 3, -11], ['Horn 1', 0, 3, -23], ['Horn 2', 0, 3, -34],
  ['Timpani', 0, 4, 5],
];
export const SEATS: Seat[] = PLAN.map(([name, desk, rank, deg]) => {
  const a = (deg * Math.PI) / 180;
  const [dx, dy] = [WIDE * RANKS[rank] * Math.sin(a), RANKS[rank] * Math.cos(a)];
  const part = PARTS.findIndex((p) => p.name === name);
  return {part, desk, rank, x: PODIUM.x + dx, y: PODIUM.y + dy, turn: (-Math.atan2(dx, dy) * 180) / Math.PI, chairs: PARTS[part].players / PARTS[part].stands};
});
export const OURS = SEATS[0];

/** A row leaves the score, the bottom one first, so that the stage comes out from under them. It gets smaller, turns late, and lands on its stand;
 * the other half of the sheet opens there. */
export const flight = (f: number, seat: Seat) => {
  const go = AT.stage.deal + (PARTS.length - 1 - seat.part) * 0.6 + seat.desk * 0.8;
  const t = ramp(f, go, go + 23, ease.inOut);
  const size = (a: number, b: number) => a * (b / a) ** t;
  const w = size(1920, LEAF.w);
  const u = (t + (1920 - w) / (1920 - LEAF.w)) / 2;
  const r = (seat.turn * Math.PI) / 180;
  return {
    t,
    w,
    h: size(ROW, LEAF.h),
    scale: size(1, LEAF.w / SHEET.w),
    x: lerp(960, seat.x - (LEAF.w / 2) * Math.cos(r), u),
    y: lerp((seat.part + 0.5) * ROW, seat.y - (LEAF.w / 2) * Math.sin(r), u),
    turn: seat.turn * t ** 1.7,
    open: ramp(f, go + 18, go + 27, ease.inOut),
  };
};

/** 0 to 1: the page goes over. The desks near the conductor are a frame ahead of the ones behind them. */
export const turning = (f: number, seat: Seat) => ramp(f, AT.turn.page + seat.rank * 0.8, AT.turn.over - 3 + seat.rank * 0.8, ease.inOut);

// ---- the camera ----
const PENCIL: View = {x: 1420, y: 100, z: 3.6};
/** Close enough to read, so the strips run out of the frame. Its lower edge falls between two of them, with the gap open and shut. */
const LIST: View = {x: 960 / 1.35, y: 245, z: 1.35};
const STAGE: View = {x: 960, y: STAGE_Y + 540, z: 1};
/** The last card is one open sheet, and the frame is just inside its edges. */
const PAGE: View = {x: OURS.x, y: OURS.y, z: 1932 / (2 * LEAF.w)};

/** Down the list beside the strip we follow, a little further back all the way, with the left edge of the paper on the left edge of the frame. */
const ride = (t: number): View => {
  const z = LIST.z * (STAGE.z / LIST.z) ** t;
  return {x: 960 / z, y: lerp(LIST.y, STAGE.y, t), z};
};

export const camera = (f: number): View & {roll: number} => {
  const down = ramp(f, AT.score.ride, AT.score.land + 2, ease.inOut);
  const dive = ramp(f, AT.turn.dive, AT.name.sing[0], ease.inOut);
  const v = down > 0 ? ride(down) : visits(f, PENCIL, [
    [AT.cut.strike, AT.cut.land, {...PENCIL, x: 1640}, ease.arrive],
    [AT.cut.pull, AT.cut.pull + 24, LIST],
  ]);
  return {...(dive > 0 ? between(v, PAGE, dive) : v), roll: -OURS.turn * clamp01(dive)};
};

/** The stretches that move fast enough to blur. */
export const FAST: [number, number][] = [
  [AT.cut.strike, AT.cut.land],
  [AT.cut.pull, AT.one.shut],
  [AT.one.gap, AT.one.gap + 16],
  [AT.one.close, AT.one.close + 16],
  [AT.all.spread, AT.all.done],
  [AT.score.lift, AT.score.land + 3],
  [AT.stage.deal, AT.stage.landed + 3],
  [AT.turn.page, AT.turn.over + 2],
  [AT.turn.dive, AT.name.sing[0] - 1],
];
