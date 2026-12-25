// Where an old film cuts, from small gray copies of its pictures. A clip that jumps in the middle of a shot reads as a fault.

const step = (gray, size, i) => {
  let sum = 0;
  for (let k = 0; k < size; k++) sum += Math.abs(gray[i * size + k] - gray[(i - 1) * size + k]);
  return sum / size;
};

/** The pictures that start something new: a change that is large, and much larger than the changes round it. */
export const cutsIn = (gray, size) => {
  const n = Math.floor(gray.length / size);
  const moves = Array.from({length: n}, (_, i) => (i ? step(gray, size, i) : 0));
  return moves.flatMap((m, i) => {
    const near = moves.slice(Math.max(1, i - 6), i + 7).filter((_, k) => k + Math.max(1, i - 6) !== i).sort((a, b) => a - b);
    const usual = near.length ? near[Math.floor(near.length / 2)] : 0;
    return m > 14 && m > usual * 4 ? [i] : [];
  });
};

/** The longest run without a cut, as [first, after the last]. */
export const between = (cuts, n) => {
  const edges = [0, ...cuts, n];
  return edges.slice(1).map((b, i) => [edges[i], b]).sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0];
};
