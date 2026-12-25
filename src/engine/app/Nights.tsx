import React from 'react';
import {Img} from 'remotion';
import {moon} from '../doors-math.ts';
import {at, Txt, useSkin} from './core';
import {cl, land, tint} from './skin';

// A month whose days are moons. The phases are the real ones for that month (engine/doors-math.ts), so a screen that promises a dark sky shows a true one.

/** The lit part of a moon `d` wide, as a clip path. `p` is its phase: 0 new, 0.5 full. */
export const litPart = (p: number, d: number) => {
  const r = d / 2;
  const q = p > 0.5 ? 1 - p : p;
  const k = Math.cos(2 * Math.PI * q);
  const [limb, back] = p > 0.5 ? [0, k > 0 ? 1 : 0] : [1, k > 0 ? 0 : 1];
  return `M${r} 0A${r} ${r} 0 0 ${limb} ${r} ${d}A${Math.abs(k * r).toFixed(3)} ${r} 0 0 ${back} ${r} 0Z`;
};

/** Where a day stands: the middle of its moon. */
export const dayAt = (day: number, first: number, w: number, h: number, rows = 5) => {
  const slot = first + day - 1;
  return [((slot % 7) + 0.5) * (w / 7), (Math.floor(slot / 7) + 0.44) * (h / rows)] as const;
};

export const Nights: React.FC<{f: number; from: number; x: number; y: number; w: number; h: number; year: number; month: number; days: number; /** The weekday of the first: 0 is Monday. */ first: number; src: string; d: number; /** The nights that are taken, from and to, the second one moving. */ take?: readonly [number, number]; /** Below this much light a night counts as dark. */ dark?: number; /** 0 to 1: the nights that are not dark step back. */ quiet?: number}> = ({f, from, x, y, w, h, year, month, days, first, src, d, take, dark = 0.2, quiet = 0}) => {
  const k = useSkin();
  const rows = Math.ceil((first + days) / 7);
  const a = take && take[1] > 0 ? take : undefined;
  return (
    <div style={at(x, y, {width: w, height: h})}>
      {a && Array.from({length: rows}, (_, r) => {
        const [lo, hi] = [Math.max(a[0], r * 7 - first + 1), Math.min(a[1], (r + 1) * 7 - first)];
        if (hi < lo) return null;
        const [x0, y0] = dayAt(lo, first, w, h, rows);
        const x1 = x0 + (hi - lo) * (w / 7);
        const s = d * 1.2;
        return <div key={r} style={at(x0 - s / 2, y0 - s / 2, {width: x1 - x0 + s, height: s, borderRadius: s, background: tint(k.accent, 0.2), boxShadow: `inset 0 0 0 2.4px ${k.accent}`})} />;
      })}
      {Array.from({length: days}, (_, i) => {
        const day = i + 1;
        const [cx, cy] = dayAt(day, first, w, h, rows);
        const p = land(f, from + ((first + i) % 7) * 1.2 + Math.floor((first + i) / 7) * 2.2, from + 12 + ((first + i) % 7) * 1.2 + Math.floor((first + i) / 7) * 2.2);
        const q = moon(year, month, day);
        const light = (1 - Math.cos(2 * Math.PI * q)) / 2;
        const on = a && day >= a[0] && day <= a[1] + 0.5;
        // the moons come round to their own night as they arrive
        const seen = (((q + (1 - p) * 0.5) % 1) + 1) % 1;
        return p <= 0 ? null : (
          <div key={day} style={at(cx - d / 2, cy - d / 2, {width: d, height: d, opacity: cl(p * 2)})}>
            <Img src={src} style={{position: 'absolute', width: d, height: d, opacity: 0.13}} />
            <div style={{position: 'absolute', inset: 0, borderRadius: d, boxShadow: `inset 0 0 0 1.2px ${tint(k.ink, 0.2)}`}} />
            <Img src={src} style={{position: 'absolute', width: d, height: d, opacity: light < dark ? 1 : 1 - 0.55 * quiet, clipPath: `path('${litPart(seen, d)}')`}} />
            <Txt x={d / 2} y={d + 42} s={21} kind="detail" a="c" c={on ? k.accent : light < dark ? k.ink : k.dim}>{String(day)}</Txt>
          </div>
        );
      })}
    </div>
  );
};
