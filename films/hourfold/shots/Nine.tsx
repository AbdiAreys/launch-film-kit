import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {useWidths} from '../../../src/engine/measure';
import {ease, lerp, ramp} from '../../../src/engine/motion';
import {fontOf, Line} from '../../../src/engine/type';
import {CLOSE, Drum, Ground, PASSED, rowTop, say, W} from '../kit';
import {C} from '../theme';
import {T} from '../timing';
import {clock, PEOPLE} from '../ui/people';

// A night goes by behind the words and it is nine in the morning, as if nine were nine everywhere. Then the rows slide to
// where those days really are, and the words, cut into six, go with them.

const E = T.nine.events;
const LEN = T.nine.to - T.nine.from;
const BIG_SIZE = 600;
const BIG_TRACK = -0.045;
const BIG = say(BIG_SIZE, {tracking: BIG_TRACK});
const WORDS = [
  {text: 'Your', y: 478},
  {text: '9:00', y: 1012},
];
const AWAY = 1640; // far enough for a slice to leave the frame, even where its row moves less

const gone = (r: number, at: number) => ramp(at, E.slide + Math.abs(r - 1) * 1.2, E.land + Math.abs(r - 1) * 1.2, ease.inOut);
const hour = (at: number) => (at < E.slide ? lerp(-5, 9, ramp(at, -6, E.slide, ease.out)) : lerp(9, PASSED.hour, ramp(at, E.slide, LEN, ease.linear)));

export const Nine: React.FC = () => {
  const f = useCurrentFrame();
  const m = useWidths(WORDS.map((t) => ({text: t.text, font: fontOf(BIG), spacing: BIG_TRACK * BIG_SIZE})));
  if (!m) return <Ground color={C.night} />;
  const v = {...CLOSE, hour: hour(f)};
  const out = {at: LEN - 9, how: 'mask' as const, frames: 8};
  return (
    <Ground color={C.night}>
      <Drum v={v} turn={(r, at) => hour(at) + PEOPLE[r].off * gone(r, at)} />
      {/* white words need a sky that is never white; it clears again before the next shot picks the rows up */}
      <AbsoluteFill style={{background: `rgba(6,9,36,${(0.16 + 0.2 * ramp(f, E.land - 14, E.land)) * (1 - ramp(f, LEN - 8, LEN - 1))})`}} />
      {PEOPLE.map((p, r) => {
        const q = gone(r, f);
        const far = Math.sign(p.off) * Math.max(Math.abs(p.off) * v.cell, AWAY);
        const blur = Math.min(70, Math.abs(gone(r, f + 0.5) - gone(r, f - 0.5)) * Math.abs(far) * 0.16);
        // Toronto is whose nine it is: its slice stays until its own time takes over
        const clear = p.off === 0 ? ramp(f, E.land - 12, E.land, ease.in) : 0;
        return clear < 1 && q < 1 ? (
          <div key={p.city} style={{position: 'absolute', left: 0, top: rowTop(v, r), width: W, height: v.row + 0.7, overflow: 'hidden', filter: blur > 0.5 ? `url(#nine-${r})` : undefined}}>
            <svg width={W} height={v.row + 1} style={{position: 'absolute', left: 0, top: 0}}>
              <filter id={`nine-${r}`} x="-20%" y="0" width="140%" height="100%">
                <feGaussianBlur stdDeviation={`${blur} 0`} />
              </filter>
              {WORDS.map((t, i) => (
                <text key={t.text} x={W / 2 - m[i] / 2 - far * q} y={t.y - rowTop(v, r) - clear * v.row * 1.3} fill={C.white} style={{font: fontOf(BIG), letterSpacing: `${BIG_TRACK * BIG_SIZE}px`}}>
                  {t.text}
                </text>
              ))}
            </svg>
          </div>
        ) : null;
      })}
      {PEOPLE.map((p, r) => {
        const y = rowTop(CLOSE, r) + CLOSE.row / 2;
        const at = E.land + r * 2;
        return (
          <React.Fragment key={p.city}>
            <Line words={[p.city]} at={at} style={say(56, {color: C.white})} x={84} y={y + 20} align="left" enter={{how: 'mask'}} leave={out} />
            <Line words={[clock(9 + p.off)]} at={at} style={say(152, {color: C.white, tracking: -0.035})} x={W / 2} y={y + 53} enter={{how: 'mask'}} leave={out} />
          </React.Fragment>
        );
      })}
    </Ground>
  );
};
