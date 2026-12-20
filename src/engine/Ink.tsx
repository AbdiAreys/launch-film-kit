import React, {useLayoutEffect, useRef} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {useWidths} from './measure';
import {clamp01, lerp, rand} from './motion';
import {fontOf, type TypeStyle} from './type';

// Type that turns into other type out of its own ink: the letters come apart into small squares, the same squares
// travel, and they close up as the next word. After the ink transfer in .agents/skills/make-launch-film/cinetic (MIT, see
// CREDITS.md). For a value that changes into another value of the same thing (a time, a price, a name in another
// language). At rest it is real text, sharp at any size; only the flight is drawn.

export type Inked = {text: string; style: TypeStyle; x: number; y: number};
type Dot = {x: number; y: number};
type Plate = {dots: Dot[]; step: number};

const SCALE = 0.5; // the letters are read at half size: plenty for squares of 6 px
const plates = new Map<string, Plate>();

// neighbours in the list are neighbours on the frame, so ink travels in clumps instead of crossing itself
const morton = (x: number, y: number) => {
  const spread = (n: number) => {
    let v = n & 0xffff;
    v = (v | (v << 8)) & 0x00ff00ff;
    v = (v | (v << 4)) & 0x0f0f0f0f;
    v = (v | (v << 2)) & 0x33333333;
    return (v | (v << 1)) & 0x55555555;
  };
  return (spread(x) | (spread(y) << 1)) >>> 0;
};

const set = (ctx: CanvasRenderingContext2D, s: TypeStyle) => {
  ctx.font = fontOf(s);
  ctx.letterSpacing = `${(s.tracking ?? -0.02) * s.size}px`;
  ctx.textBaseline = 'alphabetic';
};

const read = (t: Inked, width: number, w: number, h: number, step: number): Plate => {
  const key = `${fontOf(t.style)}|${t.style.tracking}|${t.text}|${t.x}|${t.y}|${step}`;
  const hit = plates.get(key);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [w * SCALE, h * SCALE];
  const ctx = canvas.getContext('2d', {willReadFrequently: true}) as CanvasRenderingContext2D;
  ctx.scale(SCALE, SCALE);
  set(ctx, t.style);
  ctx.fillText(t.text, t.x - width / 2, t.y);
  const px = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const dots: Dot[] = [];
  for (let y = step / 2; y < h; y += step) {
    for (let x = step / 2; x < w; x += step) {
      if (px[(Math.floor(y * SCALE) * canvas.width + Math.floor(x * SCALE)) * 4 + 3] > 127) dots.push({x, y});
    }
  }
  dots.sort((a, b) => morton(a.x / step, a.y / step) - morton(b.x / step, b.y / step));
  const plate = {dots, step};
  plates.set(key, plate);
  return plate;
};

/** A run of values on one centre. `at` is the frame each one lands on; the flight takes the `frames` before and after
 * the midpoint, so the ground can change by a cut on the same frame, when there is the least to read. `x` is the centre. */
export const Ink: React.FC<{items: readonly Inked[]; at: readonly number[]; frames?: number; step?: number; bend?: readonly [number, number]}> = ({items, at, frames = 10, step = 7, bend = [0, -46]}) => {
  const f = useCurrentFrame();
  const {width: w, height: h} = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const m = useWidths(items.map((t) => ({text: t.text, font: fontOf(t.style), spacing: (t.style.tracking ?? -0.02) * t.style.size})));
  // which change, if any, is in the air
  const i = at.findIndex((a, k) => k > 0 && f >= a - frames / 2 && f < a + frames / 2);
  const t = i > 0 ? clamp01((f - (at[i] - frames / 2) + 0.5) / frames) : 0;
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx || !m || i < 1) return;
    const a = read(items[i - 1], m[i - 1], w, h, step);
    const b = read(items[i], m[i], w, h, step);
    const n = Math.max(a.dots.length, b.dots.length);
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = (t < 0.5 ? items[i - 1] : items[i]).style.color ?? '#000';
    for (let k = 0; k < n; k++) {
      const p = a.dots[Math.floor((k * a.dots.length) / n)];
      const q = b.dots[Math.floor((k * b.dots.length) / n)];
      const [r1, r2, r3] = [rand(k * 1.37), rand(k * 2.91 + 5), rand(k * 4.13 + 9)];
      const wait = 0.3 * (0.7 * (p.x / w) + 0.3 * r1);
      const v = clamp01((t - wait) / 0.7);
      const u = v * v * (3 - 2 * v);
      const air = 4 * u * (1 - u);
      const s = step * lerp(1.06, 0.62, air);
      const x = lerp(p.x, q.x, u) + air * (bend[0] + (r2 - 0.5) * 70);
      const y = lerp(p.y, q.y, u) + air * (bend[1] + (r3 - 0.5) * 70);
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
  });
  if (!m) return null;
  let on = 0;
  at.forEach((a, k) => {
    if (f >= a) on = k;
  });
  const now = items[on];
  return (
    <>
      {i < 1 ? (
        <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <text x={now.x - m[on] / 2} y={now.y} fill={now.style.color} style={{font: fontOf(now.style), letterSpacing: `${(now.style.tracking ?? -0.02) * now.style.size}px`}}>
            {now.text}
          </text>
        </svg>
      ) : null}
      <canvas ref={ref} width={w * 2} height={h * 2} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, visibility: i < 1 ? 'hidden' : 'visible'}} />
    </>
  );
};
