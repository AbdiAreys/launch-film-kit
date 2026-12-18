import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Grain} from '../../src/engine/Grain';
import type {TypeStyle} from '../../src/engine/type';
import {C, H, SAY, SAY_TRACK, UI, W} from './theme';

// The smallest useful pieces. Every shot starts from a Ground. Type moves come from src/engine/type.tsx (Line, Beat,
// Edit, Typed, Decode): they are the moves the studied films use, and none of them drops a word in from above.

export const Ground: React.FC<{color?: string; grain?: number; children?: React.ReactNode}> = ({color = C.night, grain = 0.04, children}) => (
  <AbsoluteFill style={{background: color, overflow: 'hidden'}}>
    {children}
    {grain > 0 ? <Grain opacity={grain} /> : null}
  </AbsoluteFill>
);

/** Hush's speaking voice at a size: Sora 600, tight on anything large. `base` is the baseline of Sora inside a line box
 * as tall as its type. */
export const say = (size: number, o: Partial<TypeStyle> = {}): TypeStyle => ({
  family: SAY,
  size,
  weight: 600,
  tracking: SAY_TRACK,
  color: C.bone,
  base: 0.1,
  ...o,
});

/** Interface type: Inter, upright and unspaced. `base` is the baseline of Inter inside a line box as tall as its type. */
export const ui = (size: number, weight = 400, o: Partial<TypeStyle> = {}): TypeStyle => ({
  family: UI,
  size,
  weight,
  tracking: 0,
  color: C.bone,
  base: 0.136,
  ...o,
});

export const PANEL = {x: (W - 700) / 2, y: (H - 1000) / 2, w: 700, h: 1000};
export {H, W};
