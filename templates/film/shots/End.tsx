import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, ramp} from '../../../src/engine/motion';
import {Ground, Say} from '../kit';
import {C, NAME, W} from '../theme';
import {T} from '../timing';

// The end card: the name lands, a rule draws under it, and the film holds. It ends on a hold, not a fade.
export const End: React.FC = () => {
  const f = useCurrentFrame();
  const {land, rule} = T.end.events;
  const p = ramp(f, rule, rule + 14, ease.out);
  return (
    <Ground>
      <Say words={[NAME]} land={[land]} size={240} y={560} />
      <div style={{position: 'absolute', left: W / 2 - 160, top: 640, width: 320 * p, height: 8, background: C.accent}} />
    </Ground>
  );
};
