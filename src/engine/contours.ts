import {rand} from './motion';

// Map contour lines from an invented landscape: hills you place, plus soft noise so no line is a plain circle.
// Marching squares on a coarse grid, joined up and smoothed into SVG paths. Deterministic and cached.

export type Hill = {x: number; y: number; /** reach in px */ r: number; /** height, about 1 */ h?: number; /** stretch across / down */ ax?: number; ay?: number};
export type Contour = {d: string; /** 0 = the highest line, counting outward and down */ level: number; length: number};

const smoothNoise = (x: number, y: number, seed: number) => {
  const [xi, yi] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [x - xi, y - yi].map((t) => t * t * (3 - 2 * t));
  const n = (a: number, b: number) => rand(a * 57.31 + b * 113.97 + seed * 7.77);
  return (n(xi, yi) * (1 - u) + n(xi + 1, yi) * u) * (1 - v) + (n(xi, yi + 1) * (1 - u) + n(xi + 1, yi + 1) * u) * v;
};

const cache = new Map<string, Contour[]>();

export const contours = (o: {w: number; h: number; hills: Hill[]; levels?: number; noise?: number; scale?: number; seed?: number; cell?: number}): Contour[] => {
  const key = JSON.stringify(o);
  const hit = cache.get(key);
  if (hit) return hit;
  const {w, h, hills, levels = 12, noise = 0.16, scale = 420, seed = 1, cell = 24} = o;
  const pad = 3; // the lines run off the frame instead of stopping at its edge
  const [nx, ny] = [Math.ceil(w / cell) + pad * 2, Math.ceil(h / cell) + pad * 2];
  const field: number[][] = [];
  for (let j = 0; j <= ny; j++) {
    field.push([]);
    for (let i = 0; i <= nx; i++) {
      const [x, y] = [(i - pad) * cell, (j - pad) * cell];
      let z = (smoothNoise(x / scale, y / scale, seed) - 0.5) * noise * 2 + (smoothNoise(x / (scale * 0.41), y / (scale * 0.41), seed + 9) - 0.5) * noise * 0.7;
      // a hill falls off with distance, steep near the top and long at the foot, like a real one
      for (const q of hills) z += (q.h ?? 1) / (1 + Math.hypot((x - q.x) / (q.ax ?? 1), (y - q.y) / (q.ay ?? 1)) / q.r);
      field[j].push(z);
    }
  }
  const flat = field.flat();
  const [lo, hi] = [Math.min(...flat), Math.max(...flat)];
  const out: Contour[] = [];
  for (let k = 0; k < levels; k++) {
    const t = hi - ((k + 0.6) / (levels + 0.6)) * (hi - lo);
    // each crossing point sits on a grid edge; each cell joins its crossings in pairs
    const at = new Map<string, [number, number]>();
    const next = new Map<string, string[]>();
    const join = (a: string, b: string) => {
      next.set(a, [...(next.get(a) ?? []), b]);
      next.set(b, [...(next.get(b) ?? []), a]);
    };
    const cross = (i: number, j: number, horizontal: boolean) => {
      const a = field[j][i];
      const b = horizontal ? field[j][i + 1] : field[j + 1][i];
      if (a > t === b > t) return null;
      const u = (t - a) / (b - a);
      const id = `${horizontal ? 'h' : 'v'}${i},${j}`;
      at.set(id, [(i - pad + (horizontal ? u : 0)) * cell, (j - pad + (horizontal ? 0 : u)) * cell]);
      return id;
    };
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const [top, right, bottom, left] = [cross(i, j, true), cross(i + 1, j, false), cross(i, j + 1, true), cross(i, j, false)];
        const c = [top, right, bottom, left].filter((q): q is string => q !== null);
        if (c.length === 2) join(c[0], c[1]);
        else if (c.length === 4) {
          const mid = (field[j][i] + field[j][i + 1] + field[j + 1][i] + field[j + 1][i + 1]) / 4 > t;
          if (mid === field[j][i] > t) {
            join(c[0], c[1]);
            join(c[2], c[3]);
          } else {
            join(c[0], c[3]);
            join(c[1], c[2]);
          }
        }
      }
    }
    const seen = new Set<string>();
    const walk = (from: string) => {
      const pts: string[] = [];
      let here: string | undefined = from;
      while (here && !seen.has(here)) {
        seen.add(here);
        pts.push(here);
        here = next.get(here)?.find((n) => !seen.has(n));
      }
      return pts;
    };
    const starts = [...next.keys()].sort((a, b) => next.get(a)!.length - next.get(b)!.length); // open ends first
    for (const s of starts) {
      if (seen.has(s)) continue;
      const closed = next.get(s)!.length === 2;
      // two crossings almost on top of each other make a kink, so one goes; then every point moves a little towards its
      // neighbours, twice, which takes the grid out of the line
      let p = walk(s).map((id) => at.get(id)!).filter((q, i, all) => i === 0 || Math.hypot(q[0] - all[i - 1][0], q[1] - all[i - 1][1]) > cell * 0.3);
      if (p.length < 8) continue;
      for (let pass = 0; pass < 3; pass++) {
        const m = p.length;
        p = p.map((q, i) => {
          if (!closed && (i === 0 || i === m - 1)) return q;
          const [a, b] = [p[(i - 1 + m) % m], p[(i + 1) % m]];
          return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4];
        });
      }
      const n = p.length;
      const g = (i: number) => (closed ? p[((i % n) + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
      let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
      let length = 0;
      for (let i = 0; i < (closed ? n : n - 1); i++) {
        const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
        d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
        length += Math.hypot(c[0] - b[0], c[1] - b[1]);
      }
      out.push({d, level: k, length});
    }
  }
  cache.set(key, out);
  return out;
};
