// Pure maths for the halftone ribbon wipe.

/** A smooth sideways offset in px for the wavy edge at height y. */
export const edgeAt = (y: number, f: number, seed: number, swing: number): number =>
  swing * (0.62 * Math.sin(y / 310 + f * 0.16 + seed) + 0.38 * Math.sin(y / 137 - f * 0.11 + seed * 2.1));

/** 0..1 across the wipe: constant speed, then a linear brake over the last quarter. */
export const wipeProgress = (f: number, frames = 16): number => {
  if (f <= 0) return 0;
  if (f >= frames) return 1;
  const t = f / frames;
  if (t <= 0.75) return (8 / 7) * t;
  const u = (t - 0.75) / 0.25;
  return 6 / 7 + (2 * u - u * u) / 7;
};

/** Total depth in px of a train of bands: widths plus gaps. */
export const ribbonsDepth = (bands: readonly {width: number; gap: number}[]): number =>
  bands.reduce((sum, b) => sum + b.width + b.gap, 0);

/** Front base x for a left-to-right wipe from just off the left edge to just past the whole train. */
export const frontAt = (f: number, frames = 16, depth = 0, width = 1920, swing = 0): number =>
  -swing + wipeProgress(f, frames) * (width + depth + 2 * swing);
