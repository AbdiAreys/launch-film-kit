import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ramp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {Button, Ground, HOME, Jobs, land} from '../kit';
import {T} from '../timing';

// Everything that has to be done, at full speed from the first frame. Half way through they make room, and one is left in the middle.
const LENGTH = T.many.to - T.many.from;

export const Many: React.FC = () => (
  <Shutter when={[[0, LENGTH]]} samples={12}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const t = useCurrentFrame(); // the first shot: its frames are the film's
  const {ring} = T.many.events;
  return (
    <Ground t={t}>
      <Jobs t={t} />
      <Button {...HOME} r={HOME.r * ramp(t, ring - 6, ring + 8, land)} turn={360 * ramp(t, ring - 6, LENGTH - 2, land)} />
    </Ground>
  );
};
