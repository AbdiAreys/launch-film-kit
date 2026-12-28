import React from 'react';
import {useCurrentFrame} from 'remotion';
import {lerp, ramp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {Typed, keystrokes} from '../../../src/engine/type';
import {BAR, Company, Control, Pointer, World, X, land, say, strike} from '../kit';
import {T} from '../timing';

// It is picked. The picture opens out, and what was only a balloon has a control hanging in its ropes. Somebody types what they want, in their words, and presses.
export const ASK = 'Ask for it here';
const {pick, type, press} = T.ask.events;
const KEYS = keystrokes(ASK, type, 22);

export const Ask: React.FC = () => (
  <Shutter when={[[pick, pick + 16], [press - 10, press + 2]]} samples={14}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const open = ramp(f, pick + 3, pick + 15, land);
  const go = ramp(f, KEYS[KEYS.length - 7], press, strike); // the hand sets off while the last word is still being typed, so nothing waits
  const down = Math.exp(-(((f - press) / 1.6) ** 2));
  return (
    <World t={T.ask.from + f}>
      {/* the first of them is on its way before the shot is over */}
      <Company t={T.ask.from + f} />
      <Control open={open} press={down}>
        <Typed text={ASK} keys={KEYS} style={say(50)} x={46} y={BAR.h / 2 + 17} done={press} />
      </Control>
      <Pointer x={lerp(X + 40, X + BAR.w / 2 - 60, go)} y={lerp(560, BAR.y + 6, go)} press={Math.max(down, Math.exp(-((f / 1.6) ** 2)))} />
    </World>
  );
};
