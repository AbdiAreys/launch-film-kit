import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {Break} from './shots/Break';
import {End} from './shots/End';
import {Fork} from './shots/Field';
import {Merge} from './shots/Merge';
import {Plates} from './shots/Plates';
import {Wrong} from './shots/Title';
import {C, Mix} from './theme';
import {type ShotId, TIMING} from './timing';

// Every shot in timing.ts needs a component here (npm run check says which are missing). Cuts plays them in order, hard
// cut to hard cut, and the mix plays over all of it.
const shots: Record<ShotId, React.FC> = {wrong: Wrong, fork: Fork, plates: Plates, break: Break, merge: Merge, end: End};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.paper}}>
    <Cuts timing={TIMING} shots={shots} />
    <Mix />
  </AbsoluteFill>
);
