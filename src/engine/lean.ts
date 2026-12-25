// A ground made of thousands of marks that lean, like the nap of brushed cloth. Nothing on it changes colour by itself: a mark is dark when it
// lies along the light and bright when it lies across it. So whatever turns the marks can be seen: an edge that combs them, a pointer that runs
// through them, a ring that spreads from a press, and words, which are only marks that lean the other way. Pure maths, no browser, no colour.
// Nap.tsx draws it. How to use it, with a scene: docs/tastes/nap.md.
import {clamp01, lerp, rand} from './motion.ts';
import type {Point} from './stretch.ts';

/** Every mark of a cloth: where its middle is, and a number of its own from 0 to 1 that never changes. One mark is one real thing of the
 * product (a payment, a row, a request), so `cols` x `rows` is a number the film may say. */
export type Cloth = {cols: number; rows: number; w: number; h: number; n: number; x: Float32Array; y: Float32Array; own: Float32Array};

/** `loose` is how far a mark may stand from its place in the grid, as a share of the step: 0 is a printed grid, 1 hides it. */
export const clothOf = (cols: number, rows: number, w: number, h: number, loose = 0.7): Cloth => {
  const n = cols * rows;
  const cloth = {cols, rows, w, h, n, x: new Float32Array(n), y: new Float32Array(n), own: new Float32Array(n)};
  for (let i = 0; i < n; i++) {
    cloth.x[i] = (((i % cols) + 0.5 + loose * (rand(i + 1) - 0.5)) * w) / cols;
    cloth.y[i] = ((Math.floor(i / cols) + 0.5 + loose * (rand(i + 90001) - 0.5)) * h) / rows;
    cloth.own[i] = rand(i + 180001);
  }
  return cloth;
};

/** A number for a place on the cloth. `own` is the mark's own number. */
export type Field = (x: number, y: number, own: number) => number;
/** Something that turns marks: how far each has turned, 0 to 1, and the angle it ends at. Angles are degrees, 0 to the right and 90 down.
 * They are not shortened: from 4 to 184 a mark goes all the way over, through its brightest, and ends lying as it lay. */
export type Turn = {by: Field; to: number | Field; /** take the short way: a mark has no head, so half a turn more or less looks the same */ short?: boolean};

const soft = (t: number) => t * t * (3 - 2 * t);

/** The angle of every mark after all the turns, in the order they are written. Later ones win where they reach. */
export const leans = (cloth: Cloth, rest: number | Field, turns: readonly Turn[], out = new Float32Array(cloth.n)) => {
  for (let i = 0; i < cloth.n; i++) {
    const [x, y, own] = [cloth.x[i], cloth.y[i], cloth.own[i]];
    let a = typeof rest === 'number' ? rest : rest(x, y, own);
    for (const t of turns) {
      const by = t.by(x, y, own);
      if (by <= 0) continue;
      const to = typeof t.to === 'number' ? t.to : t.to(x, y, own);
      a = lerp(a, t.short ? a + ((((to - a + 90) % 180) + 180) % 180) - 90 : to, Math.min(1, by));
    }
    out[i] = a;
  }
  return out;
};

/** How bright a mark is, 0 to 1, for the angle it lies at and the angle the light comes from. */
export const sheen = (lean: number, light: number) => Math.abs(Math.sin(((lean - light) * Math.PI) / 180)) ** 1.3;

/** An edge that combs the cloth from one point to another. `p` is how far it has gone, 0 before the first mark and 1 past the last: drive it
 * with `ramp`. `wide` is how long one mark takes, as a share of the way. `teeth` gives the edge that many teeth, some a little ahead of
 * others, and `bow` curves it: a hand leads with its middle. */
export const comb = (p: number, from: Point, to: Point, {wide = 0.12, teeth = 0, bow = 0}: {wide?: number; teeth?: number; bow?: number} = {}): Field => {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const long = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / long, dy / long];
  // the furthest any mark can be behind the middle of the edge, so that 0 is before all of them and 1 after
  const late = bow + (teeth ? 0.05 : 0) + 0.03;
  const at = lerp(-wide, 1 + late, p);
  return (x, y, own) => {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    const along = ((x - from[0]) * ux + (y - from[1]) * uy) / long;
    const side = ((y - from[1]) * ux - (x - from[0]) * uy) / long;
    const tooth = teeth ? 0.05 * rand(Math.floor((side + 2) * teeth)) : 0;
    return soft(clamp01((at + wide - along - Math.min(bow, bow * 4 * side * side) - tooth - 0.03 * own) / wide));
  };
};

/** A ring that spreads from a point and leaves everything inside it turned. `r` is its radius in pixels, `wide` the band that is turning. */
export const ring = (r: number, from: Point, wide = 160): Field => (x, y, own) => soft(clamp01((r - Math.hypot(x - from[0], y - from[1]) - 0.35 * wide * own) / wide));

/** What a moving thing leaves behind it. `path` is where it has been so far, one point a frame, the newest last: the marks within `wide` of it
 * have been pushed the way it was going. Give the points up to now and it cannot run ahead of the pointer that draws it. */
export const wake = (path: readonly Point[], wide: number): Turn => {
  // the nearest stretch of the path, remembered for the mark that is asked for twice: once for how far, once for which way
  let [lastX, lastY, by, way] = [NaN, NaN, 0, 0];
  const find = (x: number, y: number, own: number) => {
    if (x === lastX && y === lastY) return;
    [lastX, lastY, by, way] = [x, y, 0, 0];
    for (let i = path.length - 1; i > 0; i--) {
      const [[ax, ay], [bx, by_]] = [path[i - 1], path[i]];
      const [vx, vy] = [bx - ax, by_ - ay];
      const l2 = vx * vx + vy * vy;
      if (l2 < 1e-6) continue;
      const u = clamp01(((x - ax) * vx + (y - ay) * vy) / l2);
      const d = Math.hypot(x - ax - vx * u, y - ay - vy * u) / wide;
      const reach = soft(clamp01((1 - d - 0.25 * own) / 0.45));
      if (reach > by) [by, way] = [reach, (Math.atan2(vy, vx) * 180) / Math.PI];
    }
  };
  return {
    by: (x, y, own) => (find(x, y, own), by),
    to: (x, y, own) => (find(x, y, own), way),
    short: true,
  };
};

/** How far outside a sheet a point is: 0 anywhere under it. `half` is half its width and half its height. */
export const outside = (x: number, y: number, at: Point, half: Point) => Math.hypot(Math.max(0, Math.abs(x - at[0]) - half[0]), Math.max(0, Math.abs(y - at[1]) - half[1]));

/** What a sheet does to the pile it lies in: the marks within `wide` of its edge stand up against it, some leaning over it and some away.
 * Under it they are pressed flat, to `flat`. Draw the ones nearest the edge again on top of the sheet, and it lies in the cloth and not on it. */
export const nest = (at: Point, half: Point, flat: number, wide = 30): Turn => ({
  by: (x, y, own) => {
    const d = outside(x, y, at, half);
    return d === 0 ? 1 : soft(clamp01((wide * (0.55 + 0.45 * own) - d) / (0.8 * wide)));
  },
  to: (x, y, own) => {
    if (outside(x, y, at, half) === 0) return flat;
    // across the edge, whichever edge it is, but never square to it: a pile leans with its neighbours, a little one way and then the other
    const side = (Math.abs(x - at[0]) - half[0]) / half[0] > (Math.abs(y - at[1]) - half[1]) / half[1];
    const along = side ? y : x;
    return (side ? 0 : 90) + 44 * Math.sin(along / 17 + 1.4 * Math.sin(along / 41)) + 30 * (own - 0.5);
  },
  short: true,
});

/** The camera over the cloth: the point it looks at, and how close it is. */
export type Look = {x: number; y: number; zoom: number};
/** From one look to another, at a steady rate to the eye. The place it closes on stays under it: with a plain lerp of x and y it swims. */
export const lookTo = (a: Look, b: Look, t: number): Look => {
  const zoom = Math.exp(lerp(Math.log(a.zoom), Math.log(b.zoom), t));
  const k = Math.abs(b.zoom - a.zoom) < 1e-6 ? t : (1 / a.zoom - 1 / zoom) / (1 / a.zoom - 1 / b.zoom);
  return {x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), zoom};
};
/** Where a point of the cloth is on the frame. */
export const onFrame = (look: Look, [x, y]: Point, width = 1920, height = 1080): Point => [(x - look.x) * look.zoom + width / 2, (y - look.y) * look.zoom + height / 2];
/** Which point of the cloth is under a point of the frame. */
export const onCloth = (look: Look, [x, y]: Point, width = 1920, height = 1080): Point => [(x - width / 2) / look.zoom + look.x, (y - height / 2) / look.zoom + look.y];

/** One mark as an outline round its middle, `n` points from its top, clockwise: for the one that stands up, grows and becomes the next thing.
 * Put it through `morph` with `slab` and as many points. */
export const blade = (x: number, y: number, lean: number, long: number, wide: number, n = 120): Point[] => {
  const a = ((lean + 90) * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return Array.from({length: n}, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    // an oval with fuller shoulders than an ellipse, so that it still looks like a stroke when it is as tall as the frame
    const [px, py] = [Math.sin(t), -Math.cos(t)].map((v) => Math.sign(v) * Math.abs(v) ** 0.72);
    return [x + (px * wide * c) / 2 - (py * long * s) / 2, y + (px * wide * s) / 2 + (py * long * c) / 2];
  });
};

/** A plain sheet as an outline, from the middle of its top, clockwise, with the points of `blade` in the same order. `r` rounds its corners. */
export const slab = (x: number, y: number, w: number, h: number, n = 120, r = 0): Point[] =>
  Array.from({length: n}, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    const [sx, sy] = [Math.sin(t), -Math.cos(t)];
    // the corner is where both reach 1; a quarter of the points goes to each side
    const k = 1 / Math.max(Math.abs(sx), Math.abs(sy));
    const [px, py] = [(sx * k * w) / 2, (sy * k * h) / 2];
    const [qx, qy] = [Math.abs(px) - (w / 2 - r), Math.abs(py) - (h / 2 - r)];
    if (r <= 0 || qx <= 0 || qy <= 0) return [x + px, y + py];
    const q = r / Math.hypot(qx, qy);
    return [x + Math.sign(px) * (w / 2 - r + qx * q), y + Math.sign(py) * (h / 2 - r + qy * q)];
  });
