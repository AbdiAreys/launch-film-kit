import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, lerp, ramp} from '../../../src/engine/motion';
import {Line} from '../../../src/engine/type';
import {Drum, DRUM, Ground, say, W} from '../kit';
import {C} from '../theme';
import {T} from '../timing';
import {Board} from '../ui/Board';
import {PEOPLE} from '../ui/people';

// In March two of the six put their clocks forward: their rings click round by an hour, and the meeting goes with them.
// It is still ten in Toronto, and everyone is still awake.

const E = T.clocks.events;
const LEN = T.clocks.to - T.clocks.from;
/** how far the camera has moved in by the last frame; the next shot starts from there */
export const PUSH = 1.08;
export const DST = PEOPLE.map((p) => p.off + (p.dst ? 1 : 0));

const under = (at: number) => lerp(10, 9, ramp(at, E.move - 9, E.move + 1, ease.inOut));
const forward = (r: number, at: number) => (PEOPLE[r].dst ? ramp(at, E.shift - 3 + r * 3, E.shift + 11 + r * 3, ease.snap) : 0);

export const Clocks: React.FC = () => {
  const f = useCurrentFrame();
  const push = 1 + (PUSH - 1) * ramp(f, 0, LEN - 1, ease.linear);
  const out = {at: LEN - 10, how: 'mask' as const, frames: 8};
  return (
    <Ground color={C.paper}>
      <AbsoluteFill style={{transform: `scale(${push})`}}>
        <Drum v={{...DRUM, hour: under(f)}} turn={(r, at) => under(at - r * 0.7) + PEOPLE[r].off + forward(r, at)} />
        <Line words={['In', 'March,', 'the', 'clocks', 'change.']} at={E.line} stagger={4} style={say(108)} x={W / 2} y={184} leave={{at: E.move - 8, how: 'mask', frames: 7}} enter={{how: 'mask'}} />
        <Line words={['Your', 'meeting', 'moves', 'too.']} at={E.move} stagger={4} style={say(108)} x={W / 2} y={184} leave={out} enter={{how: 'mask'}} />
        <Board hour={f >= E.move - 2 ? 9 : 10} offs={f >= E.shift ? DST : PEOPLE.map((p) => p.off)} names={-40} window={-40} leave={LEN - 10} lock={E.move} color={C.ink} />
      </AbsoluteFill>
    </Ground>
  );
};
