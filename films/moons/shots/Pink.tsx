import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Shutter} from '../../../src/engine/Shutter';
import {Band, Black, Counter, Halves, Moons} from '../kit';
import {T} from '../timing';
import {Control} from './Control';

// "Lowkey try it in pink". The heart opens the way it closed, and the moon that was behind the button is there, with the band of numbers closing round it.
const {open, part} = T.pink.events;
export const Pink: React.FC = () => (
  <Shutter when={[[open, open + 9], [part, part + 17]]} samples={16}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const t = T.pink.from + useCurrentFrame();
  return (
    <Black>
      <Band t={t} />
      <Moons t={t} />
      <Halves t={t} />
      <Control t={t} />
      <Counter t={t} />
    </Black>
  );
};
