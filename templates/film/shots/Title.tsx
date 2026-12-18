import React from 'react';
import {Line} from '../../../src/engine/type';
import {Ground, W, say} from '../kit';
import {T} from '../timing';

// A quiet line that arrives word by word where it will stand: each word rises a fraction of its height out of nothing,
// on a frame from timing.ts. Replace the words and pick the move the treatment names (Line, Beat, Edit, Typed).
export const Title: React.FC = () => (
  <Ground>
    <Line words={['Say', 'it', 'once.']} at={T.title.events.land} style={say(96)} x={W / 2} y={572} />
  </Ground>
);
