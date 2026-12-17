import React from 'react';
import {clamp01, rand} from './motion';

/** One stroke of paint, left to right, built from bristles: each has its own start, its own end and its own wobble, so
 * the ends break up the way a dry brush does. Vector, so it stays sharp at any size. `p` 0..1 pulls the stroke. */
export const Paint: React.FC<{
  w: number;
  h: number;
  p: number;
  color: string;
  seed?: number;
  /** how ragged the two ends are, as a share of the stroke's height */
  ragged?: number;
  /** bristles across the stroke */
  bristles?: number;
  /** how much the whole stroke sags or climbs over its length, px */
  sag?: number;
  style?: React.CSSProperties;
}> = ({w, h, p, color, seed = 1, ragged = 0.9, bristles = 34, sag = 0, style}) => {
  if (p <= 0) return null;
  const pitch = h / bristles;
  const r = (i: number, k: number) => rand(seed * 91.7 + i * 13.37 + k * 3.91);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>
      {Array.from({length: bristles}, (_, i) => {
        const y = (i + 0.5) * pitch;
        const edge = Math.abs(i / (bristles - 1) - 0.5) * 2; // 0 in the middle of the brush, 1 at its sides
        // neighbouring bristles clump, so the ragged ends come in tufts rather than noise
        const tuft = rand(seed * 17.3 + Math.floor(i / 3) * 5.1);
        const start = (0.15 + 0.5 * tuft + 0.35 * r(i, 1)) * h * ragged * (0.35 + 0.65 * edge);
        const end = w - (0.1 + 0.75 * rand(seed * 29.1 + Math.floor(i / 2) * 7.7) + 0.5 * r(i, 2)) * h * ragged * (0.5 + 0.5 * edge);
        const x1 = Math.min(end, start + (w - start) * clamp01(p) * (1 + 0.02 * r(i, 3)));
        if (x1 <= start) return null;
        const wob = (k: number) => (r(i, k) - 0.5) * pitch * 0.9;
        const at = (u: number) => start + (x1 - start) * u;
        const sy = (x: number) => Math.sin((x / w) * Math.PI) * sag;
        const d = `M${start} ${y + wob(4) + sy(start)}C${at(0.33)} ${y + wob(5) + sy(at(0.33))} ${at(0.66)} ${y + wob(6) + sy(at(0.66))} ${x1} ${y + wob(7) + sy(x1)}`;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={color} strokeWidth={pitch * (edge > 0.93 ? 1 : 1.75)} strokeLinecap="round" />
            {/* wet ridges: every few bristles leave a slightly lighter or darker line of thicker paint */}
            {r(i, 8) > 0.62 && edge < 0.9 ? (
              <path d={d} fill="none" stroke={r(i, 9) > 0.5 ? '#fff' : '#000'} strokeOpacity={0.05 + 0.06 * r(i, 10)} strokeWidth={pitch * 0.5} strokeLinecap="round" />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};
