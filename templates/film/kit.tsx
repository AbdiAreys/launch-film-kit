import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {TypeStyle} from '../../src/engine/type';
import {C, H, SAY, SAY_TRACK, W} from './theme';

// The smallest useful pieces. Every shot starts from a Ground. Type moves come from src/engine/type.tsx (Line, Beat,
// Edit, Typed, Decode): they are the moves the studied films use, and none of them drops a word in from above.

export const Ground: React.FC<{color?: string; children?: React.ReactNode}> = ({color = C.paper, children}) => (
  <AbsoluteFill style={{background: color, overflow: 'hidden'}}>{children}</AbsoluteFill>
);

/** The film's speaking voice at a size. Quiet lines sit near 78 px (a capital about 5% of the frame height) in a regular
 * or medium weight; one word on a beat can be five times that. */
export const say = (size: number, o: Partial<TypeStyle> = {}): TypeStyle => ({family: SAY, size, weight: 500, tracking: SAY_TRACK, color: C.ink, ...o});

export {H, W};
