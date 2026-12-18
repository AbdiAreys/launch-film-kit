import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {End} from './shots/End';
import {Field} from './shots/Field';
import {Title} from './shots/Title';
import {C, Mix} from './theme';
import {type ShotId, TIMING} from './timing';

// Every shot in timing.ts needs a component here (npm run check says which are missing). Cuts plays them in order, each
// joined to the one before by the `join` it declares in timing.ts, and the mix (when one exists) plays over all of it.
const shots: Record<ShotId, React.FC> = {title: Title, field: Field, end: End};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.paper}}>
    <Cuts timing={TIMING} shots={shots} />
    <Mix />
  </AbsoluteFill>
);
