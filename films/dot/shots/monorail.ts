import {mixP, type P} from '../kit';

// The name of the second product, written the way its lines are drawn: one line from the first letter to the last, upright, made of straights
// and quarter circles, all on the same track. After the last letter the line runs on, turns back over the name and closes into a switch.

/** The switch the line ends as. The next shot starts from here. */
export const PILL = {x: 960, y: 540, w: 560, h: 280, line: 33};
export const KNOB = {r: 100, x: PILL.x - PILL.w / 2 + PILL.h / 2};

/** The foot of the first letter's way in, on the line all letters stand on. */
const START: P = [205, 672];
/** Height of a small letter, half the width of an arch, the turn from the track into a letter, the space between two letters. */
const [HIGH, ARCH, TURN, SPACE] = [190, 58, 42, 12];
const TALL = 350;

const pts: P[] = [START];
const here = () => pts[pts.length - 1];
const by = (dx: number, dy: number) => pts.push([here()[0] + dx, here()[1] + dy]);
/** An arc about a middle given from here, over `sweep` quarter turns; positive is clockwise on the screen. */
const arc = (cx: number, cy: number, sweep: number) => {
  const [x, y] = [here()[0] + cx, here()[1] + cy];
  const [r, a0] = [Math.hypot(cx, cy), Math.atan2(-cy, -cx)];
  const n = Math.ceil(Math.abs(sweep) * 14);
  for (let i = 1; i <= n; i++) {
    const a = a0 + ((sweep * Math.PI) / 2) * (i / n);
    pts.push([x + r * Math.cos(a), y + r * Math.sin(a)]);
  }
};
/** From the track up into a stem, and from a stem back on to the track. */
const rise = () => arc(0, -TURN, -1);
const land = () => arc(TURN, 0, -1);
const stem = (h: number) => by(0, -(h - TURN));
/** Up the stem, over and down: one arch of an m or an n, from a stem's foot. */
const arch = () => {
  by(0, -(HIGH - TURN - ARCH));
  arc(ARCH, 0, 2);
  by(0, HIGH - TURN - ARCH);
};
const ring = () => {
  by(SPACE + HIGH / 2, 0);
  arc(0, -HIGH / 2, -4);
};

// m
rise(); arch(); by(0, TURN); by(0, -TURN); arch(); land();
// o
ring(); by(HIGH / 2 + SPACE, 0);
// n
rise(); arch(); land();
// o
ring(); by(HIGH / 2 + SPACE, 0);
// r: up, a short arm, and back the same way
rise(); by(0, -(HIGH - TURN - ARCH)); arc(ARCH, 0, 1.55); { const a = pts.slice(-Math.ceil(1.55 * 14) - 1, -1).reverse(); pts.push(...a); } by(0, HIGH - TURN - ARCH); land();
by(58, 0);
// a: a ring, and a stem at its side
ring(); arc(0, -HIGH / 2, -1); by(0, -HIGH / 2); by(0, HIGH - TURN); land(); by(SPACE, 0);
// i
rise(); stem(HIGH);
export const TITTLE: P = [here()[0], here()[1] - 96];
by(0, HIGH - TURN); land(); by(SPACE, 0);
// l
rise(); stem(TALL); by(0, TALL - TURN); land(); by(24, 0);
const written = pts.length - 1;
// on, back over the top, and round the switch
{
  const [x, y] = here();
  const top = PILL.y - PILL.h / 2;
  by(Math.max(0, 1700 - x), 0);
  arc(0, -(y - top) / 2, -2);
}
by(PILL.x + PILL.w / 2 - PILL.h / 2 - here()[0], 0);
const closing = pts.length - 1;
by(-(PILL.w - PILL.h), 0);
arc(0, PILL.h / 2, -2);
by(PILL.w - PILL.h, 0);
arc(0, -PILL.h / 2, -2);

const len = [0];
for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
export const along = (s: number): P => {
  const v = Math.min(len[len.length - 1], Math.max(0, s));
  let i = 1;
  while (i < len.length - 1 && len[i] < v) i++;
  return mixP(pts[i - 1], pts[i], (v - len[i - 1]) / (len[i] - len[i - 1] || 1));
};
/** The line as a path; how long it is when the name is written, and the length of the loop it ends in. */
export const NAME = {x: START[0], y: START[1], d: `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}`, end: len[written], total: len[len.length - 1], loop: len[len.length - 1] - len[closing]};
