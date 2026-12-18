import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp01} from '../../src/engine/motion';
import type {TypeStyle} from '../../src/engine/type';
import {C, H, MONO, SAY, SAY_TRACK, W} from './theme';

// The pieces every Forkbase shot shares: the paper ground, the terminal grid, the drawn strokes of type, and the Style
// objects the type moves in src/engine/type.tsx use.

export const Ground: React.FC<{color?: string; children?: React.ReactNode}> = ({color = C.paper, children}) => (
  <AbsoluteFill style={{background: color, overflow: 'hidden'}}>{children}</AbsoluteFill>
);

/** Terminal geometry, 1080p: 44 px mono, 64 px line height, left margin 160, tag row above. */
export const TERM = {left: 160, top: 200, line: 64, size: 44};
export const TAG = {left: 160, top: 64, height: 48};

/** Forkbase's spoken lines: Space Grotesk 700, tight, baseline set for the font. */
export const say = (size: number, o: Partial<TypeStyle> = {}): TypeStyle => ({
  family: SAY,
  size,
  weight: 700,
  tracking: SAY_TRACK,
  color: C.ink,
  base: 0.1,
  ...o,
});

/** Mono labels and the closing line set as type moves. */
export const mono = (size: number, o: Partial<TypeStyle> = {}): TypeStyle => ({
  family: MONO,
  size,
  weight: 400,
  tracking: 0,
  color: C.ink,
  base: 0.1,
  ...o,
});

/** One row of terminal text in coloured runs. It appears whole on its frame: printed output cuts in, never moves. */
export type Run = {t: string; c?: string; w?: 400 | 700};
export const Line: React.FC<{y: number; runs: Run[]; x?: number; size?: number}> = ({y, runs, x = TERM.left, size = TERM.size}) => (
  <div style={{position: 'absolute', left: x, top: y, height: TERM.line, lineHeight: `${TERM.line}px`, fontFamily: MONO, fontWeight: 400, fontSize: size, letterSpacing: 0, fontFeatureSettings: '"liga" 0, "calt" 0', whiteSpace: 'pre', color: C.ink}}>
    {runs.map((r, i) => (
      <span key={i} style={{color: r.c ?? C.ink, fontWeight: r.w ?? 400}}>
        {r.t}
      </span>
    ))}
  </div>
);

/** The top-left label row: an orange PROD tag or an ink-outlined branch tag, with a mute session label beside it. */
export const TagRow: React.FC<{tag?: string; outline?: boolean; mute?: string}> = ({tag, outline, mute}) => (
  <div style={{position: 'absolute', left: TAG.left, top: TAG.top, height: TAG.height, display: 'flex', alignItems: 'center', gap: 18}}>
    {tag ? (
      <div
        style={{
          height: TAG.height,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          padding: '0 14px',
          borderRadius: 4,
          background: outline ? 'transparent' : C.orange,
          border: outline ? `2px solid ${C.ink}` : undefined,
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 28,
          lineHeight: 1,
          letterSpacing: '0.01em',
          fontFeatureSettings: '"liga" 0, "calt" 0',
          color: C.ink,
          whiteSpace: 'nowrap',
        }}
      >
        {tag}
      </div>
    ) : null}
    {mute ? (
      <div style={{fontFamily: MONO, fontWeight: 400, fontSize: 30, lineHeight: 1, fontFeatureSettings: '"liga" 0, "calt" 0', color: C.mute, whiteSpace: 'nowrap'}}>{mute}</div>
    ) : null}
  </div>
);

/** A block cursor: 25 x 46 px, sitting on the baseline of a 64 px terminal row. */
export const Cursor: React.FC<{x: number; y: number; on?: boolean}> = ({x, y, on = true}) =>
  on ? <div style={{position: 'absolute', left: x, top: y + 10, width: 25, height: 46, background: C.ink}} /> : null;

/** Terminal blink: 8 frames on, 8 frames off. Stepped with the frame so it is identical in the 60 fps master. */
export const blink = (f: number) => Math.floor(f / 8) % 2 === 0;

/** The drawn cross (two strokes) and tick (two strokes): never font glyphs. `p` draws the strokes from 0 to 1. */
export const Cross: React.FC<{x: number; y: number; color?: string; p?: number}> = ({x, y, color = C.orange, p = 1}) => (
  <svg width={30} height={32} viewBox="0 0 30 32" style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    <path d="M5 6 L25 26" fill="none" stroke={color} strokeWidth={4.6} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - clamp01(p * 2)} pathLength={1} />
    <path d="M25 6 L5 26" fill="none" stroke={color} strokeWidth={4.6} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - clamp01(p * 2 - 1)} pathLength={1} />
  </svg>
);

export const Tick: React.FC<{x: number; y: number; color?: string; p?: number}> = ({x, y, color = C.ink, p = 1}) => (
  <svg width={30} height={32} viewBox="0 0 30 32" style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    <path d="M5 17 L12 25" fill="none" stroke={color} strokeWidth={4.6} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - clamp01(p * 2)} pathLength={1} />
    <path d="M12 25 L25 5" fill="none" stroke={color} strokeWidth={4.6} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - clamp01(p * 2 - 1)} pathLength={1} />
  </svg>
);

export {H, W};
