// A drawing turned into points. Pure maths, so the tests can run it without a browser. Grains.tsx draws them.

/** The same row of numbers for the same seed, on every machine and in every tab. */
export const seededRandom = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** `n` points from the painted part of an RGBA picture. x is measured from its middle and y from its foot, so it stands where it is put.
 * `loose` is the share of points that hang off the left side: the light comes from the right. */
export const pointsOf = (rgba: ArrayLike<number>, w: number, h: number, n: number, r: () => number, loose = 0.14) => {
  const spots: number[] = [];
  let [left, right] = [w, 0];
  for (let i = 0; i < w * h; i++) {
    if (rgba[i * 4 + 3] <= 120) continue;
    spots.push(i);
    left = Math.min(left, i % w);
    right = Math.max(right, i % w);
  }
  if (!spots.length) throw new Error('This drawing is empty: nothing on its canvas is painted. Draw inside w x h, and check that its colours are not transparent.');
  const [pos, col, seed] = [new Float32Array(n * 2), new Uint8Array(n * 4), new Float32Array(n * 4)];
  for (let i = 0; i < n; i++) {
    const s = spots[Math.floor(r() * spots.length)];
    let [x, y] = [(s % w) + r(), Math.floor(s / w) + r()];
    const back = 1 - (x - left) / Math.max(1, right - left);
    if (r() < loose * back * 2) {
      const far = -Math.log(1 - r() * 0.98) * w * 0.05 * back;
      const a = Math.PI * (0.75 + r() * 0.5);
      x += Math.cos(a) * far * 1.6;
      y -= Math.sin(a) * far * 0.8 * (r() - 0.35);
    }
    pos.set([x - w / 2, y - h], i * 2);
    const l = 0.9 + 0.2 * r();
    col.set([0, 1, 2].map((c) => Math.min(255, rgba[s * 4 + c] * l)), i * 4);
    col[i * 4 + 3] = 255;
    seed.set([r(), r(), r(), r()], i * 4);
  }
  return {n, w, h, pos, col, seed};
};
