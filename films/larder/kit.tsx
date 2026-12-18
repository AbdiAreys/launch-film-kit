import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {TypeStyle} from '../../src/engine/type';
import {C, H, SERIF, SERIF_TRACK, UI, W} from './theme';

// The smallest pieces every Larder shot shares.

export const Ground: React.FC<{color?: string; children?: React.ReactNode}> = ({color = C.oat, children}) => (
  <AbsoluteFill style={{background: color, overflow: 'hidden'}}>{children}</AbsoluteFill>
);

/** Words that speak: Fraunces 700, tight. Baselines sit 0.12 em above the foot of the line box. */
export const say = (size: number, o: Partial<TypeStyle> = {}): TypeStyle => ({
  family: SERIF,
  size,
  weight: 700,
  tracking: SERIF_TRACK,
  color: C.ink,
  base: 0.12,
  ...o,
});

/** The app's own voice: DM Sans. */
export const sayUi = (size: number, o: Partial<TypeStyle> = {}): TypeStyle => ({
  family: UI,
  size,
  weight: 500,
  tracking: 0,
  color: C.ink,
  base: 0.12,
  ...o,
});

export {H, W};
