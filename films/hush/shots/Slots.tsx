import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, Shot3D} from '../theme';

// The one Blender shot: three mail-slot boxes, slabs sliding into 12:30, then its louvre shutter opening and amber
// light spilling over the bevels and floor. Everything is in the rendered sequence.
export const Slots: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <Shot3D name="slots" i={f} dark />
    </AbsoluteFill>
  );
};
