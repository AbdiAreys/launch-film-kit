import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {Shutter} from '../../src/engine/Shutter';
import {LOOK, Mix} from './product';
import {TIMING} from './timing';
import {FAST, World} from './World';

const BlurredWorld: React.FC = () => (
  <AbsoluteFill>
    <Shutter when={FAST} samples={16} open={0.45}>
      <World />
    </Shutter>
  </AbsoluteFill>
);

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: LOOK.grounds[0], overflow: 'hidden'}}>
    <Cuts timing={TIMING} shots={{}} world={BlurredWorld} />
    <Mix />
  </AbsoluteFill>
);
