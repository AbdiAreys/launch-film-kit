import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Shutter} from '../../../src/engine/Shutter';
import {Band, Black, Counter, DISC, Ripple, Table, Waltz, Wheel} from '../kit';
import {E, T} from '../timing';
import {Control} from './Control';

// "Make it move more". The rings fly past, and a disc of 1893 spins up behind the button. The beat catches it, and from then on it takes its couples one step round on every beat.
export const Move: React.FC = () => (
  <Shutter when={[[0, T.move.to - T.move.from]]} samples={16}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const t = T.move.from + useCurrentFrame();
  return (
    <Black>
      <Table t={t} />
      <Band t={t} />
      <Waltz t={t} />
      <Wheel t={t} />
      <Ripple t={t} at={E['move.send']} r={DISC} />
      <Control t={t} />
      <Counter t={t} />
    </Black>
  );
};
