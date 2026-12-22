import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, ramp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {share} from '../../../src/engine/stretch';
import {Ground, Word} from '../kit';
import {C, H, PAIRS} from '../theme';
import {T} from '../timing';

// The hook. Three lines fill the frame, each pushing the last one out of its way, and every letter is plucked on its own frame.
// This is where the first real thing goes: moving on frame 1, with the line that says what somebody gets.
const LINES = ['What do', 'they get', 'today?'];

export const Ask: React.FC = () => (
  <Shutter when={[[0, T.ask.to - T.ask.from]]}>
    <Lines />
  </Shutter>
);

const Lines: React.FC = () => {
  const f = useCurrentFrame();
  const {land} = T.ask.events;
  // a line's part of the height grows when it is said, and gives way when the next one comes
  const rows = share(LINES.map((_, i) => (i ? ramp(f, land[i] - 5, land[i] + 5, ease.inOut) : 1) * (1 - 0.45 * ramp(f, (land[i + 1] ?? 1e6) - 5, (land[i + 1] ?? 1e6) + 5, ease.inOut))), 0, H);
  return (
    <Ground color={C.ink}>
      {LINES.map((text, i) => <Word key={text} text={text} y={rows[i].at} h={rows[i].size} at={land[i]} f={f} ground={PAIRS[i][0]} ink={PAIRS[i][1]} />)}
    </Ground>
  );
};
