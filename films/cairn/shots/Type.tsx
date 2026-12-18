import React from 'react';
import {Line} from '../../../src/engine/type';
import {Contours, Ground, say} from '../kit';
import {W} from '../theme';
import {T} from '../timing';

// The spoken cards: hook and nobody. Each word rises a fraction of its height out of nothing, where the finished line
// will stand. Both lines share one baseline, so the cut between them reads as the same place with new words.

const STYLE = say(124);
const LINE = 586;

export const Hook: React.FC = () => (
  <Ground>
    <Contours hills={[{x: 1330, y: 560, r: 250, ax: 1.5, ay: 0.75}, {x: 420, y: 900, r: 120, h: 0.35}]} at={T.hook.events.land[3]} step={1.7} draw={26} levels={15} opacity={0.2} />
    <Line words={['You', 'decided', 'this', 'already.']} at={T.hook.events.land} style={STYLE} x={W / 2} y={LINE} />
  </Ground>
);

// "down." comes last, on its own, a beat after the rest: the line is finished before anyone notices the gap
export const Nobody: React.FC = () => (
  <Ground>
    <Line words={['Nobody', 'wrote', 'it', 'down.']} at={T.nobody.events.land} style={STYLE} x={W / 2} y={LINE} />
  </Ground>
);
