import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Shutter} from '../../../src/engine/Shutter';
import {Band, Black, Counter, Halves, Score, Table, Waltz} from '../kit';
import {T} from '../timing';
import {Control} from './Control';

// "Put a love song on it". The dance rolls out of the frame and a song written as a circle rolls in after it, rim against rim. A hand reads it. Then its rings draw into the button,
// and the other song of that book closes round it from both sides: a heart, whole, and for two beats nothing else moves but the button.
const {roll, dock, halves, meet} = T.song.events;
export const Song: React.FC = () => (
  <Shutter when={[[roll, dock], [halves - 6, meet]]} samples={16}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const t = T.song.from + useCurrentFrame();
  return (
    <Black>
      <Table t={t} />
      <Band t={t} />
      <Waltz t={t} />
      <Score t={t} />
      <Halves t={t} />
      <Control t={t} />
      <Counter t={t} />
    </Black>
  );
};
