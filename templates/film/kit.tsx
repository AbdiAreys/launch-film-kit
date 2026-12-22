import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {TypeStyle} from '../../src/engine/type';
import {C, H, PAIRS, SAY, SAY_TRACK, W} from './theme';

// The smallest useful pieces. Every shot starts from a Ground. Type to read comes from src/engine/type.tsx (Line, Beat, Edit,
// Typed, Decode). The changes come from docs/parts.md: letters that stretch, outlines that become pictures, fronts, windows.

export const Ground: React.FC<{color?: string; children?: React.ReactNode}> = ({color = C.paper, children}) => (
  <AbsoluteFill style={{background: color, overflow: 'hidden'}}>{children}</AbsoluteFill>
);

/** The film's speaking voice at a size. The smallest sizes are in docs/craft-motion.md, "Type": with this font a main line is 123 px or
 * more and a quiet one 70 px or more. One word on a beat can be five times that. */
export const say = (size: number, o: Partial<TypeStyle> = {}): TypeStyle => ({family: SAY, size, weight: 500, tracking: SAY_TRACK, color: C.ink, ...o});

/** An empty picture frame: the stand-in for the thing every shot shares, so something crosses each cut. It is a dashed outline
 * because a filled box looks finished, and films kept it. `turn` counts half turns, so at 0.5 it is seen from its edge. Replace all of it with the
 * product, or the thing itself drawn. */
export const Card: React.FC<{x: number; y: number; size: number; turn?: number; color: string; children?: React.ReactNode}> = ({x, y, size, turn = 0, color, children}) => (
  <div
    style={{
      position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, color, boxSizing: 'border-box', border: `${Math.max(3, size * 0.006)}px dashed ${color}`,
      transform: `scaleX(${Math.max(0.03, Math.abs(Math.cos(Math.PI * turn)))})`,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: SAY, fontWeight: 500, letterSpacing: '-0.02em',
    }}
  >
    {children}
  </div>
);

/** How the card stands in the middle of the film: this large, on the left for the first thing, then on the other side each time. */
export const BIG = 700;
export const sideOf = (i: number) => (i % 2 === 0 ? 530 : W - 530);
/** The ground and ink behind thing `i`: they change every second time. */
export const pairOf = (i: number) => PAIRS[Math.floor((i + 1) / 2) % 2];
/** A small float for the thing, never for the words. It reads the film's own frame, so it runs on across a cut. */
export const float = (filmFrame: number) => H / 2 + Math.sin(filmFrame / 9) * 12;

export {H, W};
