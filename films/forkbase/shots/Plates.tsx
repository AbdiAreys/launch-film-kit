import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, Shot3D} from '../theme';

// The plates shot is Blender's: an orthographic paper world, the tall stack of 14 ink plates under the orange prod
// pointer, the second pointer sliding out to fix-billing, two orange plates set down on the new stack and two ink
// tethers unrolling back to the tall stack.

export const Plates: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.paper, overflow: 'hidden'}}>
      <Shot3D name="plates" i={f} />
    </AbsoluteFill>
  );
};
