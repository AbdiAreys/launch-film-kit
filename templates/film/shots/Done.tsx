import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Shutter} from '../../../src/engine/Shutter';
import {Unit} from '../../../src/engine/type';
import {Ground, Jobs, SUN, say, strike} from '../kit';
import {ramp} from '../../../src/engine/motion';
import {C} from '../theme';
import {T} from '../timing';
import {ASK} from './Ask';

// The button is the ground now, and the press goes through all of them: every arrow it reaches stops turning and points up. Then they stand in columns, so near that they run over the edges.
export const Done: React.FC = () => (
  <Shutter when={[[0, T.done.to - T.done.from]]} samples={12}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const t = T.done.from + f;
  const off = ramp(f, -3, 8, strike);
  return (
    <Ground t={t}>
      <Jobs t={t} />
      {off < 1 && <Unit x={SUN.x + SUN.r + 44 + 1100 * off} y={SUN.y + 40} style={say(116, {color: C.night})} a={{y: 0, opacity: 1, blur: 0}}>{ASK}</Unit>}
    </Ground>
  );
};
