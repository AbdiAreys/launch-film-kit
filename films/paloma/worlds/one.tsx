import React from 'react';
import {AbsoluteFill} from 'remotion';
import {go} from '../../../src/engine/flow';
import {lerp, swell} from '../../../src/engine/motion';
import {Ask, C, H, Page, TONE, W, X, Y, code, mix, say} from '../kit';
import {mark, type Strip} from '../shape';
import {E} from '../timing';
import {night} from './knit';
import {Folds, Lamp, Light} from './stage';

// Bars 13 and 14. One is left, and it is not one for a machine: both are right. It asks. Then the two sides go through each other, and where their light lies over each other it is white.

const FLOOR = 862;
const SIDES = [['them', -1], ['you', 1]] as const;

export const One: React.FC<{f: number}> = ({f}) => {
  const out = 1.12 * go(f, E.called + 5, 0.46);
  const flat = go(f, E.through - 5, 0.42), come = go(f, E.one + 5, 0.32), cross = go(f, E.through + 2, 0.25), house = go(f, E.one + 8, 0.2), dim = house * (1 - go(f, E.through, 0.36));
  // while it waits, one of them insists and then the other: on every beat, and the one that is pushed gives way
  const push = [0, 1, 2, 3, 4].reduce((v, n) => v + (n % 2 ? 1 : -1) * 22 * swell(f, E.yours + 14 + 16 * n, 4), 0);
  const seen = go(f, E.yours, 0.4) * (1 - out);
  const stay = go(f, E.through + 1, 0.34);
  return (
    <AbsoluteFill style={{background: mix(night(f), '#000000', cross)}}>
      <AbsoluteFill style={{opacity: dim}}><Folds id="dark" high="#24143C" deep="#07030E" height={FLOOR} /></AbsoluteFill>
      <Page>
        {/* the boards, and what falls on them */}
        <g opacity={dim}>
          <defs><linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B0514" /><stop offset="1" stopColor="#2A1744" /></linearGradient></defs>
          <rect y={FLOOR} width={W} height={H - FLOOR} fill="url(#floor)" />
          {Array.from({length: 23}, (_, n) => <path key={n} d={`M${X + (n - 11) * 96} ${FLOOR}L${X + (n - 11) * 176} ${H}`} stroke="#07030E" strokeOpacity={0.75} strokeWidth={3} />)}
        </g>
      </Page>
      {/* the lights, on black, and the folds that they fall on. All of it is added to the dark */}
      <AbsoluteFill style={{background: '#000', isolation: 'isolate', mixBlendMode: 'plus-lighter'}}>
        <svg width={0} height={0} style={{position: 'absolute'}}><defs><filter id="penumbra" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={1.6} /></filter></defs></svg>
        {SIDES.map(([side, s]) => {
          // yours stands on the right and opens to the right. Then it goes to the left, and theirs to the right: the order in which Git writes them
          const tip = s * lerp(26 * come, -1500, cross) + push;
          const strip: Strip = {...mark(s * tip, Y, lerp(0, lerp(236, 1500, cross), come), lerp(0, lerp(128, 2600, cross), come), 50), end: 0};
          return (
            <Page key={side} style={{mixBlendMode: 'plus-lighter'}}>
              <Lamp id={side} x={X + tip + s * 190} from={X + s * 1010} c={C[side]} k={come * (1 - cross)} />
              <Light s={strip} flip={s < 0} tone={[mix(TONE[side][0], C[side], flat), mix(TONE[side][1], C[side], flat)]} bend={come * (1 - flat)} soft={1 - flat} />
            </Page>
          );
        })}
        <AbsoluteFill style={{mixBlendMode: 'multiply'}}><Folds id="lit-by" high="#FFFFFF" deep={mix('#4B4260', '#CDBFE4', cross)} /></AbsoluteFill>
      </AbsoluteFill>
      <Page style={{mixBlendMode: 'plus-lighter', opacity: dim * come}}>
        <defs>{SIDES.map(([side]) => <radialGradient key={side} id={`pool-${side}`}><stop offset="0" stopColor={C[side]} stopOpacity={0.5} /><stop offset="1" stopColor={C[side]} stopOpacity={0} /></radialGradient>)}<clipPath id="boards"><rect y={FLOOR} width={W} height={H - FLOOR} /></clipPath></defs>
        <g clipPath="url(#boards)">{SIDES.map(([side, s]) => <ellipse key={side} cx={X + s * 330 + push} cy={FLOOR + 12} rx={430} ry={120} fill={`url(#pool-${side})`} />)}</g>
      </Page>
      {f > E.yours - 6 && out < 1.05 && (
        <>
          <div style={{...say(112, '#F1E7FF', 520), position: 'absolute', left: 0, width: 1920, textAlign: 'center', top: 96, clipPath: `inset(-20px 0 ${130 - 160 * seen}% 0)`}}>This one is yours to call.</div>
          <div style={{...code(58, '#FFC6A3'), position: 'absolute', left: 1310, top: Y - 29, clipPath: `inset(-10px ${100 - 100 * go(f, E.yours + 8, 0.4) + 100 * out}% -10px 0)`}}>timeout = 30s</div>
        </>
      )}
      {f > E.yours && <div style={{...code(lerp(58, 104, stay), mix('#A9DFFF', '#0070D0', go(f, E.through, 0.5))), position: 'absolute', left: 0, width: 13 * 0.6 * lerp(58, 104, stay), top: Y - lerp(29, 52, stay), transform: `translateX(${lerp(610 - 13 * 0.6 * 58, X - 6.5 * 0.6 * 104, stay)}px)`, clipPath: `inset(-10px 0 -10px ${100 - 100 * go(f, E.yours + 8, 0.4)}%)`}}>timeout = 60s</div>}
      {/* the one that stays goes to the middle, where the two of them are white */}
      {f < E.row1 - 4 && <Ask f={f} at={E.yours + 22} text="keep jonah's" from={E.answer} to={E.answer + 21} sent={E.called - 2} left={[1, 0]} settled={E.called + 5} gone={E.row1 + 2} stays />}
    </AbsoluteFill>
  );
};
