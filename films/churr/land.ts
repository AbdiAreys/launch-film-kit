// The ground of Pine Hollow: a made-up hill, pond and hollow as heights, and the lines that join equal heights.

const bumps = [[0.24, 0.3, 0.2, 1.0], [0.36, 0.2, 0.13, 0.5], [0.78, 0.24, 0.2, 0.86], [0.9, 0.62, 0.2, 0.7], [0.12, 0.8, 0.2, 0.62], [0.56, 0.6, 0.15, -0.7], [0.5, 0.95, 0.2, 0.35], [0.6, 0.12, 0.1, -0.2], [-0.2, 0.3, 0.25, 0.8], [-0.25, 1.1, 0.24, 0.7], [0.3, 1.35, 0.22, 0.8], [0.85, 1.3, 0.2, 0.5], [1.3, 0.2, 0.25, 0.9], [1.28, 0.95, 0.22, 0.75], [0.1, -0.35, 0.22, 0.7], [0.7, -0.4, 0.26, 0.85]] as const;
/** Height at a point of the map, both 0 to 1. */
export const height = (u: number, v: number) => {
  let h = 0.42 + 0.05 * Math.sin(u * 9 + v * 4) + 0.035 * Math.sin(v * 17 - u * 7) + 0.02 * Math.sin(u * 31 + v * 23);
  for (const [x, y, s, a] of bumps) h += a * Math.exp(-(((u - x) * 1.78) ** 2 + (v - y) ** 2) / (2 * s * s));
  return h;
};

type Seg = [number, number, number, number];
/** How far the land goes on past the edges of the map, in fractions of it. */
export const PAST = 0.45;
/** The pieces of the line at one height, on a grid, in fractions of the map. */
export const contour = (level: number, cols = 200, rows = 200): Seg[] => {
  const out: Seg[] = [];
  const [U, V] = [(i: number) => -PAST + ((1 + 2 * PAST) * i) / cols, (j: number) => -PAST + ((1 + 2 * PAST) * j) / rows];
  const at = (i: number, j: number) => height(U(i), V(j)) - level;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      const p: [number, number][] = [];
      if (a * b < 0) p.push([i + a / (a - b), j]);
      if (b * c < 0) p.push([i + 1, j + b / (b - c)]);
      if (d * c < 0) p.push([i + d / (d - c), j + 1]);
      if (a * d < 0) p.push([i, j + a / (a - d)]);
      for (let n = 0; n + 1 < p.length; n += 2) out.push([U(p[n][0]), V(p[n][1]), U(p[n + 1][0]), V(p[n + 1][1])]);
    }
  }
  return out;
};
