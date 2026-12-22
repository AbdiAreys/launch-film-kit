import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, lerp, ramp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {Line} from '../../../src/engine/type';
import {BIG, Card, Ground, float, pairOf, say, sideOf} from '../kit';
import {G, T} from '../timing';

// The hook. A line a beat, and the card drops to stand beside each one; then it grows, ready for the next shot. This is where the
// first real thing goes: moving on frame 1, with the line that says what somebody gets.
const LINES = ['What do', 'they get', 'today?'];
const {land} = T.ask.events;
const GROW = G.bar;
const TURN = G.bar + 2 * G.beat;

export const Ask: React.FC = () => (
  <Shutter when={[[0, 8], ...land.slice(1).map((l) => [l - 5, l + 5] as const), [GROW - 4, GROW + 12], [TURN - 4, TURN + 10]]}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const [ground, ink] = pairOf(-1);
  const row = (i: number) => 270 + i * 270;
  // from above the frame to the first line, then one line down on each beat
  const small = lerp(-60, row(0), ramp(f, -2, 8, ease.out)) + land.slice(1).reduce((y, l) => y + 270 * ramp(f, l - 5, l + 5, ease.inOut), 0);
  const big = ramp(f, GROW - 4, GROW + 12, ease.inOut);
  return (
    <Ground color={ground}>
      {LINES.map((text, i) => (
        <Line key={text} words={text.split(' ')} at={land[i]} stagger={0} style={say(200, {weight: 700, color: ink})} x={110} y={row(i) + 70} align="left" enter={{how: i ? 'mask' : 'cut'}} leave={{at: T.ask.to - T.ask.from - 8, how: 'mask', frames: 7}} />
      ))}
      <Card x={sideOf(-1)} y={lerp(small, float(f), big)} size={lerp(230, BIG, big)} turn={ramp(f, TURN - 4, TURN + 10, ease.inOut)} color={ink} ink={ground} />
    </Ground>
  );
};
