// The one place: a painted bedroom, measured on the painting. Everything in the film is in these units, 4 to a pixel of the painting at
// 1400 wide, so the product, the words, the water and the Moon can all be put where the painter put a glazing bar or a sill.

/** The wall as we have it: the painting's own, and to its left the same panelling again. */
export const WALL = {x: -1344, y: 68, w: 6876, h: 3552};
/** The part of it that the camera goes close to, cut from the full scan. */
export const SHARP = {x: 1680, y: 688, w: 1624, h: 944};
/** The sill, and the skirting. The first is where the sea and the storm stand, the second is where the wall does. */
export const SILL = 2580;
export const FOOT = 3580;

/** The glass: four panes across and six down, three above the transom and three below. */
const ACROSS = [[1932, 2144], [2176, 2392], [2580, 2792], [2824, 3040]] as const;
const DOWN = [[412, 696], [732, 1020], [1052, 1340], [1532, 1804], [1848, 2120], [2164, 2452]] as const;
export type Pane = {c: number; r: number; x: number; y: number; w: number; h: number};
export const PANES: readonly Pane[] = DOWN.flatMap(([y, y1], r) => ACROSS.map(([x, x1], c) => ({c, r, x, y, w: x1 - x, h: y1 - y})));
export const pane = (c: number, r: number) => PANES[r * 4 + c];
/** All the glass as one outline, for one picture behind every bar. */
export const GLASS = PANES.map((p) => `M${p.x} ${p.y}h${p.w}v${p.h}h${-p.w}Z`).join('');
/** The board between the two rows of windows. The product writes what it is playing on it, in line with the names in the panes. */
export const TRANSOM = {left: 1948, right: 3024, base: 1449};

/** The bay on the Moon, at the size at which its horizon is at the eye of somebody who stands in the room. */
export const MOON = {x: -6349, y: -841, w: 16608, h: 5514};
export const RIDGE = {x: 1841, y: 920, w: 1321, h: 1641};
/** Where a point of the wall falls on the dust when the light comes from behind it. `long` is how low the light is. */
export const fall = (x: number, y: number, long: number) => {
  const t = (FOOT - y) * long;
  return `${(x + (x - 1880) * t * 0.0003 + 0.1 * t).toFixed(1)} ${(FOOT + t).toFixed(1)}`;
};
