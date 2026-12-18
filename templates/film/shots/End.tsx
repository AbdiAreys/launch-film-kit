import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, ramp} from '../../../src/engine/motion';
import {Line} from '../../../src/engine/type';
import {Ground, W, say} from '../kit';
import {C, NAME} from '../theme';
import {T} from '../timing';

// The end card: the name rises up out of its own baseline, a rule draws under it, and the film holds. It ends on a
// hold, not a fade.
export const End: React.FC = () => {
  const f = useCurrentFrame();
  const {land, rule} = T.end.events;
  const p = ramp(f, rule, rule + 14, ease.out);
  return (
    <Ground>
      <Line words={[NAME]} at={[land]} style={say(150, {weight: 600})} x={W / 2} y={590} enter={{how: 'mask'}} />
      <div style={{position: 'absolute', left: W / 2 - 160, top: 640, width: 320 * p, height: 8, background: C.accent}} />
    </Ground>
  );
};
