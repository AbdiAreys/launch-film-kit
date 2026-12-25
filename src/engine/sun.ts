// One sun over a flat page. The page is seen from straight above, so nothing printed on it is ever distorted, and things stand up out of
// it. Everything they do to the light is worked out here: how long a shadow is, which way it lies, how it climbs onto the next thing, and
// how its far end goes soft. Plain arithmetic and a 2D canvas: no WebGL, no model. The component is Sunlit.tsx; how to use it, with a
// scene: docs/tastes/low-sun.md.
import {clamp01, lerp} from './motion.ts';

export type P2 = readonly [number, number];
/** Closed lines on the page, y down. The first is the outside; a hole goes round the other way, as fonts draw them. */
export type Shape = readonly (readonly P2[])[];

/** Where the shadow of something 1 px tall ends: `x` to the right, `y` down the page. [0, 0] is noon with the sun straight overhead, [0, 1] is
 * 45 degrees, [0, 3] is late. The sun stays behind things (y is 0 or more), so the sides we see are the ones in shade. */
export type Sun = readonly [number, number];

/** The sun from two angles in degrees: `high` above the horizon (90 is overhead), `turn` to the side (0 throws shadows straight down the page). */
export const sunFrom = (high: number, turn = 0): Sun => {
  if (high <= 0 || high > 90) throw new Error(`The sun has to be above the horizon: ${high} degrees is not between 0 and 90.`);
  const long = high === 90 ? 0 : 1 / Math.tan((high * Math.PI) / 180);
  return [long * Math.sin((turn * Math.PI) / 180), long * Math.cos((turn * Math.PI) / 180)];
};

/** How late it is: 0 with the sun overhead, 1 when shadows are `late` times as long as things are tall. Colour the page and the shade with it. */
export const lateness = (sun: Sun, late = 2.6) => clamp01(Math.hypot(...sun) / late);

/** The sun is a disc, so a shadow is the average of many. These are its points, spread evenly over the disc. The lower it stands, the more the far end
 * of a shadow is smeared, and more along its length than across it. `size` is half the width of the disc in radians: 0.0047 in the sky, a little more in a film. */
export const raysOf = (sun: Sun, n = 51, size = 0.009): Sun[] => {
  const long = Math.hypot(...sun);
  const [ux, uy] = long ? [sun[0] / long, sun[1] / long] : [0, 1];
  const [away, across] = [size * (1 + long * long), size * Math.sqrt(1 + long * long)];
  return Array.from({length: n}, (_, i) => {
    const r = Math.sqrt((i + 0.5) / n);
    const a = i * 2.399963;
    const [u, v] = [Math.cos(a) * r * away, Math.sin(a) * r * across];
    return [sun[0] + ux * u - uy * v, sun[1] + uy * u + ux * v];
  });
};

const area = (line: readonly P2[]) => line.reduce((s, [x, y], i) => s + x * line[(i + 1) % line.length][1] - line[(i + 1) % line.length][0] * y, 0);
const forward = (line: readonly P2[]) => (area(line) < 0 ? [...line].reverse() : line);
const moved = (line: readonly P2[], [dx, dy]: P2): P2[] => line.map(([x, y]) => [x + dx, y + dy]);

/** Everywhere a shape has been while it moved by `by`. This one function is a shadow (moved by the sun) and the visible side of a thing (moved up
 * the page). Fill all the lines as one path with the nonzero rule. */
export const sweep = (shape: Shape, by: P2): Shape => {
  const lines = area(shape[0]) < 0 ? shape.map((l) => [...l].reverse()) : shape;
  if (!by[0] && !by[1]) return lines;
  const edges = lines.flatMap((line) => line.map((a, i) => {
    const b = line[(i + 1) % line.length];
    return forward([a, b, [b[0] + by[0], b[1] + by[1]], [a[0] + by[0], a[1] + by[1]]]);
  }));
  return [...lines, ...lines.map((l) => moved(l, by)), ...edges];
};

/** A box, with corners rounded by `r`. */
export const slab = (x: number, y: number, w: number, h: number, r = 0): Shape => {
  const c = Math.min(r, w / 2, h / 2);
  if (c <= 0) return [[[x, y], [x + w, y], [x + w, y + h], [x, y + h]]];
  const corner = (cx: number, cy: number, from: number): P2[] => Array.from({length: 7}, (_, i) => {
    const a = ((from + (i / 6) * 90) * Math.PI) / 180;
    return [cx + Math.cos(a) * c, cy + Math.sin(a) * c];
  });
  return [[...corner(x + w - c, y + c, -90), ...corner(x + w - c, y + h - c, 0), ...corner(x + c, y + h - c, 90), ...corner(x + c, y + c, 180)]];
};

export const pathOf = (shape: Shape) => shape.map((l) => `M${l.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`).join('');

/** Something that stands on the page: its outline from above and how tall it is. */
export type Solid = {shape: Shape; tall: number};
/** Letters or a shape cut out. Letters: `y` is the baseline, `font` a CSS font at its size on the page. */
export type Cut = {text: string; font: string; x: number; y: number; tracking?: number} | {shape: Shape};
/** A wall out of the picture. We never see it, only its shade with the light that falls through what is cut out of it. Measured where the shade lies: its foot starts at
 * `at`, it is `w` wide and reaches `h` down the page when the sun is at `reach` (a sun's y). Lower sun, longer letters; `up` 0 is folded flat, 1 is
 * standing. One wall over one place: the holes of a second one would cut the shade of the first. */
export type Wall = {at: P2; w: number; h: number; reach: number; up?: number; cuts: readonly Cut[]};
/** Letters or shapes that hang `high` over the page, lying flat. `cuts` are measured where the shade falls. Coming down, their shade goes from a blur to sharp.
 * From very far up (thousands of px) it is a haze; `thin` 0 to 1 lets the sun through anyway, to bring that haze in and out. */
export type Plate = {high: number; thin?: number; cuts: readonly Cut[]};
export type Scene = {solids: readonly Solid[]; walls?: readonly Wall[]; plates?: readonly Plate[]};
/** The camera: the point of the page in the middle of the frame, and how large. `lift` is how far up the page a thing 1 px tall shows its top. */
export type View = {x: number; y: number; zoom: number; lift: number};

type G = CanvasRenderingContext2D;
type Matrix = [number, number, number, number, number, number];

const trace = (g: G, shape: Shape) => {
  g.beginPath();
  for (const line of shape) {
    line.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  }
};
const cutOut = (g: G, cuts: readonly Cut[]) => {
  for (const c of cuts) {
    if ('shape' in c) {
      trace(g, c.shape);
      g.fill();
      continue;
    }
    g.font = c.font;
    g.letterSpacing = `${c.tracking ?? 0}px`;
    g.fillText(c.text, c.x, c.y);
  }
};

/** Everything that keeps one ray off a level `level` px above the page, in solid white. `mid` is the middle of the sun, for plates. */
const cast = (g: G, page: Matrix, {solids, walls = [], plates = []}: Scene, [rx, ry]: Sun, mid: Sun, level: number) => {
  const [k, , , , ox, oy] = page;
  // walls first: the light through their holes takes away their own shade, and everything nearer the page is drawn over it
  for (const w of walls) {
    const up = (w.up ?? 1) / w.reach; // height of the wall for each px of its shade
    const from = up > 0 ? level / up : w.h;
    if (from >= w.h) continue;
    g.save();
    g.setTransform(k, 0, k * rx * up, k * ry * up, ox + k * (w.at[0] - level * rx), oy + k * (w.at[1] - level * ry));
    g.beginPath();
    g.rect(0, from, w.w, w.h - from);
    g.clip();
    g.globalCompositeOperation = 'source-over';
    g.fillRect(0, from, w.w, w.h - from);
    g.globalCompositeOperation = 'destination-out';
    cutOut(g, w.cuts);
    g.restore();
  }
  g.globalCompositeOperation = 'source-over';
  g.setTransform(...page);
  for (const s of solids) {
    if (s.tall <= level) continue;
    trace(g, sweep(s.shape, [rx * (s.tall - level), ry * (s.tall - level)]));
    g.fill();
  }
  for (const p of plates) {
    const over = p.high - level;
    if (over < 0) continue;
    g.setTransform(k, 0, 0, k, ox + k * (over * (rx - mid[0]) - level * mid[0]), oy + k * (over * (ry - mid[1]) - level * mid[1]));
    g.globalAlpha = 1 - clamp01(p.thin ?? 0);
    cutOut(g, p.cuts);
    g.globalAlpha = 1;
  }
};

const footOf = (s: Solid) => Math.max(...s.shape[0].map(([, y]) => y));
/** The order things are drawn in: what has sunk into the page is under everything that still stands, and of those the one lowest on the page is in front. */
export const backToFront = <T extends Solid>(solids: readonly T[]): T[] => [...solids].sort((a, b) => Number(a.tall > 0) - Number(b.tall > 0) || footOf(a) - footOf(b));

/** The box of a shape on the canvas, a little wider, whole pixels, inside the canvas. Null when it is out of the picture. */
const boxOf = (shape: Shape, [k, , , , ox, oy]: Matrix, W: number, H: number) => {
  const pts = shape.flat();
  const [xs, ys] = [pts.map((p) => p[0] * k + ox), pts.map((p) => p[1] * k + oy)];
  const [x0, y0] = [Math.max(0, Math.floor(Math.min(...xs)) - 2), Math.max(0, Math.floor(Math.min(...ys)) - 2)];
  const [x1, y1] = [Math.min(W, Math.ceil(Math.max(...xs)) + 2), Math.min(H, Math.ceil(Math.max(...ys)) + 2)];
  return x1 > x0 && y1 > y0 ? ([x0, y0, x1 - x0, y1 - y0] as const) : null;
};

/** Paints how much of the sun each point has lost, as the alpha of `out`: 0 in the light, 1 in full shade. `sum` and `one` are two spare canvases of the
 * same size. `px` is canvas pixels for each frame pixel. */
export const paintShade = (out: G, sum: G, one: G, scene: Scene, sun: Sun, view: View, {rays = 51, size = 0.009, px = 1}: {rays?: number; size?: number; px?: number} = {}) => {
  if (255 % rays) throw new Error(`${rays} rays do not add up to full shade in 8 bits. Use 15, 17, 51 or 85.`);
  const {width: W, height: H} = out.canvas;
  const k = view.zoom * px;
  const at = (up: number): Matrix => [k, 0, 0, k, W / 2 - view.x * k, H / 2 - (view.y + view.lift * up) * k];
  const all = raysOf(sun, rays, size);
  const level = (tall: number, box: readonly [number, number, number, number]) => {
    sum.setTransform(1, 0, 0, 1, 0, 0);
    sum.globalCompositeOperation = 'source-over';
    sum.clearRect(...box);
    for (const ray of all) {
      one.save();
      one.setTransform(1, 0, 0, 1, 0, 0);
      one.beginPath();
      one.rect(...box);
      one.clip();
      one.clearRect(...box);
      one.fillStyle = '#fff';
      cast(one, at(tall), scene, ray, sun, tall);
      one.restore();
      sum.globalCompositeOperation = 'lighter';
      sum.globalAlpha = 1 / rays;
      sum.drawImage(one.canvas, ...box, ...box);
    }
    sum.globalAlpha = 1;
  };
  out.setTransform(1, 0, 0, 1, 0, 0);
  out.globalCompositeOperation = 'source-over';
  out.clearRect(0, 0, W, H);
  const whole = [0, 0, W, H] as const;
  level(0, whole);
  out.drawImage(sum.canvas, 0, 0);
  for (const s of backToFront(scene.solids)) {
    if (s.tall <= 0) continue;
    const body = sweep(s.shape, [0, -view.lift * s.tall]);
    if (!boxOf(body, at(0), W, H)) continue;
    // what stands here hides the shade on the page behind it; its sides have a colour of their own
    out.save();
    out.setTransform(...at(0));
    out.globalCompositeOperation = 'destination-out';
    trace(out, body);
    out.fill();
    out.restore();
    const box = boxOf(s.shape, at(s.tall), W, H);
    if (!box) continue;
    level(s.tall, box);
    out.save();
    out.setTransform(...at(s.tall));
    trace(out, s.shape);
    out.clip();
    out.setTransform(1, 0, 0, 1, 0, 0);
    out.drawImage(sum.canvas, ...box, ...box);
    out.restore();
  }
};

export type RGB = readonly [number, number, number];
export const rgb = (hex: string): RGB => {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new Error(`"${hex}" is not a colour like #FF9E85.`);
  return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) as unknown as RGB;
};
export const hexOf = (c: RGB) => `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`;
/** One colour on its way to another: the page from noon to evening. */
export const blend = (a: string, b: string, t: number) => {
  const [p, q] = [rgb(a), rgb(b)];
  return hexOf([0, 1, 2].map((i) => lerp(p[i], q[i], t)) as unknown as RGB);
};

/** What the page is multiplied by at each depth of shade, 0 to 255. In the soft edge, where half of the sun still shows, `rim` warms it: that thin
 * band of colour is what makes it sunlight and not a grey shadow from a style sheet. */
export const shadeRamp = (shade: string, rim: string, warmth = 0.55): RGB[] => {
  const [s, r] = [rgb(shade), rgb(rim)];
  return Array.from({length: 256}, (_, i) => {
    const t = i / 255;
    const edge = 4 * t * (1 - t) * warmth;
    return [0, 1, 2].map((c) => lerp(255, s[c], t) * lerp(1, r[c] / 255, edge)) as unknown as RGB;
  });
};
