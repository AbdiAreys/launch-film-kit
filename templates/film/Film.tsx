import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Say} from '../../src/engine/product';
import {C, Mix, NAME, type} from './kit';
import {E} from './timing';

// Empty on purpose. The story is in brief.md, the frame numbers are in timing.ts, and the parts that are ready are in src/engine/product.tsx.
export const Film: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.ground, alignItems: 'center', justifyContent: 'center', gap: 24}}>
      <div style={type(120)}><Say f={f} at={E.name}>{NAME}</Say></div>
      <div style={type(44, 400, C.soft)}><Say f={f} at={E.line}>What it is, in five words</Say></div>
      <Mix />
    </AbsoluteFill>
  );
};
