// The arithmetic of going from a place into the product and back: a wall in a photograph that turns to face us, a dive into a small box, and an
// opening that grows over the frame. No React in here, so the tests can read it. The parts that draw with it are in Doors.tsx.

export type Spot = readonly [x: number, y: number];
/** Four corners of a flat thing as they lie in a picture: top left, top right, bottom right, bottom left. */
export type Quad = readonly [Spot, Spot, Spot, Spot];
export type Rect = {x: number; y: number; w: number; h: number};
/** Nine numbers, row by row. */
export type Mat = readonly number[];

export const corners = ({x, y, w, h}: Rect): Quad => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

const solve = (A: number[][], b: number[]) => {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p], b[i], b[p]] = [A[p], A[i], b[p], b[i]];
    if (Math.abs(A[i][i]) < 1e-12) throw new Error('These four corners do not make a flat thing: three of them are on one line.');
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const m = A[r][i] / A[i][i];
      for (let c = i; c < n; c++) A[r][c] -= m * A[i][c];
      b[r] -= m * b[i];
    }
  }
  return b.map((v, i) => v / A[i][i]);
};

/** The one way to lay the flat quad `from` exactly on `to`, as a camera would see it. */
export const facing = (from: Quad, to: Quad): Mat => {
  const A: number[][] = [];
  const b: number[] = [];
  from.forEach(([x, y], i) => {
    const [u, v] = to[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(u, v);
  });
  return [...solve(A, b), 1];
};
/** `a` after `b`. */
export const after = (a: Mat, b: Mat): Mat => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => a[r * 3] * b[c] + a[r * 3 + 1] * b[c + 3] + a[r * 3 + 2] * b[c + 6]));
/** Where a point goes. */
export const laid = (m: Mat, [x, y]: Spot): Spot => {
  const w = m[6] * x + m[7] * y + m[8];
  return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w];
};
/** For `transform`, on a box whose transform-origin is its top left corner. */
export const css = (m: Mat) => {
  const n = (v: number) => +(v / m[8]).toPrecision(9);
  return `matrix3d(${[m[0], m[3], 0, m[6], m[1], m[4], 0, m[7], 0, 0, m[8], 0, m[2], m[5], 0, m[8]].map(n).join(',')})`;
};

const middle = (q: Quad): Spot => [q.reduce((s, p) => s + p[0], 0) / 4, q.reduce((s, p) => s + p[1], 0) / 4];
const size = (q: Quad) => Math.sqrt(Math.abs(q.reduce((s, [x, y], i) => s + x * q[(i + 1) % 4][1] - q[(i + 1) % 4][0] * y, 0)) / 2);
/** The wall on its way from how it lies in the picture (0) to filling the frame (1). It grows by the same factor in every frame, as a camera that keeps its
 * speed sees it, and turns as it comes. */
export const coming = (quad: Quad, p: number, frame: Rect = {x: 0, y: 0, w: 1920, h: 1080}): Quad => {
  const to = corners(frame);
  const [s0, s1] = [size(quad), size(to)];
  const s = s0 * (s1 / s0) ** p;
  const q = Math.abs(s1 - s0) < 1e-6 ? p : (s - s0) / (s1 - s0);
  const [a, b] = [middle(quad), middle(to)];
  const c: Spot = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
  return quad.map(([x, y], i) => [c[0] + s * (((x - a[0]) / s0) * (1 - p) + ((to[i][0] - b[0]) / s1) * p), c[1] + s * (((y - a[1]) / s0) * (1 - p) + ((to[i][1] - b[1]) / s1) * p)] as const) as unknown as Quad;
};

/** The camera on its way into a box of the frame: 0 is the whole frame, 1 is the box filling it. Even speed for the eye, whatever the size of the box. */
export const into = (box: Rect, p: number, w = 1920, h = 1080) => {
  const s = Math.max(w / box.w, h / box.h) ** p;
  const last = Math.max(w / box.w, h / box.h);
  const q = last === 1 ? p : (s - 1) / (last - 1);
  return {s, x: -q * ((box.x + box.w / 2) * last - w / 2), y: -q * ((box.y + box.h / 2) * last - h / 2)};
};
/** Where a box of the frame is on screen under that camera. */
export const under = (box: Rect, {s, x, y}: {s: number; x: number; y: number}): Rect => ({x: box.x * s + x, y: box.y * s + y, w: box.w * s, h: box.h * s});

/** An opening on its way from a small box to the whole frame, 0 to 1. */
export const opened = (box: Rect, p: number, w = 1920, h = 1080): Rect => {
  const grow = (a: number, b: number) => Math.max(a, 1) * (b / Math.max(a, 1)) ** p;
  const [W, H] = [grow(box.w, w), grow(box.h, h)];
  const [qx, qy] = [(W - box.w) / Math.max(1e-6, w - box.w), (H - box.h) / Math.max(1e-6, h - box.h)];
  return {x: box.x * (1 - qx), y: box.y * (1 - qy), w: W, h: H};
};

/** The phase of the moon on a day: 0 new, 0.5 full, back to 1. Good to about half a day, for any date after 2000. */
export const moon = (year: number, month: number, day: number) => {
  const days = Date.UTC(year, month - 1, day, 12) / 86400000 - Date.UTC(2000, 0, 6, 18, 14) / 86400000;
  return (((days / 29.530588853) % 1) + 1) % 1;
};
