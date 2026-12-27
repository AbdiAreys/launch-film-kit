import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Shutter} from '../../../src/engine/Shutter';
import {Black, Counter, Wheel} from '../kit';
import {E, T} from '../timing';
import {Control} from './Control';

// The wheel stops dead, the clock on the disc is the play button again, and the control says what came back. While somebody reads, only the paper creeps.
export const Line: React.FC = () => (
  <Shutter when={[[E['line.say'] - T.line.from, E['line.say'] - T.line.from + 9]]} samples={16}>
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
