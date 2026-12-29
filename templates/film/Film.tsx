import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {Ask} from './shots/Ask';
import {Done} from './shots/Done';
import {End} from './shots/End';
import {Many} from './shots/Many';
import {Mix} from './theme';
import {type ShotId, TIMING} from './timing';

// Every shot in timing.ts needs a component here (npm run check says which are missing). Cuts plays them in order, each
// joined to the one before by the `join` it declares in timing.ts, and the mix (when one exists) plays over all of it.
const shots: Record<ShotId, React.FC> = {many: Many, ask: Ask, done: Done, end: End};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Cuts timing={TIMING} shots={shots} />
    <Mix />
  </AbsoluteFill>
);
