import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Shutter} from '../../../src/engine/Shutter';
import {Black, Counter, Sky, Wheel} from '../kit';
import {E, T} from '../timing';

// Play. The frame has flooded and the film is made: four round pictures that share one turn, on the beat and between. The last of them opens into a paper wheel printed in 1540.
// It turns, and the clock of this film runs on the disc in the middle, until the next bar stops them both.
export const Back: React.FC = () => (
  <Shutter when={[[0, T.back.to]]} samples={16}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const t = T.back.from + useCurrentFrame();
  return (
    <Black>
      {t < E['back.bloom'] + 18 && <Sky t={t} />}
      <Wheel t={t} />
      <Counter t={t} />
    </Black>
  );
};
