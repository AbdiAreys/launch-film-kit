import React from 'react';
import {continueRender, delayRender} from 'remotion';
import {allFontsLoaded} from './fontGate';
import {clamp01, lerp, rand} from './motion';
import {type Cloth, type Field, type Look, leans, sheen, type Turn} from './lean';
import {fontOf, type TypeStyle} from './type';

// Draws the ground of lean.ts, and turns words into places on it. It has no colour of its own. docs/tastes/nap.md.

const W = 1920;
const H = 1080;

/** A line of words brushed into the cloth: `x` is its left edge, its middle or its right edge, `y` its baseline. */
export type Brushed = {text: string; style: TypeStyle; x: number; y: number; align?: 'left' | 'center' | 'right'};

const masks = new Map<string, Uint8Array | Promise<Uint8Array>>();
const readMask = async (lines: readonly Brushed[], w: number, h: number) => {
  await allFontsLoaded();
  const cv = document.createElement('canvas');
  [cv.width, cv.height] = [w, h];
  const g = cv.getContext('2d', {willReadFrequently: true}) as CanvasRenderingContext2D;
  g.fillStyle = '#fff';
  for (const {text, style, x, y, align = 'left'} of lines) {
    const font = fontOf(style);
    await document.fonts.load(font, text);
    g.font = font;
    g.letterSpacing = `${(style.tracking ?? -0.02) * style.size}px`;
    g.textAlign = align;
    g.fillText(text, x, y);
  }
  const px = g.getImageData(0, 0, w, h).data;
  return Uint8Array.from({length: w * h}, (_, i) => px[i * 4 + 3]);
};

/** Where the words are on the cloth: 1 inside a letter, 0 outside. Give it to the `to` of a turn: `(x, y) => (says(x, y, 0) ? 66 : 4)`. The
 * render waits until the letters have been read, and until then there are none. */
export const useBrushed = (lines: readonly Brushed[], width = W, height = H): Field => {
  const key = JSON.stringify([lines, width, height]);
  const [, again] = React.useState(0);
  const mask = masks.get(key);
  const ready = mask instanceof Uint8Array;
  React.useLayoutEffect(() => {
    if (ready) return;
    const wait = delayRender('reading the words for the nap');
    if (!masks.has(key)) masks.set(key, readMask(lines, width, height).then((m) => (masks.set(key, m), m)));
    Promise.resolve(masks.get(key)).then(() => {
      again((n) => n + 1);
      requestAnimationFrame(() => continueRender(wait));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready]);
  return (x, y) => (ready && x >= 0 && y >= 0 && x < width && y < height && mask[Math.floor(y) * width + Math.floor(x)] > 127 ? 1 : 0);
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const STEPS = 40;

/** The ground. `inks` are what a mark looks like from lying along the light to lying across it (two or more, `#rrggbb`), `ground` what is
 * between them. `rest` is how the marks lie before anything has touched them, `turns` what has turned them since, `light` the angle the
 * light comes from: move it a few degrees and the cloth is alive while everything on it stands still. Give it a field and a light can cross the
 * cloth. A `ground` of `transparent` draws only the marks, for the few that lie over a thing. `long` and `thick` are the size of one
 * mark in pixels of the cloth. `skip` leaves out the marks that the film draws itself. */
export const Nap: React.FC<{
  cloth: Cloth;
  inks: readonly string[];
  ground: string;
  rest?: number | Field;
  turns?: readonly Turn[];
  light?: number | Field;
  look?: Look;
  long?: number;
  thick?: number;
  skip?: (i: number) => boolean;
  width?: number;
  height?: number;
}> = ({cloth, inks, ground, rest = 0, turns = [], light = 0, look = {x: cloth.w / 2, y: cloth.h / 2, zoom: 1}, long = 11, thick = 2.1, skip, width = W, height = H}) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, width, height);
    g.fillStyle = ground;
    g.fillRect(0, 0, width, height);
    const lean = leans(cloth, rest, turns);
    const {zoom} = look;
    const [ox, oy] = [width / 2 - look.x * zoom, height / 2 - look.y * zoom];
    const out = (long * zoom) / 2 + thick * zoom;
    // marks of one brightness are one path: sixty thousand separate strokes would take a second
    const paths = Array.from({length: STEPS}, () => new Path2D());
    const near = zoom > 2.5;
    for (let i = 0; i < cloth.n; i++) {
      const [x, y] = [cloth.x[i] * zoom + ox, cloth.y[i] * zoom + oy];
      if (x < -out || y < -out || x > width + out || y > height + out || skip?.(i)) continue;
      const own = cloth.own[i];
      const a = (lean[i] * Math.PI) / 180;
      const half = (long * zoom * (0.8 + 0.4 * rand(i + 270001))) / 2;
      const [cx, cy] = [Math.cos(a) * half, Math.sin(a) * half];
      const from = typeof light === 'number' ? light : light(cloth.x[i], cloth.y[i], own);
      const p = paths[Math.round(clamp01(sheen(lean[i], from) * 0.86 + 0.14 * own) * (STEPS - 1))];
      if (!near) {
        p.moveTo(x - cx, y - cy);
        p.lineTo(x + cx, y + cy);
        continue;
      }
      // close up a mark is a blade: pointed at both ends and a little bent
      const w = (thick * zoom) / 2;
      const [sx, sy] = [(-cy / half) * w, (cx / half) * w];
      const [bx, by] = [sx * (own - 0.5) * 2.4, sy * (own - 0.5) * 2.4];
      p.moveTo(x - cx, y - cy);
      p.quadraticCurveTo(x + sx * 2 + bx, y + sy * 2 + by, x + cx, y + cy);
      p.quadraticCurveTo(x - sx * 2 + bx, y - sy * 2 + by, x - cx, y - cy);
    }
    const stops = inks.map(rgb);
    g.lineWidth = thick * zoom;
    g.lineCap = 'round';
    paths.forEach((p, i) => {
      const at = (i / (STEPS - 1)) * (stops.length - 1);
      const k = Math.min(stops.length - 2, Math.floor(at));
      const ink = `rgb(${stops[k].map((v, c) => Math.round(lerp(v, stops[k + 1][c], at - k))).join(',')})`;
      if (near) {
        g.fillStyle = ink;
        g.fill(p);
      } else {
        g.strokeStyle = ink;
        g.stroke(p);
      }
    });
  });
  return <canvas ref={ref} width={width} height={height} style={{position: 'absolute', inset: 0}} />;
};
