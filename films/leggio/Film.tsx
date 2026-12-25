import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {C, Mix} from './theme';
import {TIMING} from './timing';
import {World} from './World';

/** Nothing is cut: every shot of the timing is the same place, so none has a component of its own. */
export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.table}}>
    <Cuts timing={TIMING} shots={{}} world={World} />
    <Mix />
  </AbsoluteFill>
);
