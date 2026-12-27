import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Shutter} from '../../../src/engine/Shutter';
import {Band, Black, Counter, DISC, Ripple, Table, Waltz, Wheel} from '../kit';
import {E, T} from '../timing';
import {Control} from './Control';

// "Make it move more". The rings fly past, and a disc of 1893 spins up behind the button. On the beat it is caught, a drawing at a time, and its couple dances.
const {walk, send, lock, ask} = T.move.events;
export const Move: React.FC = () => (
  <Shutter when={[[walk, walk + 9], [send, lock - 1], [ask, ask + 9]]} samples={16}>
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
