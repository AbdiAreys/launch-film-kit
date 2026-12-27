import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {Back} from './shots/Back';
import {End} from './shots/End';
import {Line} from './shots/Line';
import {Night} from './shots/Night';
import {Twice} from './shots/Twice';
import {C, Mix} from './theme';
import {type ShotId, TIMING} from './timing';

const shots: Record<ShotId, React.FC> = {night: Night, back: Back, line: Line, twice: Twice, end: End};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.black}}>
    <Cuts timing={TIMING} shots={shots} />
    <Mix />
  </AbsoluteFill>
);
