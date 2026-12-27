import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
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
import {AS_DRAWN, type ShotId, SPEED} from './timing';

const shots: Record<ShotId, React.FC> = {ask: Ask, grey: Grey, elbow: Elbow, rail: Rail, nod: Nod, table: Table, days: Days, all: All, name: Name};

/** The shots keep the clock they were drawn on; the film runs it at the speed of the music (timing.ts). */
export const Film: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.black}}>
      <Freeze frame={f * SPEED}>
        <Cuts timing={AS_DRAWN} shots={shots} />
      </Freeze>
      <Mix />
    </AbsoluteFill>
  );
};
