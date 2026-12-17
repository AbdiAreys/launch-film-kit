import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, Shot3D} from '../theme';

export const Flash: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.slate}}>
      <Shot3D name="flash" i={f} dark />
    </AbsoluteFill>
  );
};
