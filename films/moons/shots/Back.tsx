import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Shutter} from '../../../src/engine/Shutter';
import {Black, Counter, Sky, Wheel} from '../kit';
import {E, T} from '../timing';
import {Desk} from './Night';

// Play. The frame floods and the film is made: four round pictures, six frames each, that share one turn. The last of them opens into a paper wheel printed in 1540.
// It turns, and the clock of this film runs on the disc in the middle.
export const Back: React.FC = () => (
  <Shutter when={[[0, T.back.to]]} samples={16}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const t = T.back.from + useCurrentFrame();
  if (t < E['back.sky.0']) return <Black><Desk t={t} /></Black>;
  return (
    <Black>
      {t < E['back.bloom'] + 18 && <Sky t={t} />}
      <Wheel t={t} />
      <Counter t={t} />
    </Black>
  );
};
