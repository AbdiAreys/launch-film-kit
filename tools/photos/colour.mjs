// How far two colours are apart to an eye (CIE Lab, delta E 1976). 2 is hardly seen, 16 is still the same ink in another light, 40 is another colour.
const channel = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);

export const lab = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16) / 255));
  const [x, y, z] = [f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), f(0.2126 * r + 0.7152 * g + 0.0722 * b), f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883)];
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};
export const apart = (a, b) => {
  const [p, q] = [lab(a), lab(b)];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
};
/** Black, white and the greys belong to nobody. */
export const grey = (hex) => {
  const [, a, b] = lab(hex);
  return Math.hypot(a, b) < 8;
};
export const hexes = (text) => [...new Set([...String(text ?? '').matchAll(/#[0-9a-f]{6}\b/gi)].map((m) => m[0].toUpperCase()))];
