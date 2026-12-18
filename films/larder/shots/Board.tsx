import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, Shot3D} from '../theme';

// Shot 3. The cutting board in Blender: four tiles snap into a 2x2 grid on the beat, then the three extras slide off.
export const Board: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.oat, overflow: 'hidden'}}>
      <Shot3D name="board" i={f} />
    </AbsoluteFill>
  );
};
