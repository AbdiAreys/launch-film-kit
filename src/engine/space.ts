// A moment of depth in a flat film. The film is drawn flat, on one plane, and for a second or two that plane tips back, a door swings
// out of it, a word stands up like a street. It is arithmetic that ends in SVG paths: no WebGL, no graphics card, no model to load, so
// it draws on any computer. With yaw and pitch at 0 it is the flat drawing exactly. How to use it, with a scene: docs/parts.md.

export type P2 = [number, number];
/** x to the right, y up, z away from the viewer. The flat drawing lives at z = 0. */
export type P3 = [number, number, number];
/** Where the camera looks (`x`, `y` in the drawing), where that point is on the frame (`ox`, `oy` in px), how large the drawing is (`k`), and how
 * it is turned (radians): yaw past its right side, pitch from above. `eye` is how far away the viewer is, in px: small is a strong perspective. */
export type Look = {x: number; y: number; k: number; ox: number; oy: number; yaw?: number; pitch?: number; eye?: number};

export const makeSpace = ({x: cx, y: cy, k, ox, oy, yaw = 0, pitch = 0, eye = 1900}: Look) => {
  const [cosY, sinY, cosP, sinP] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  const far = eye / k;
  const spin = ([x, y, z]: P3): P3 => {
    const [x1, z1] = [x * cosY + z * sinY, -x * sinY + z * cosY];
    return [x1, y * cosP + z1 * sinP, z1 * cosP - y * sinP];
  };
  const turn = ([x, y, z]: P3) => spin([x - cx, y - cy, z]);
  /** Where a point is on the frame, in px. */
  const at = (p: P3): P2 => {
    const [x, y, z] = turn(p);
    const s = (k * far) / Math.max(far * 0.05, far + z); // what is behind the viewer stays in front of the lens
    return [ox + x * s, oy - y * s];
  };
  /** Points as a closed SVG path. */
  const face = (ps: readonly P3[]) => `M${ps.map((p) => at(p).map((v) => v.toFixed(1)).join(' ')).join('L')}Z`;
  /** Is a face with this normal, at this point, turned towards the viewer? Leave the others out. */
  const seen = (p: P3, normal: P3) => {
    const [a, n] = [turn(p), spin(normal)];
    return a[0] * n[0] + a[1] * n[1] + (a[2] + far) * n[2] < 0;
  };
  /** An SVG transform that stands a flat drawing up at a place, like a card on a table. Inside it y goes down, as SVG does. */
  const stand = ([x, y, z]: P3, size = 1) => {
    const [o, r, u] = [at([x, y, z]), at([x + 10, y, z]), at([x, y - 10, z])];
    return `matrix(${[((r[0] - o[0]) / 10) * size, ((r[1] - o[1]) / 10) * size, ((u[0] - o[0]) / 10) * size, ((u[1] - o[1]) / 10) * size, o[0], o[1]].map((v) => v.toFixed(5)).join(' ')})`;
  };
  /** How far away a point is. Draw the farthest first. */
  const depth = (p: P3) => turn(p)[2];
  return {at, face, seen, stand, depth};
};
export type Space = ReturnType<typeof makeSpace>;

/** The sides of an outline that has been given a thickness: only those the viewer sees, farthest first. `outline` is a closed line in the drawing (y up), its
 * holes going round the other way. Each side is a function of how far along its edge (0 to 1) and how deep (0 the front, 1 the back), so it can be given
 * a real surface: windows, planks, pages. `up` says that it is a roof. A side in one plain colour is the plastic letter everybody has seen. */
export const sidesOf = (space: Space, outlines: readonly (readonly P2[])[], thick: number): {at: (along: number, deep: number) => P3; length: number; up: boolean}[] => {
  const area = outlines[0].reduce((s, [x, y], i, all) => s + x * all[(i + 1) % all.length][1] - all[(i + 1) % all.length][0] * y, 0);
  const out = area > 0 ? 1 : -1;
  return outlines
    .flatMap((line) =>
      line.flatMap((a, i) => {
        const b = line[(i + 1) % line.length];
        const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
        const length = Math.hypot(dx, dy);
        if (length < 1e-3) return [];
        const normal: P3 = [(out * dy) / length, (-out * dx) / length, 0];
        const middle: P3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, thick / 2];
        if (!space.seen(middle, normal)) return [];
        return [{at: (u: number, v: number): P3 => [a[0] + dx * u, a[1] + dy * u, thick * v], length, up: normal[1] > 0.4, far: space.depth(middle)}];
      }),
    )
    .sort((p, q) => q.far - p.far)
    .map(({at, length, up}) => ({at, length, up}));
};
