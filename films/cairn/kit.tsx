import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {contours, type Hill} from '../../src/engine/contours';
import {Grain} from '../../src/engine/Grain';
import {useWidths} from '../../src/engine/measure';
import {clamp01, ease, ramp} from '../../src/engine/motion';
import type {TypeStyle} from '../../src/engine/type';
import {C, H, SAY, SAY_TRACK, W, sayFont} from './theme';

// The pieces every Cairn shot shares: the grounds, type with weight, contour lines, the cursor.

export const Ground: React.FC<{color?: string; grain?: number; children?: React.ReactNode}> = ({color = C.lichen, grain = 0.06, children}) => (
  <AbsoluteFill style={{background: color, overflow: 'hidden'}}>
    {children}
    <Grain opacity={grain} />
  </AbsoluteFill>
);

/** Cairn's speaking voice at a size, for the type moves in src/engine/type.tsx. Lines are 500; the shouted word and the
 * name are 600. Nothing in this film falls into place: words rise a little out of nothing, come up from behind their
 * own baseline, or cut in on the beat. */
export const say = (size: number, o: Partial<TypeStyle> = {}): TypeStyle => ({family: SAY, size, weight: 500, tracking: SAY_TRACK, color: C.slate, base: 0.1, ...o});

export const Word: React.FC<{size: number; x: number; y: number; color?: string; sx?: number; sy?: number; rot?: number; origin?: string; children: React.ReactNode}> = ({
  size,
  x,
  y,
  color = C.slate,
  sx = 1,
  sy = 1,
  rot = 0,
  origin = '50% 100%',
  children,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y - size,
      height: size,
      lineHeight: `${size}px`,
      // Familjen Grotesk's baseline sits 0.1 em above the bottom of a line box as tall as its type; this puts it on y
      transform: `translateY(${0.1 * size}px) rotate(${rot}deg) scale(${sx}, ${sy})`,
      transformOrigin: origin,
      fontFamily: SAY,
      fontWeight: 600,
      fontSize: size,
      letterSpacing: `${SAY_TRACK}em`,
      color,
      whiteSpace: 'pre',
    }}
  >
    {children}
  </div>
);

/** Contour lines around heavy things. They open outward from the top of the hill: line k starts at `at + k * step` and
 * takes `draw` frames to go round. `drift` keeps the map breathing while it holds. */
export const Contours: React.FC<{
  hills: Hill[];
  at?: number;
  step?: number;
  draw?: number;
  levels?: number;
  seed?: number;
  noise?: number;
  color?: string;
  opacity?: number;
  w?: number;
  h?: number;
  width?: number;
  style?: React.CSSProperties;
}> = ({hills, at = -999, step = 1.6, draw = 22, levels = 13, seed = 3, noise = 0.12, color = C.slate, opacity = 0.2, w = W, h = H, width = 1.25, style}) => {
  const f = useCurrentFrame();
  const lines = contours({w, h, hills, levels, seed, noise});
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>
      {lines.map((l, i) => {
        const p = ramp(f, at + l.level * step, at + l.level * step + draw, ease.out);
        if (p <= 0) return null;
        // every fourth line is the index line, drawn a little heavier, as on a real map
        const index = l.level % 4 === 0;
        return (
          <path
            key={i}
            d={l.d}
            fill="none"
            stroke={color}
            strokeOpacity={opacity * (index ? 1.5 : 1)}
            strokeWidth={width * (index ? 1.5 : 1)}
            strokeDasharray={p < 1 ? `${l.length * 1.02}` : undefined}
            strokeDashoffset={p < 1 ? l.length * 1.02 * (1 - p) : undefined}
          />
        );
      })}
    </svg>
  );
};

/** The oversized cursor: slate arrow, heavy white edge, soft shadow. `press` 0..1. */
export const Cursor: React.FC<{x: number; y: number; size?: number; press?: number}> = ({x, y, size = 72, press = 0}) => (
  <svg
    width={size * 0.75}
    height={size}
    viewBox="-4 -4 48 64"
    style={{
      position: 'absolute',
      left: x - size / 16,
      top: y - size / 16,
      transform: `scale(${1 - 0.14 * press})`,
      transformOrigin: '8% 6%',
      filter: 'drop-shadow(0 8px 12px rgba(10,14,16,0.35))',
      overflow: 'visible',
    }}
  >
    <path d="M2 2 L2 46 L13.2 35.4 L21 53 L29.4 49.4 L21.8 32 L37 32 Z" fill={C.slate} stroke="#fff" strokeWidth="3.6" strokeLinejoin="round" />
  </svg>
);
