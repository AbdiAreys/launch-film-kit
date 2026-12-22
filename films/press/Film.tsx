import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {Climb} from './shots/Climb';
import {Font} from './shots/Font';
import {Kit} from './shots/Kit';
import {Marks} from './shots/Marks';
import {Name} from './shots/Name';
import {Soda} from './shots/Soda';
import {Song} from './shots/Song';
import {C, Mix} from './theme';
import {type ShotId, TIMING} from './timing';

const shots: Record<ShotId, React.FC> = {soda: Soda, font: Font, climb: Climb, song: Song, marks: Marks, kit: Kit, name: Name};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.night}}>
    <Cuts timing={TIMING} shots={shots} />
    <Mix />
  </AbsoluteFill>
);
