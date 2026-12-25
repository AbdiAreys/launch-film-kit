// The town as land: how loud it is at every corner at 8:40. Everything else in the film is read from this: the picture, the way, the chart and the numbers.
import {clamp01, lerp, rand} from '../../src/engine/motion.ts';
import {along} from '../../src/engine/shapes.ts';
import {type Land, heightsAlong, hill, lowWay, ridge, rough} from '../../src/engine/land.ts';
import type {Point} from '../../src/engine/stretch.ts';

export const HOME: Point = [800, 850];
export const LIBRARY: Point = [1652, 126];
/** where the two big roads cross */
export const CORNER: Point = [1292, 432];

/** The louder of two sounds, with no corner where they meet. */
const over = (a: number, b: number, k = 0.14) => {
  const d = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + (d * d * k) / 4;
};
/** The town, `horn` 0 to 1 louder on its corner. */
export const town = (horn = 0): Land => (x, y) => {
  const fine = rough(x / 34, y / 34, 9) - 0.5;
  // no wall is straight: everything is measured a little to the side of where it is
  const [u, v] = [x + 34 * (rough(x / 120, y / 120, 21) - 0.5) + 10 * fine, y + 34 * (rough(x / 120, y / 120, 22) - 0.5)];
  let h = 0.02 + 0.2 * rough(x / 210, y / 190, 3) + 0.09 * rough(x / 70, y / 70, 5);
  const [a, t] = ridge(u, v, [-300, 262], [2300, 552], 92); // the ring road, quiet where it goes under the railway
  h = over(h, Math.min(0.89, a * (0.76 - 0.66 * hill(t * 2616, 0, 1935, 0, 105) + 0.1 * Math.sin(t * 38) + 0.16 * horn * hill(x, y, CORNER[0], CORNER[1], 330))));
  const [b, s] = ridge(u, v, [1395, -300], [1165, 1400], 74); // the high street, which ends in a square with trees
  h = over(h, b * (0.7 - 0.6 * hill(s * 1715, 0, 1330, 0, 150) + 0.12 * Math.sin(s * 27)));
  h = over(h, 0.98 * hill(u, v, CORNER[0], CORNER[1], 118) * (1 + 0.26 * horn));
  h = over(h, 0.62 * hill(u, v, 1505, 735, 98));
  h = over(h, 0.5 * hill(u, v, 1010, 640, 84));
  h = over(h, 0.66 * hill(u, v, 1860, 800, 130));
  h = over(h, 0.55 * hill(u, v, 960, 130, 130));
  return clamp01(h + 0.035 * fine);
};
/** The middle of the hilltop over the crossing. The land is uneven, so it is not quite where the roads cross. */
export const TOPMOST: Point = (() => {
  const [land, sum] = [town(), [0, 0, 0]];
  for (let x = -60; x <= 60; x += 3) for (let y = -60; y <= 60; y += 3) if (land(CORNER[0] + x, CORNER[1] + y, 0, 0) > 11 / 12) [sum[0], sum[1], sum[2]] = [sum[0] + x, sum[1] + y, sum[2] + 1];
  return [CORNER[0] + sum[0] / sum[2], CORNER[1] + sum[1] / sum[2]];
})();
/** What a height is worth. */
export const decibels = (h: number) => Math.round(38 + 44 * h);

const N = 220;
const quiet = town();
export const STRAIGHT = along([HOME, LIBRARY], N);
export const LOW = along(lowWay(quiet, HOME, LIBRARY, {x: 700, y: 60, w: 1300, h: 1000}, {cell: 10, mind: 9, soften: 14}), N);
/** The walk while it is being pulled off the hills: 0 straight over them, 1 all the way down. */
export const wayAt = (t: number): Point[] => STRAIGHT.map((p, i) => [lerp(p[0], LOW[i][0], t), lerp(p[1], LOW[i][1], t)]);
export const section = (way: readonly Point[]) => heightsAlong(quiet, way, 120);
const lengthOf = (way: readonly Point[]) => way.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - way[i - 1][0], p[1] - way[i - 1][1]) : 0), 0);
/** The straight walk takes 11 minutes, and every other one what its length makes of that. */
export const minutes = (way: readonly Point[]) => Math.round((11 * lengthOf(way)) / lengthOf(STRAIGHT));

/** The houses, as corners of blocks between streets that run with the ring road. */
export const BLOCKS: Point[][] = (() => {
  const out: Point[][] = [];
  const [c, s] = [Math.cos(0.111), Math.sin(0.111)];
  for (let j = -14; j < 24; j++) {
    for (let i = -10; i < 46; i++) {
      const k = i * 97 + j * 13 + 5000;
      const [x0, y0] = [i * 52 + 7 * (rand(k) - 0.5), j * 40];
      const [w, h] = [44 - 16 * rand(k + 1) ** 3, 32 - 9 * rand(k + 2)];
      if (rand(k + 3) < 0.13) continue; // a yard, a garden
      out.push([[0, 0], [w, 0], [w, h], [w * 0.42, h], [w * 0.42, h * (0.62 + 0.38 * (rand(k + 4) > 0.5 ? 1 : 0))], [0, h * (0.62 + 0.38 * (rand(k + 4) > 0.5 ? 1 : 0))]].map(([x, y]): Point => [c * (x0 + x) - s * (y0 + y), s * (x0 + x) + c * (y0 + y) + 60]));
    }
  }
  return out;
})();
