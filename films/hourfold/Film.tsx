import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {Clocks} from './shots/Clocks';
import {End} from './shots/End';
import {Find} from './shots/Find';
import {Nine} from './shots/Nine';
import {Own} from './shots/Own';
import {C, Mix} from './theme';
import {type ShotId, TIMING} from './timing';

const shots: Record<ShotId, React.FC> = {nine: Nine, find: Find, own: Own, clocks: Clocks, end: End};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.night}}>
    <Cuts timing={TIMING} shots={shots} />
    <Mix />
  </AbsoluteFill>
);
