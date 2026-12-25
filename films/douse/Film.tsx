import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {Table} from './Table';
import {Mix} from './theme';
import {TIMING} from './timing';

// Attention has weight. One table, one camera, one rule (bend.ts), and the lid that ends it is pulled shut by the phone itself.
export const Film: React.FC = () => (
  <AbsoluteFill style={{background: '#0F1F52'}}>
    <Cuts timing={TIMING} shots={{}} world={Table} />
    <Mix />
  </AbsoluteFill>
);
