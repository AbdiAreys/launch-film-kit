import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Shutter} from '../../../src/engine/Shutter';
import {Band, Black, Counter, Moons, Song as Sheet} from '../kit';
import {T} from '../timing';
import {Control} from './Control';

// "Lowkey try it in pink". The heart rounds itself while the moon comes out of the button, in red, and covers it to its edge. The band of numbers closes round it.
const {open, part} = T.pink.events;
export const Pink: React.FC = () => (
  <Shutter when={[[open, T.pink.to]]} samples={16}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const t = T.pink.from + useCurrentFrame();
  return (
    <Black>
      <Band t={t} />
      <Sheet t={t} />
      <Moons t={t} />
      <Control t={t} />
      <Counter t={t} />
    </Black>
  );
};
