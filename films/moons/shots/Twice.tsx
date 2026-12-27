import React from 'react';
import {useCurrentFrame} from 'remotion';
import {lerp, ramp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {Band, Black, Moons, Pointer, glide, go, pressed} from '../kit';
import {X, Y} from '../theme';
import {E, T} from '../timing';
import {Control} from './Control';

// The change that was asked for, on the thing itself: the same moon in pink comes out from behind the first. One of the two is pressed, and there is one.
const {split, reach, press, leave, one} = T.twice.events;
export const Twice: React.FC = () => (
  <Shutter when={[[split[0], split[0] + 16], [reach, press], [press + 1, one + 2]]} samples={16}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const t = T.twice.from + useCurrentFrame();
  const come = ramp(t, E['twice.reach'], E['twice.press'] - 2, glide);
  const gone = ramp(t, E['twice.leave'], E['twice.leave'] + 11, go(2));
  return (
    <Black>
      <Band t={t} />
      <Moons t={t} />
      <Control t={t} />
      {t >= E['twice.reach'] && t < T.twice.from + leave + 13 && <Pointer x={lerp(lerp(X - 620, X - 330, come), X - 700, gone)} y={lerp(lerp(1130, Y + 176, come), 1200, gone)} press={pressed(t, E['twice.press'])} />}
    </Black>
  );
};
