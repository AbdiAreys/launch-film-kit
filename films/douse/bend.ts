// The one impossible rule of the film: attention has weight. While the phone wants something the table round it sinks, and everything that lies on
// the table comes nearer. Plain arithmetic, no React: the paint asks "what lies here?" (`from`), a letter asks "where am I now?" (`to`).

export type Spot = {x: number; y: number};
/** How a place is bent on one frame. `pull` 0 is flat, 1 bends a line, 3.6 empties a table. `wide` is how far out it is felt.
 * `rings` are the shivers a buzz sends out: how old each one is, in frames. */
export type Bend = {at: Spot; pull: number; wide: number; rings: readonly number[]};

const RING = {speed: 30, long: 24, size: 8, lasts: 26};
const REACH = 3000;
const STEP = 4;

/** How far a ring pushes something that lies r away. */
export const shiver = (b: Bend, r: number) => {
  let s = 0;
  for (const age of b.rings) {
    if (age <= 0 || age > RING.lasts) continue;
    const back = r - age * RING.speed;
    s += RING.size * (1 - age / RING.lasts) ** 2 * Math.exp(-((back / 80) ** 2)) * Math.sin(back / RING.long);
  }
  return s;
};

/** How many times further out the thing lies that is seen r from the middle. */
export const reach = (b: Bend, r2: number) => {
  const t = 1 / (1 + r2 / (b.wide * b.wide));
  return 1 + b.pull * t * Math.sqrt(t);
};

/** The way back, for things that know where they lie when the table is flat. Made once for a frame. */
export const bender = (b: Bend) => {
  const source = Float64Array.from({length: REACH / STEP}, (_, i) => i * STEP * reach(b, (i * STEP) ** 2));
  /** from the distance at rest to the distance now */
  const near = (r: number) => {
    let [lo, hi] = [0, source.length - 1];
    if (r >= source[hi]) return r;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (source[mid] <= r) lo = mid;
      else hi = mid;
    }
    return (lo + (r - source[lo]) / (source[hi] - source[lo])) * STEP;
  };
  return {
    near,
    /** where a thing is now, and how it is stretched there: `m` is the first four numbers of a canvas transform */
    to: ({x, y}: Spot) => {
      const [dx, dy] = [x - b.at.x, y - b.at.y];
      const r = Math.hypot(dx, dy) || 1e-6;
      const [ux, uy] = [dx / r, dy / r];
      const now = near(r);
      const out = (near(r + 6) - near(Math.max(0, r - 6))) / (Math.min(r, 6) + 6);
      const round = now / r;
      const d = now - shiver(b, now);
      const k = out - round;
      return {x: b.at.x + ux * d, y: b.at.y + uy * d, m: [round + k * ux * ux, k * ux * uy, k * ux * uy, round + k * uy * uy] as const};
    },
  };
};
export type Bent = ReturnType<typeof bender>;
