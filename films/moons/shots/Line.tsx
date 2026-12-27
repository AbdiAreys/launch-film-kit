import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Shutter} from '../../../src/engine/Shutter';
import {Band, Black, Counter, Moons, Wheel} from '../kit';
import {E, T} from '../timing';
import {Control} from './Control';

// The wheel stops dead, the clock on the disc is the play button again, and the control says what came back. While somebody reads, only the paper creeps. Then the rings fly apart,
// and the moon that was behind the disc is there, with the band of numbers closing round it. The next thing is asked on the control.
export const Line: React.FC = () => (
  <Shutter when={[[E['line.say'] - T.line.from, E['line.say'] - T.line.from + 8], [T.line.events.open, T.line.events.open + 17]]} samples={16}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const t = T.line.from + useCurrentFrame();
  return (
    <Black>
      {t > E['line.open'] && <Band t={t} />}
      <Wheel t={t} />
      <Moons t={t} />
      <Control t={t} />
      <Counter t={t} />
    </Black>
  );
};
