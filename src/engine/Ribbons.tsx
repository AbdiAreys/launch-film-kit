import React from 'react';
import {AbsoluteFill} from 'remotion';
import {edgeAt, frontAt, ribbonsDepth} from './ribbons-math';

// A wipe made of tall wavy ribbons whose trailing sides break up into halftone dots.

const W = 1920;
const H = 1080;
const YS = Array.from({length: 271}, (_, i) => i * 4);
const FRONT_SEED = 1;
const bandSeed = (i: number) => FRONT_SEED + i * 1.73;

/** Draws the ribbon wipe over the next scene. `f` is the local frame; `frames` is how long the front takes to cross; each band is a wavy ribbon of `width` px with `gap` px behind it and `dots` px of halftone on its revealed-facing side; `swing` is the wave height in px; `dot` is the halftone pitch in px; `from` is the side the wipe starts from; `children` is the scene being revealed. */
export const Ribbons: React.FC<{
  f: number;
  frames?: number;
  bands: {color: string; width: number; gap: number; dots?: number}[];
  swing?: number;
  dot?: number;
  from?: 'left' | 'right';
  children: React.ReactNode;
}> = ({f, frames = 16, bands, swing = 0, dot = 17, from = 'left', children}) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const g = cv.getContext('2d');
    if (!g) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    if (!bands.length) return;

    const depth = ribbonsDepth(bands);
    const X = frontAt(f, frames, depth, W, swing);
    g.save();
    if (from === 'right') {
      g.translate(W, 0);
      g.scale(-1, 1);
    }

    // Everything ahead of the front is the last band's colour, full.
    const last = bands[bands.length - 1];
    g.beginPath();
    for (const y of YS) {
      const x = X + edgeAt(y, f, FRONT_SEED, swing);
      if (y === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.lineTo(W + 240, H);
    g.lineTo(W + 240, 0);
    g.closePath();
    g.fillStyle = last.color;
    g.fill();

    const step = dot / Math.SQRT2;
    let prefix = 0;
    const prefixes: number[] = [];
    for (const b of bands) {
      prefixes.push(prefix);
      prefix += b.width + b.gap;
    }

    for (let i = bands.length - 1; i >= 0; i--) {
      const b = bands[i];
      const leadBase = X - prefixes[i];
      const seed = bandSeed(i);
      const dots = b.dots ?? 0;
      const pts = YS.map((y) => {
        const lead = leadBase + edgeAt(y, f, seed, swing);
        return {y, L: lead - b.width, R: lead};
      });

      if (b.width > dots) {
        g.beginPath();
        g.moveTo(pts[0].L + dots, pts[0].y);
        for (let k = 1; k < pts.length; k++) g.lineTo(pts[k].L + dots, pts[k].y);
        const end = pts[pts.length - 1];
        g.lineTo(end.R, end.y);
        for (let k = pts.length - 2; k >= 0; k--) g.lineTo(pts[k].R, pts[k].y);
        g.closePath();
        g.fillStyle = b.color;
        g.fill();
      }

      if (dots > 0) {
        const deep = Math.min(dots, b.width);
        g.save();
        g.beginPath();
        pts.forEach((p, k) => (k ? g.lineTo(p.L, p.y) : g.moveTo(p.L, p.y)));
        for (let k = pts.length - 1; k >= 0; k--) g.lineTo(pts[k].L + deep, pts[k].y);
        g.closePath();
        g.clip();

        let minL = Infinity;
        let maxL = -Infinity;
        for (const p of pts) {
          if (p.L < minL) minL = p.L;
          if (p.L > maxL) maxL = p.L;
        }
        const x0 = Math.max(0, minL - 1);
        const x1 = Math.min(W, maxL + deep + 1);
        const kMin = Math.floor(x0 / step) - 1;
        const kMax = Math.ceil(x1 / step) + 1;
        const lMin = Math.floor(-4 / step) - 1;
        const lMax = Math.ceil((H + 4) / step) + 1;

        g.beginPath();
        for (let kk = kMin; kk <= kMax; kk++) {
          const cx = kk * step;
          for (let ll = lMin; ll <= lMax; ll++) {
            if ((((kk + ll) % 2) + 2) % 2 !== 0) continue;
            const cy = ll * step;
            if (cy < 0 || cy > H) continue;
            const L = leadBase - b.width + edgeAt(cy, f, seed, swing);
            const s = (cx - L) / dots;
            if (s <= 0 || s >= 1) continue;
            const r = 0.72 * dot * s;
            if (r <= 0.05) continue;
            g.moveTo(cx + r, cy);
            g.arc(cx, cy, r, 0, Math.PI * 2);
          }
        }
        g.fillStyle = b.color;
        g.fill();
        g.restore();
      }
    }
    g.restore();
  });

  return (
    <AbsoluteFill>
      {children}
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
