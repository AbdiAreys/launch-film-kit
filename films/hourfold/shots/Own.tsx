import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Ink} from '../../../src/engine/Ink';
import {ease, lerp, ramp} from '../../../src/engine/motion';
import {Line} from '../../../src/engine/type';
import {Ground, say, Sky, W} from '../kit';
import {C, OWN} from '../theme';
import {T} from '../timing';
import {clock, PEOPLE} from '../ui/people';

// Inside the hour. It is one moment and one place on the frame, and a different time for each of them: the same ink makes
// every time, while the sky turns from one to the next through every hour between. The last turn goes through the night.

const E = T.own.events;
const LEN = T.own.to - T.own.from;
const WHITE = C.white;
// Toronto first, then east from it, and the earliest riser last, by way of tomorrow
const ORDER = [1, 2, 3, 4, 5, 0].map((i) => PEOPLE[i]);
const HOURS = ORDER.map((p, i) => 10 + p.off + (i === 5 ? 24 : 0));
const AT = [0, ...E.turn];
/** their time and their city, in letters from there */
const own = (city: string, size: number) => say(size * OWN[city].size, {...OWN[city], size: size * OWN[city].size, color: WHITE});

/** the hour in the middle of the frame: longer turns take longer, and each lands just after its beat */
const turned = (at: number) =>
  AT.reduce((h, t, i) => {
    if (!i) return h;
    const frames = 12 + (HOURS[i] - HOURS[i - 1]) * 1.4;
    return lerp(h, HOURS[i], ramp(at, t - frames * 0.6, t + frames * 0.4, ease.inOut));
  }, HOURS[0]);

export const Own: React.FC = () => {
  const f = useCurrentFrame();
  const push = 1 + 0.06 * ramp(f, 0, LEN, ease.linear);
  return (
    <Ground color={C.night}>
      <Sky at={turned(f)} speed={Math.abs(turned(f + 0.5) - turned(f - 0.5))} drift={f / LEN} />
      <AbsoluteFill style={{transform: `scale(${push})`}}>
        <Line words={['Everyone', 'gets', 'their', 'own', 'time.']} at={E.line} style={say(84, {color: WHITE})} x={W / 2} y={170} enter={{how: 'mask'}} />
        <Ink items={ORDER.map((p) => ({text: clock(10 + p.off), style: own(p.city, 620), x: W / 2, y: 736}))} at={AT} frames={12} step={8} />
        {ORDER.map((p, k) => (
          <Line key={p.city} words={[p.city]} at={k ? AT[k] : 4} style={own(p.city, 112)} x={W / 2} y={906} enter={{how: 'mask', frames: 7}} leave={k + 1 < AT.length ? {at: AT[k + 1] - 6, how: 'mask', frames: 5} : undefined} />
        ))}
      </AbsoluteFill>
    </Ground>
  );
};
