import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {All} from './shots/All';
import {Ask} from './shots/Ask';
import {Days} from './shots/Days';
import {Elbow} from './shots/Elbow';
import {Grey} from './shots/Grey';
import {Name} from './shots/Name';
import {Nod} from './shots/Nod';
import {Rail} from './shots/Rail';
import {Table} from './shots/Table';
import {C, Mix} from './theme';
import {type ShotId, TIMING} from './timing';

const shots: Record<ShotId, React.FC> = {ask: Ask, grey: Grey, elbow: Elbow, rail: Rail, nod: Nod, table: Table, days: Days, all: All, name: Name};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.black}}>
    <Cuts timing={TIMING} shots={shots} />
    <Mix />
  </AbsoluteFill>
);
