// Things with a height, lit once and kept as pictures, and the soft shadow each of them throws.
import type {Rgb} from './theme.ts';

export type Pen = CanvasRenderingContext2D;
/** one point of a thing: how high it is, its colour, how much it shines and how small the shine is */
export type Point3 = {z: number; rgb: Rgb; gloss: number; tight: number};

/** pixels of a kept picture for one unit of the table: enough for the closest look the camera takes */
const FINE = 2.4;
const LAMP = [-0.5, -0.57, 0.65];
const HALF = (() => {
  const [x, y, z] = [LAMP[0], LAMP[1], LAMP[2] + 1];
  const l = Math.hypot(x, y, z);
  return [x / l, y / l, z / l];
})();

/** A canvas `w` by `h` units with its middle at 0, 0. */
export const sheet = (w: number, h: number): Pen => {
  const c = document.createElement('canvas');
  [c.width, c.height] = [Math.ceil(w * FINE), Math.ceil(h * FINE)];
  const g = c.getContext('2d')!;
  g.setTransform(FINE, 0, 0, FINE, c.width / 2, c.height / 2);
  return g;
};

/** `at` gives each point of the thing, or null beside it. `then` prints on it. Points are taken four to a pixel, so the outline is smooth. */
export const solid = (w: number, h: number, at: (x: number, y: number) => Point3 | null, then?: (g: Pen) => void) => {
  const g = sheet(w, h);
  const {width, height} = g.canvas;
  const image = g.createImageData(width, height);
  const e = 0.5 / FINE;
  for (let j = 0; j < height; j++)
    for (let i = 0; i < width; i++) {
      let [r, gr, b, n] = [0, 0, 0, 0];
      for (const [ox, oy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
        const [x, y] = [(i + ox - width / 2) / FINE, (j + oy - height / 2) / FINE];
        const p = at(x, y);
        if (!p) continue;
        const zx = ((at(x + e, y)?.z ?? p.z - 1.5) - (at(x - e, y)?.z ?? p.z - 1.5)) / (2 * e);
        const zy = ((at(x, y + e)?.z ?? p.z - 1.5) - (at(x, y - e)?.z ?? p.z - 1.5)) / (2 * e);
        const l = Math.hypot(zx, zy, 1);
        const face = Math.max(0, (-zx * LAMP[0] - zy * LAMP[1] + LAMP[2]) / l);
        const shine = 255 * p.gloss * Math.max(0, (-zx * HALF[0] - zy * HALF[1] + HALF[2]) / l) ** p.tight;
        const light = 0.4 + (0.6 * face) / LAMP[2];
        r += p.rgb[0] * light + shine;
        gr += p.rgb[1] * light + shine;
        b += p.rgb[2] * light + shine;
        n++;
      }
      if (!n) continue;
      const o = (j * width + i) * 4;
      image.data[o] = r / n;
      image.data[o + 1] = gr / n;
      image.data[o + 2] = b / n;
      image.data[o + 3] = (255 * n) / 4;
    }
  g.putImageData(image, 0, 0);
  then?.(g);
  return g.canvas;
};

export type Thing = {draw: (g: Pen) => void; shadow: (g: Pen, soft?: number) => void};
const PAD = 60;
/** Every picture gets two shadows: a tight one for lying on the table and a wide one for being lifted. `soft` goes from one to the other. */
const thing = (c: HTMLCanvasElement): Thing => {
  const [w, h] = [c.width / FINE, c.height / FINE];
  const blurred = [7, 22].map((px) => {
    const s = document.createElement('canvas');
    [s.width, s.height] = [Math.ceil(w + 2 * PAD), Math.ceil(h + 2 * PAD)];
    const g = s.getContext('2d')!;
    g.filter = `blur(${px}px)`;
    g.drawImage(c, PAD, PAD, w, h);
    g.filter = 'none';
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#060A1C';
    g.fillRect(0, 0, s.width, s.height);
    return s;
  });
  return {
    draw: (g) => g.drawImage(c, -w / 2, -h / 2, w, h),
    shadow: (g, soft = 0) => {
      const a = g.globalAlpha;
      blurred.forEach((s, i) => {
        g.globalAlpha = a * (i ? soft : 1 - soft);
        if (g.globalAlpha > 0) g.drawImage(s, -s.width / 2, -s.height / 2);
      });
      g.globalAlpha = a;
    },
  };
};
export const allThings = <K extends string>(all: Record<K, HTMLCanvasElement>) =>
  Object.fromEntries(Object.entries(all).map(([k, c]) => [k, thing(c as HTMLCanvasElement)])) as Record<K, Thing>;
