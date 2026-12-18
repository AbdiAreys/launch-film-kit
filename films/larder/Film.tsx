import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {App} from './shots/App';
import {Board} from './shots/Board';
import {End} from './shots/End';
import {Leftovers} from './shots/Leftovers';
import {C, Mix} from './theme';
import {type ShotId, TIMING} from './timing';

// Every shot in timing.ts needs a component here. Cuts plays them in order, hard cut to hard cut, and the mix plays over
// all of it.
const shots: Record<ShotId, React.FC> = {leftovers: Leftovers, app: App, board: Board, end: End};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.oat}}>
    <Cuts timing={TIMING} shots={shots} />
    <Mix />
  </AbsoluteFill>
);
