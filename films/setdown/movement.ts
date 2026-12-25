// The watch, as arithmetic: where every part lives, where it is set down, and where it is at any frame. No React and no colour.
//
// 10 px is 1 mm. The wheels stand where a real train puts them: two that mesh are as far apart as their radii add up to, and they turn by the
// ratio of their teeth. Nobody will count, and everybody can tell.
import {clamp01, ease, lerp, ramp} from '../../src/engine/motion.ts';
import {between, type View, visits} from '../../src/engine/place.ts';
import {CAMERA, E, LONG, TICK} from './timing.ts';

export type Spot = readonly [number, number];
/** What the mat draws round: a circle, or a path as thick as `w`, filled when it is closed, written from the part's own middle. */
export type Silhouette = {r: number} | {d: string; w: number; low: number};
export const closed = (d: string) => d.endsWith('Z');
export type Kind = 'screw' | 'cock' | 'balance' | 'fork' | 'ratchet' | 'crown' | 'barrelBridge' | 'trainBridge' | 'wheel' | 'escape' | 'barrel';
export type Part = {n: number; kind: Kind; home: Spot; lay: Spot; shape: Silhouette; teeth?: number; r?: number; train?: Train; spin: number};
type Train = 'barrel' | 'centre' | 'third' | 'fourth' | 'escape';

/** The middle of the movement on the mat, and the pivots measured from there. */
export const WATCH: Spot = [-690, -10];
export const PIVOT = {
  barrel: [-80, -56], centre: [0, 0], third: [52, -62], fourth: [113.7, -39.5], escape: [108.6, 19], fork: [69.9, 64.8], balance: [25, 118], crown: [-55, -125.5],
} as const satisfies Record<string, Spot>;
/** From the fork's pivot to the balance. */
export const FORK_TURN = 130;
const SCREW = {r: 13};

/** In the order they come out. The number is the one the mat prints, and they go back from the last to the first. */
const list: Omit<Part, 'n'>[] = [
  {kind: 'screw', home: [-88, 178], lay: [-235, -400], shape: SCREW, spin: -540},
  {kind: 'cock', home: [-31, 148], lay: [-60, -400], shape: {d: 'M-57 30L56 -30', w: 46, low: 53}, spin: 0},
  {kind: 'balance', home: PIVOT.balance, lay: [190, -400], shape: {r: 82}, spin: 0},
  {kind: 'fork', home: PIVOT.fork, lay: [410, -400], shape: {d: 'M18 15L-18 -15M0 0L-36 43', w: 13, low: 50}, spin: 0},
  {kind: 'screw', home: PIVOT.barrel, lay: [560, -400], shape: SCREW, spin: -540},
  {kind: 'ratchet', home: PIVOT.barrel, lay: [705, -400], shape: {r: 44}, r: 44, teeth: 44, spin: -200},
  {kind: 'crown', home: PIVOT.crown, lay: [870, -400], shape: {r: 30}, r: 30, teeth: 30, spin: 200},
  {kind: 'screw', home: [-180, -6], lay: [-225, -115], shape: SCREW, spin: -540},
  {kind: 'screw', home: [-129, -129], lay: [-225, -40], shape: SCREW, spin: -540},
  {kind: 'screw', home: [-6, -180], lay: [-225, 35], shape: SCREW, spin: -540},
  {kind: 'barrelBridge', home: [-92, -92], lay: [40, -40], shape: {d: 'M-101 101A194 194 0 0 1 101 -101L92 26A66 66 0 0 0 26 92Z', w: 16, low: 112}, spin: 0},
  {kind: 'screw', home: [62, -178], lay: [290, -80], shape: SCREW, spin: -540},
  {kind: 'screw', home: [178, 72], lay: [290, -5], shape: SCREW, spin: -540},
  {kind: 'trainBridge', home: [115, -53], lay: [480, -40], shape: {d: 'M-53 -125C-58 -80 -72 -40 -64 -10C-54 22 -22 38 -10 74C2 96 36 108 63 125C44 88 34 40 2 12C-26 -14 -46 -60 -53 -125Z', w: 38, low: 144}, spin: 0},
  {kind: 'escape', home: PIVOT.escape, lay: [-190, 290], shape: {r: 36}, r: 36, teeth: 15, train: 'escape', spin: 200},
  {kind: 'wheel', home: PIVOT.fourth, lay: [30, 290], shape: {r: 54}, r: 54, teeth: 80, train: 'fourth', spin: -160},
  {kind: 'wheel', home: PIVOT.third, lay: [265, 290], shape: {r: 58}, r: 58, teeth: 75, train: 'third', spin: 160},
  {kind: 'wheel', home: PIVOT.centre, lay: [525, 290], shape: {r: 72}, r: 72, teeth: 80, train: 'centre', spin: -120},
  {kind: 'barrel', home: PIVOT.barrel, lay: [815, 290], shape: {r: 85}, r: 85, teeth: 80, train: 'barrel', spin: 90},
];
export const PARTS: Part[] = list.map((p, i) => ({...p, n: i + 1}));
export const LAST = PARTS[0];
const COUNT = PARTS.length;

export const seat = (p: Part): Spot => [WATCH[0] + p.home[0], WATCH[1] + p.home[1]];
/** When it touches the mat, and when it is home again. */
export const downAt = (p: Part) => E.down + E.everyDown * (p.n - 1);
export const homeAt = (p: Part) => (p === LAST ? E.runs : E.home + E.everyHome * (COUNT - p.n));
/** How many parts are out of the watch. */
export const outAt = (f: number) => PARTS.filter((p) => f >= downAt(p) && f < homeAt(p)).length;

export type Pose = {x: number; y: number; /** 0 on something, 1 as high as it is carried */ high: number; turn: number};

/** Up, over and down again. Nothing slides: a part leaves what it lay on before it goes anywhere. */
const over = (p: number, a: Spot, b: Spot, lift = 26): Pose => ({x: lerp(a[0], b[0], p), y: lerp(a[1], b[1], p) - lift * Math.sin(Math.PI * p), high: Math.sin(Math.PI * p) ** 0.8, turn: 0});

export const poseOf = (p: Part, f: number): Pose => {
  const [home, down] = [seat(p), downAt(p)];
  if (f < down) {
    const t = ramp(f, down - LONG.out, down, ease.sway);
    return {...over(t, home, p.lay), turn: p.spin * t};
  }
  if (p === LAST) {
    // carried in the tweezers, let go over its hole, and turned in
    const t = ramp(f, CAMERA.carry[0], CAMERA.carry[1], ease.inOut);
    const up = ramp(f, E.grip, E.grip + 6, ease.sway);
    const inward = ramp(f, E.turn, E.turn + LONG.turn, ease.linear);
    return {x: lerp(p.lay[0], home[0], t), y: lerp(p.lay[1], home[1], t), high: 0.6 * up * (1 - inward), turn: p.spin + 900 * inward};
  }
  const t = ramp(f, homeAt(p) - LONG.home, homeAt(p), ease.sway);
  return {...over(t, p.lay, home), turn: p.spin + p.spin * t};
};

/** The watch's own time, in ticks. It limps, stops, and runs again on the frame the last screw lands. */
const step = (f: number) => {
  const whole = Math.floor(f / TICK);
  return whole + clamp01((f - whole * TICK) / 1.6);
};
export const ticks = (f: number) => (f < E.runs ? Math.min(step(f), E.stops / TICK) : E.stops / TICK + 1 + step(f - E.runs));
/** While the wheels are in and the fork is not, nothing holds them: the train runs free, and the fork stops it dead. */
const free = (f: number) => {
  const escape = PARTS.find((p) => p.kind === 'escape')!;
  const fork = PARTS.find((p) => p.kind === 'fork')!;
  return 620 * ramp(f, homeAt(escape), homeAt(fork), (t) => t * t * (1.6 - 0.6 * t));
};
/** How far each wheel has turned, in degrees. A tooth of the escape wheel goes by every second tick. */
export const trainTurn = (f: number, which: Train) => {
  const escape = 12 * ticks(f) + free(f);
  const fourth = (-escape * 7) / 80;
  const third = (-fourth * 10) / 75;
  const centre = (-third * 10) / 80;
  return {escape, fourth, third, centre, barrel: (-centre * 12) / 80}[which];
};
/** The balance swings once in two ticks, and passes the middle on each. */
export const swing = (f: number) => {
  const far = f < E.runs ? 78 * (1 - ramp(f, 0, E.stops, ease.linear)) : 78 * ramp(f, E.runs, E.runs + 18, ease.out);
  return far * Math.sin((Math.PI * (f < E.runs ? f : f - E.runs)) / TICK);
};
/** The fork knocks from side to side, once a tick. */
export const knocked = (f: number) => {
  const t = ticks(f);
  const whole = Math.floor(t);
  return 7 * lerp(whole % 2 ? -1 : 1, whole % 2 ? 1 : -1, t - whole);
};

// ---- the camera
const STOPPED: View = {x: -540, y: -10, z: 1.85};
const WHOLE: View = {x: 45, y: 0, z: 0.62};
const MID: View = {x: -40, y: 20, z: 0.98};
const TRAIN: View = {x: -650, y: -10, z: 1.95};
const FOUND: View = {x: LAST.lay[0] + 36, y: LAST.lay[1], z: 4.8};
/** The hole on the left and the balance on the right: the cause and what it does, in one picture. */
const SEAT: View = {x: seat(LAST)[0] + 46, y: seat(LAST)[1] - 22, z: 4};
const go = (c: readonly [number, number], v: View, e = ease.travel) => [c[0], c[1], v, e] as const;

export const cameraAt = (f: number): View => {
  if (f < CAMERA.carry[0]) return visits(f, STOPPED, [go(CAMERA.back, WHOLE), go(CAMERA.mid, MID), go(CAMERA.train, TRAIN), go(CAMERA.whole, WHOLE), go(CAMERA.dive, FOUND, ease.inOut)]);
  if (f < CAMERA.end[0]) {
    // it goes with the screw, and draws back a little on the way so that the eye can follow
    const t = ramp(f, CAMERA.carry[0], CAMERA.carry[1], ease.inOut);
    return {x: lerp(FOUND.x, SEAT.x, t), y: lerp(FOUND.y, SEAT.y, t), z: lerp(FOUND.z, SEAT.z, t) * (1 - 0.5 * Math.sin(Math.PI * t))};
  }
  return between(SEAT, WHOLE, ramp(f, CAMERA.end[0], CAMERA.end[1], ease.inOut));
};
