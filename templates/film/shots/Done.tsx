import React from 'react';
import {useCurrentFrame} from 'remotion';
import {lerp, ramp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {Unit} from '../../../src/engine/type';
import {BAR, Company, Control, Pointer, World, X, say, strike} from '../kit';
import {T} from '../timing';
import {ASK} from './Ask';

// The press is answered at once: the control folds away, and what was asked for comes up out of the ground of the frame, one on every beat, each to its own place. The two pictures of the
// burst are in it, so what was a list of pictures turns out to be the answer.
const LENGTH = T.done.to - T.done.from;

export const Done: React.FC = () => (
  <Shutter when={[[0, T.done.events.up[2] + 1]]} samples={14}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const away = ramp(f, 1, 11, strike);
  const off = ramp(f, 2, Math.min(24, LENGTH), strike);
  return (
    <World t={T.done.from + f}>
      <Company t={T.done.from + f} />
      <Control open={1 - away} press={0}>
        <Unit x={46} y={BAR.h / 2 + 17} style={say(50)} a={{y: 0, opacity: 1, blur: 0}}>{ASK}</Unit>
      </Control>
      <Pointer x={lerp(X + BAR.w / 2 - 60, 1990, off)} y={lerp(BAR.y + 6, 1010, off)} />
    </World>
  );
};
