import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile, useCurrentFrame} from 'remotion';
import {clamp01, lerp} from '../../src/engine/motion';
import type {TypeStyle} from '../../src/engine/type';
import {C, H, photo, SAY, SAY_TRACK, W} from './theme';
import {PEOPLE, SLEEP, WAKE} from './ui/people';

export const Ground: React.FC<{color?: string; children?: React.ReactNode}> = ({color = C.paper, children}) => (
  <AbsoluteFill style={{background: color, overflow: 'hidden'}}>{children}</AbsoluteFill>
);

export const say = (size: number, o: Partial<TypeStyle> = {}): TypeStyle => ({family: SAY, size, weight: 500, tracking: SAY_TRACK, color: C.ink, ...o});

// ------------------------------------------------------------------ the six days
// One drawing in every shot: six rings of sky, a photograph an hour. The camera is only numbers, so it can stand inside
// one hour, back off until the rows are a drum, or unroll all of it into the mark.

export type View = {
  /** the hour (in Toronto) at the middle of the view, and where that middle is */
  hour: number;
  cx: number;
  cy: number;
  /** the width of an hour, the height of a row and the space under it */
  cell: number;
  row: number;
  gap: number;
  /** how far a flat row reaches to each side */
  reach: number;
  /** 0 is flat, 1 is wrapped round a drum: 24 hours are one turn */
  curve: number;
};

/** Standing inside the rows: they fill the frame. */
export const CLOSE: View = {hour: 9, cx: W / 2, cy: H / 2, cell: 200, row: 180, gap: 0, reach: W / 2, curve: 0};
/** The close view once the rows have stood there for a bar: the days never stop going by. */
export const PASSED: View = {...CLOSE, hour: 9.24};
/** The product. */
export const DRUM: View = {hour: 10, cx: W / 2, cy: 636, cell: 146, row: 88, gap: 8, reach: 560, curve: 1};

/** The same view through a camera that has moved in on the middle of the frame. */
export const pushed = (v: View, k: number): View => ({...v, cx: W / 2 + (v.cx - W / 2) * k, cy: H / 2 + (v.cy - H / 2) * k, cell: v.cell * k, row: v.row * k, gap: v.gap * k, reach: v.reach * k});

export const between = (a: View, b: View, p: number): View => {
  const k = (n: keyof View) => lerp(a[n], b[n], p);
  // sizes grow by a constant factor, so a pull-back looks like one speed
  const z = (n: 'cell' | 'row' | 'reach') => a[n] * Math.pow(b[n] / a[n], p);
  return {hour: k('hour'), cx: k('cx'), cy: k('cy'), cell: z('cell'), row: z('row'), gap: k('gap'), reach: z('reach'), curve: k('curve')};
};

export const rowTop = (v: View, r: number) => v.cy - (v.row * 6 + v.gap * 5) / 2 + r * (v.row + v.gap);

const images = new Map<string, HTMLImageElement>();
const useImage = (src: string) => {
  const [img, setImg] = useState(() => images.get(src) ?? null);
  const [wait] = useState(() => (images.has(src) ? null : delayRender(`loading ${src}`)));
  useEffect(() => {
    if (img) {
      if (wait !== null) continueRender(wait); // after the layout effect that draws it
      return;
    }
    const i = new Image();
    i.src = src;
    void i.decode().then(() => {
      images.set(src, i);
      setImg(i);
    });
  }, [img, src, wait]);
  return img;
};

const COL = 360; // one hour in public/hourfold/photos/day.jpg
const SLICE = 324; // one of its six rows
const SS = 2; // drawn at 4K

export const Drum: React.FC<{
  v: View;
  /** the hour of their own day that stands in the middle of row r at a frame */
  turn: (r: number, f: number) => number;
  /** how far the nights are trimmed away from both ends, 0 to 1 */
  awakeOnly?: number;
}> = ({v, turn, awakeOnly = 0}) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const img = useImage(staticFile(photo('day')?.file ?? 'hourfold/photos/day.jpg'));
  useLayoutEffect(() => {
    // drawn by the processor: the thousands of thin slices of a spinning drum can hang a graphics driver
    const ctx = ref.current?.getContext('2d', {willReadFrequently: true});
    if (!ctx || !img) return;
    const R = (v.cell * 24) / (2 * Math.PI);
    const flat = v.curve < 0.001;
    const X = (d: number) => v.cx + (flat ? d : lerp(d, R * Math.sin(d / R), v.curve));
    const near = (d: number) => (flat ? 1 : lerp(1, 1 / (1 + 0.2 * (1 - Math.cos(Math.min(Math.abs(d / R), Math.PI / 2)))), v.curve));
    const snap = (x: number) => Math.round(x * SS) / SS;
    ctx.setTransform(SS, 0, 0, SS, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingQuality = 'high';
    // only the near side of the drum shows; the more it unrolls, the further round that reaches
    const edge = v.curve <= 0.5 ? 1e6 : R * Math.acos(Math.max(-1, -(1 - v.curve) / v.curve));
    const half = Math.min(edge, lerp(v.reach, v.cell * 6, v.curve));
    const sh = Math.min(SLICE, (COL * v.row) / v.cell);
    const radius = Math.min(6, v.gap * 0.75, v.row * 0.2) * (1 - v.curve);
    PEOPLE.forEach((_, r) => {
      const top = rowTop(v, r);
      const sy = r * SLICE + (SLICE - sh) / 2;
      const still = turn(r, f);
      const lo = Math.max(flat ? -v.cx - v.cell : -edge, lerp(-half, (WAKE - still - 0.5) * v.cell, awakeOnly));
      const hi = Math.min(flat ? W - v.cx + v.cell : edge, lerp(half, (SLEEP - still - 0.5) * v.cell, awakeOnly));
      ctx.save();
      if (radius > 0.5) {
        ctx.beginPath();
        ctx.roundRect(X(lo), top, X(hi) - X(lo), v.row, radius);
        ctx.clip();
      }
      // a moving ring is drawn at several moments of the open shutter, so it blurs the way film does
      const travel = Math.abs(turn(r, f + 0.4) - turn(r, f - 0.4)) * v.cell;
      const n = travel < 2 ? 1 : Math.min(44, Math.ceil(travel / 7) + 2);
      const step = flat ? v.cell : n > 1 ? 4 : 1.5;
      for (let k = 0; k < n; k++) {
        const mid = n === 1 ? still : turn(r, f - 0.4 + (0.8 * (k + 0.5)) / n);
        ctx.globalAlpha = 1 / (k + 1);
        // flat rows are drawn an hour at a time, a drum in thin upright slices
        let d = lo;
        while (d < hi - 0.01) {
          const h = mid + 0.5 + d / v.cell + 1e-7;
          const cell = Math.floor(h);
          const e = Math.min(hi, d + Math.min(step, (cell + 1 - h) * v.cell + 1e-4));
          const [x0, x1] = [snap(X(d)), snap(X(e))];
          if (x1 > x0) {
            const p = near((d + e) / 2);
            const sx = ((((cell % 24) + 24) % 24) + (h - cell)) * COL;
            ctx.drawImage(img, sx, sy, Math.max(0.5, ((e - d) / v.cell) * COL), sh, x0, v.cy + (top - v.cy) * p, x1 - x0, v.row * p + (v.gap < 0.5 ? 0.7 : 0));
          }
          d = e;
        }
      }
      ctx.globalAlpha = 1;
      if (!flat) {
        // the rings are solid: a lit upper edge, a dark lower one
        for (let d = lo; d < hi; d += 4) {
          const p = near(d + 2);
          const [x0, x1] = [snap(X(d)), snap(X(d + 4))];
          ctx.fillStyle = `rgba(255,255,255,${0.34 * v.curve * Math.max(0, Math.cos(d / R))})`;
          ctx.fillRect(x0, v.cy + (top - v.cy) * p, x1 - x0, 2);
          ctx.fillStyle = `rgba(4,6,24,${0.4 * v.curve})`;
          ctx.fillRect(x0, v.cy + (top + v.row - v.cy) * p - 3, x1 - x0, 3);
        }
      }
      ctx.restore();
    });
    if (!flat) {
      // light falls on the front of the drum and off its sides
      ctx.globalCompositeOperation = 'source-atop';
      const g = ctx.createLinearGradient(v.cx - R, 0, v.cx + R, 0);
      for (let i = 0; i <= 24; i++) {
        const s = (i / 24) * 2 - 1;
        g.addColorStop(i / 24, `rgba(5,7,26,${clamp01(0.92 * Math.pow(1 - Math.sqrt(Math.max(0, 1 - s * s)), 0.85)) * v.curve})`);
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  });
  return <canvas ref={ref} width={W * SS} height={H * SS} style={{position: 'absolute', left: 0, top: 0, width: W, height: H}} />;
};

// ------------------------------------------------------------------ inside an hour

const PANE = 1740; // an hour is a little narrower than the frame, so its neighbours show at the edges

/** The whole sky at an hour. Going from one hour to another passes every hour between. */
export const Sky: React.FC<{at: number; speed?: number; drift?: number}> = ({at, speed = 0, drift = 0}) => {
  const blur = Math.min(150, speed * PANE * 0.16);
  const half = 0.5 + (W / 2 + blur * 3) / PANE;
  const panes = [];
  for (let h = Math.floor(at + 0.5 - half); h <= Math.floor(at + 0.5 + half); h++) panes.push(h);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.night}}>
      {blur > 0.5 ? (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id="sky" x="-600" y="0" width={W + 1200} height={H} filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation={`${blur} 0`} />
          </filter>
        </svg>
      ) : null}
      <AbsoluteFill style={{filter: blur > 0.5 ? 'url(#sky)' : undefined}}>
        {panes.map((h) => {
          const file = photo(`h${String(((h % 24) + 24) % 24).padStart(2, '0')}`)?.file;
          return (
            <div key={h} style={{position: 'absolute', left: W / 2 + (h - at - 0.5) * PANE, top: 0, width: PANE + 1, height: H, overflow: 'hidden'}}>
              {file ? <Img src={staticFile(file)} style={{position: 'absolute', left: -60 + drift * 50, top: 0, width: PANE + 120, height: (PANE + 120) * 0.6, maxWidth: 'none'}} /> : null}
            </div>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(rgba(8,14,48,0.16), rgba(8,14,48,0.10) 40%, rgba(8,14,48,0.5))'}} />
    </AbsoluteFill>
  );
};

export {H, W};
