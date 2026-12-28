import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Shutter} from '../../../src/engine/Shutter';
import {Band, Black, Counter, Song as Sheet, Table, Waltz} from '../kit';
import {T} from '../timing';
import {Control} from './Control';

// "Put a love song on it". The dance rolls out of the frame and a song written as a circle rolls in after it, rim against rim. A hand reads it. Then the round sheet draws
// itself into the other song of that book, a heart, and it beats. It is one whole sheet of paper from the first frame to the last.
const {roll, dock, turn, heart} = T.song.events;
export const Song: React.FC = () => (
  <Shutter when={[[roll, dock + 1], [turn - 1, heart + 12]]} samples={16}>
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
      <Sheet t={t} />
      <Control t={t} />
      <Counter t={t} />
    </Black>
  );
};
