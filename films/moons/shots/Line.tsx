import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Shutter} from '../../../src/engine/Shutter';
import {Black, Counter, Wheel} from '../kit';
import {E, T} from '../timing';
import {Control} from './Control';

// The wheel stops dead. On the next beat the clock on the disc is the play button again, and the control says what came back. While somebody reads, the paper moves on with the beat.
export const Line: React.FC = () => (
  <Shutter when={[[0, T.line.to - T.line.from]]} samples={16}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const t = T.line.from + useCurrentFrame();
  return (
    <Black>
      <Wheel t={t} />
      <Control t={t} />
      <Counter t={t} />
    </Black>
  );
};
