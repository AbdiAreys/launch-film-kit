import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {allFontsLoaded} from './fontGate';
import {type Eye, type Land, type Look, drawLand, walk} from './land.ts';
import type {Point} from './stretch.ts';

// The ground as a land in layers of flat ink, with words, lines and an interface printed on it. The maths is in land.ts, and the page that
// says what it is for is docs/tastes/relief.md. It is worked out on the processor: about half a second for a frame, the same on every machine.

const [W, H] = [1920, 1080];

export type Pen = CanvasRenderingContext2D;
/** Something drawn with the canvas, on the layers `from` to `to`. `on: 'land'` (the usual) draws in the land's own units and moves with it;
 * `on: 'frame'` draws in pixels of the frame, for what stands on a shelf. */
export type Drawn = {draw: (g: Pen) => void; on?: 'land' | 'frame'; from?: number; to?: number};
export type Scene = {land: Land; eye?: Eye; look: Omit<Look, 'prints'>; prints?: readonly Drawn[]; step?: number};

const REST: Eye = {x: W / 2, y: H / 2, zoom: 1};

/** `cast` is called once, after the fonts have loaded, for what is slow to make (a way through the land, a word as land). `at` gives the
 * land of each frame. Two or three prints is plenty: each is a whole picture. */
export function Relief<C>({cast, at}: {cast: () => C; at: (cast: C, f: number) => Scene}) {
  const f = useCurrentFrame();
  const canvas = useRef<HTMLCanvasElement>(null);
  const sheets = useRef<Pen[]>([]);
  const [made, setMade] = useState<{cast: C} | null>(null);
  const [wait] = useState(() => delayRender('the land'));
  const q = typeof window === 'undefined' ? 1 : Math.min(2, window.devicePixelRatio || 1);
  const [pw, ph] = [Math.round(W * q), Math.round(H * q)];
  useLayoutEffect(() => {
    allFontsLoaded().then(() => setMade({cast: cast()}));
  }, []);
  useLayoutEffect(() => {
    if (!made || !canvas.current) return;
    const {land, eye = REST, look, prints = [], step} = at(made.cast, f);
    const rgba = prints.map((p, i) => {
      sheets.current[i] ??= sheet(pw, ph);
      const g = sheets.current[i];
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, pw, ph);
      const z = q * (p.on === 'frame' ? 1 : eye.zoom);
      g.setTransform(z, 0, 0, z, p.on === 'frame' ? 0 : pw / 2 - eye.x * z, p.on === 'frame' ? 0 : ph / 2 - eye.y * z);
      g.save();
      p.draw(g);
      g.restore();
      return {rgba: g.getImageData(0, 0, pw, ph).data, from: p.from, to: p.to};
    });
    const g = canvas.current.getContext('2d')!;
    const image = g.createImageData(pw, ph);
    drawLand(land, eye, image.data, pw, ph, {...look, prints: rgba}, {w: W, step});
    g.putImageData(image, 0, 0);
    continueRender(wait);
  });
  return (
    <AbsoluteFill>
      <canvas ref={canvas} width={pw} height={ph} style={{width: W, height: H}} />
    </AbsoluteFill>
  );
}

const sheet = (w: number, h: number): Pen => {
  const c = document.createElement('canvas');
  [c.width, c.height] = [w, h];
  return c.getContext('2d', {willReadFrequently: true})!;
};

/** A drawing as one number for each cell, 0 to 255: give it to `farFrom` to make land of it. `draw` works in units of the frame. */
export const maskOf = (draw: (g: Pen) => void, cell = 2) => {
  const [w, h] = [W / cell, H / cell];
  const g = sheet(w, h);
  g.scale(1 / cell, 1 / cell);
  draw(g);
  const {data} = g.getImageData(0, 0, w, h);
  return {w, h, cell, alpha: Uint8Array.from({length: w * h}, (_, i) => data[i * 4 + 3])};
};

/** Words that run along a line, letter by letter, `start` units from its beginning and `off` units to its left. The font and the colour are
 * the pen's own (`g.font`, `g.fillStyle`). A line that is too short for them stops the render. */
export const setAlong = (g: Pen, text: string, line: readonly Point[], {start = 0, off = 0, spacing = 0} = {}) => {
  const on = walk(line);
  const wide = g.measureText(text).width + spacing * (text.length - 1);
  if (start + wide > on.length) throw new Error(`"${text}" needs ${Math.round(wide)} units and the line has ${Math.round(on.length - start)} left. Set it smaller, or on a longer line.`);
  g.textAlign = 'center';
  let s = start;
  [...text].forEach((ch, i) => {
    // the width up to here and not the sum of the letters, so that the font's kerning is kept
    const next = start + g.measureText(text.slice(0, i + 1)).width + spacing * (i + 1);
    const {x, y, turn} = on.at(s + (next - spacing - s) / 2);
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.fillText(ch, 0, -off);
    g.restore();
    s = next;
  });
};
