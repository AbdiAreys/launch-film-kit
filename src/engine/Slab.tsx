import React from 'react';
import {clamp01, rand} from './motion';

/** Where cell i comes in the build: 0.75 random and 0.25 distance from the slab's centre. */
export const cellOrder = (i: number, cols = 9, rows = 6, seed = 0): number => {
  const c = i % cols;
  const r = Math.floor(i / cols);
  const dx = (c + 0.5) / cols - 0.5;
  const dy = (r + 0.5) / rows - 0.5;
  const d = Math.min(1, Math.hypot(dx, dy) / Math.hypot(0.5, 0.5));
  return 0.75 * rand(seed * 97.13 + i * 13.37 + 1) + 0.25 * d;
};

const num = (v: number) => +v.toFixed(3);

const clipFor = (built: number, cols: number, rows: number, w: number, h: number, seed: number): string | undefined => {
  if (built >= 1) return undefined;
  if (built <= 0) return "path('M0 0Z')";
  const cw = w / cols;
  const ch = h / rows;
  let d = '';
  for (let i = 0; i < cols * rows; i++) {
    if (built > cellOrder(i, cols, rows, seed)) {
      const x = (i % cols) * cw;
      const y = Math.floor(i / cols) * ch;
      d += `M${num(x)} ${num(y)}h${num(cw)}v${num(ch)}h${num(-cw)}Z`;
    }
  }
  return d ? `path('${d}')` : "path('M0 0Z')";
};

/** A glass slab with a live screen inside, built in CSS 3D.
 * w/h: outer size; r: corner radius; deep: thickness; built 0..1: cell build; seed: build order and fresh-cell colour;
 * cols/rows: cell grid; tint: fresh odd-seed cell colour; shine 0..1: glaze position; children: screen content. */
export const Slab: React.FC<{
  w: number;
  h: number;
  r: number;
  deep: number;
  built?: number;
  seed?: number;
  cols?: number;
  rows?: number;
  tint?: string;
  shine?: number;
  /** what is seen from behind; the same screen when left out, so that a slab that has turned round is never blank */
  back?: React.ReactNode;
  children: React.ReactNode;
}> = ({w, h, r, deep, built = 1, seed = 0, cols = 9, rows = 6, tint = '#C6F432', shine = 0, back, children}) => {
  const b = clamp01(built);
  const clip = clipFor(b, cols, rows, w, h, seed);
  const z = deep / 2;
  const layer = (at: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
    position: 'absolute',
    left: 0,
    top: 0,
    width: w,
    height: h,
    transform: `translateZ(${at}px)`,
    clipPath: clip,
    ...extra,
  });

  const fresh: React.ReactNode[] = [];
  if (b > 0 && b < 1) {
    const cw = w / cols;
    const ch = h / rows;
    const fill = Math.trunc(seed) % 2 === 0 ? '#FFFFFF' : tint;
    for (let i = 0; i < cols * rows; i++) {
      const o = cellOrder(i, cols, rows, seed);
      if (b > o && b - o < 0.12) {
        fresh.push(
          <div
            key={i}
            style={{
              position: 'absolute',
              left: (i % cols) * cw - 11,
              top: Math.floor(i / cols) * ch - 11,
              width: cw + 0.5,
              height: ch + 0.5,
              background: fill,
            }}
          />,
        );
      }
    }
  }

  const outline = Array.from({length: 9}, (_, i) => (
    <div
      key={i}
      style={layer(-z + (deep * i) / 8, {
        border: `3px solid rgba(255,255,255,${i === 0 || i === 8 ? 0.85 : 0.3})`,
        borderRadius: r,
        boxSizing: 'border-box',
      })}
    />
  ));
  const a = clamp01(shine) * 65;

  return (
    <div style={{position: 'relative', width: w, height: h, transformStyle: 'preserve-3d'}}>
      <div
        style={layer(-z + 0.4, {
          transform: `translateZ(${-z + 0.4}px) rotateY(180deg)`,
          backfaceVisibility: 'hidden',
        })}
      >
        <div style={{position: 'absolute', inset: 11, borderRadius: r - 9, overflow: 'hidden', background: 'rgb(60,64,70)'}}>
          {back ?? children}
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(128deg, rgba(255,255,255,.2) 0%, rgba(255,255,255,0) 34%, rgba(10,16,24,.16) 58%, rgba(10,16,24,.1) 100%)'}} />
        </div>
      </div>
      <div style={layer(-z + 1, {borderRadius: r, background: 'rgba(200,215,225,.30)'})} />
      {outline}
      <div style={layer(z - 6, {backfaceVisibility: 'hidden'})}>
        <div style={{position: 'absolute', inset: 11, borderRadius: r - 9, overflow: 'hidden'}}>{children}</div>
      </div>
      {fresh.length > 0 && (
        <div style={layer(z - 5.5, {backfaceVisibility: 'hidden'})}>
          <div style={{position: 'absolute', inset: 11, borderRadius: r - 9, overflow: 'hidden'}}>{fresh}</div>
        </div>
      )}
      <div
        style={layer(z - 1, {
          backfaceVisibility: 'hidden',
          borderRadius: r,
          background: `linear-gradient(115deg, rgba(255,255,255,.34) ${a}%, rgba(255,255,255,0) ${a + 34}%)`,
        })}
      >
        <div
          style={{
            position: 'absolute',
            left: r * 0.35,
            right: r * 0.35,
            top: 1.5,
            height: 1.5,
            borderRadius: 1,
            background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.8) 18%, rgba(255,255,255,.8) 82%, rgba(255,255,255,0))',
          }}
        />
      </div>
    </div>
  );
};
