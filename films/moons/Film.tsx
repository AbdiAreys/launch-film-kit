import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {Back} from './shots/Back';
import {End} from './shots/End';
import {Line} from './shots/Line';
import {Move} from './shots/Move';
import {Night} from './shots/Night';
import {Pink} from './shots/Pink';
import {Song} from './shots/Song';
import {Twice} from './shots/Twice';
import {C, Mix} from './theme';
import {type ShotId, TIMING} from './timing';

const shots: Record<ShotId, React.FC> = {night: Night, back: Back, line: Line, move: Move, song: Song, pink: Pink, twice: Twice, end: End};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.black}}>
    <Cuts timing={TIMING} shots={shots} />
    <Mix />
  </AbsoluteFill>
);
