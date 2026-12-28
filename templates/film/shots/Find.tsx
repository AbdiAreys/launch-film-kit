import React from 'react';
import {useCurrentFrame} from 'remotion';
import {lerp, ramp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {Pointer, World, X, strike} from '../kit';
import {T} from '../timing';

// One shape, three pictures of it by three people, and it does not move. All that moves is a hand on its way to it.
const LENGTH = T.find.to - T.find.from;

export const Find: React.FC = () => (
  <Shutter when={[[0, LENGTH]]} samples={12}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const t = useCurrentFrame(); // the first shot: its frames are the film's
  const p = ramp(t, -LENGTH / 3, LENGTH, strike);
  return (
    <World t={t}>
      <Pointer x={lerp(1980, X + 40, p)} y={lerp(260, 560, p) + 150 * Math.sin(Math.PI * p)} />
    </World>
  );
};
