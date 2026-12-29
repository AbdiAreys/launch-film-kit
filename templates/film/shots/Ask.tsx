import React from 'react';
import {useCurrentFrame} from 'remotion';
import {lerp, press as push, ramp} from '../../../src/engine/motion';
import {Flash} from '../../../src/engine/Flash';
import {Shutter} from '../../../src/engine/Shutter';
import {Typed, keystrokes} from '../../../src/engine/type';
import {Button, Ground, HOME, Jobs, SUN, say, strike} from '../kit';
import {C, photo} from '../theme';
import {T, TIMING} from '../timing';

// Somebody says when they want it. "Sunrise" is a time, and it is also this: Aurora sets out, and the sun behind her is the button that was pressed. The words do not move while she is there.
export const ASK = 'Live by sunrise';
const {type, press} = T.ask.events;
const KEYS = keystrokes(ASK, type, 26);
const FLASH = TIMING.flashes![0];

export const Ask: React.FC = () => (
  <Shutter when={[[0, press + 1]]} samples={12}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const t = T.ask.from + f;
  const go = ramp(f, 0, 12, strike);
  const lit = t >= FLASH.from;
  return (
    <Ground t={t}>
      <Jobs t={t} />
      <Button x={lerp(HOME.x, SUN.x, go)} y={lerp(HOME.y, SUN.y, go)} r={lerp(HOME.r, SUN.r, go)} press={push(f, press)} />
      <Flash t={t} on={FLASH} {...SUN} show={[{photo: photo('flash-aurora'), cx: 0.405, cy: 0.25, r: 0.09}]} />
      <Typed text={ASK} keys={KEYS} style={say(116, {color: lit ? C.night : C.cloud})} x={SUN.x + SUN.r + 44} y={SUN.y + 40} done={press} />
    </Ground>
  );
};
