import React from 'react';
import {Line as TypeLine} from '../../../src/engine/type';
import {Ground, mono, say} from '../kit';
import {C, W} from '../theme';
import {T} from '../timing';

// The end card: the name cuts in on the last downbeat in ink, the line rises below it in orange. Hold to the last frame.

const E = T.end.events;
const NAME = 'Forkbase.';
const TAG = 'Break prod on a copy.';
const BIG = 240;
const LINE = 56;

export const End: React.FC = () => (
  <Ground>
    <TypeLine words={[NAME]} at={[E.word]} style={say(BIG)} x={W / 2} y={544} enter={{how: 'cut'}} />
    <TypeLine words={[TAG]} at={[E.line]} style={mono(LINE, {weight: 700, color: C.orange})} x={W / 2} y={752} enter={{how: 'rise'}} />
  </Ground>
);
