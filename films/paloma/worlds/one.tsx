import React from 'react';
import {AbsoluteFill} from 'remotion';
import {go} from '../../../src/engine/flow';
import {lerp, swell} from '../../../src/engine/motion';
import {Ask, C, H, LAST, Page, TONE, W, X, Y, code, css, mix, say} from '../kit';
import {mark, path, put, type Strip} from '../shape';
import {E} from '../timing';
import {night} from './knit';
import {Folds, Lamp, Light, foot, litBy} from './stage';

// Bars 13 and 14. One is left, and it is not one for a machine: both are right. It asks. Then the two sides go through each other, and where their light lies over each other it is white.

const FLOOR = 886;
/** How large it is what the two of them say. */
const SAID = 74, SAID_AT = 812;
/** The paper that the light goes through. Both are a little lighter than the marks, because the folds take some of it away. */
const LIGHT = {you: ['#FF9A4A', '#FF6A10'], them: ['#5CC6FF', '#1287F0']} as const;
const SIDES = [['them', -1], ['you', 1]] as const;

/** Each of them blinks once while nobody answers, and not at the same time. Yours shuts its eye when it gives way, and Jonah's when they touch. */
const blink = (f: number, s: 1 | -1) => Math.min(1, 1.15 * swell(f, s > 0 ? E.answer - 14 : E.yours + 26, 1.6));

export const One: React.FC<{f: number}> = ({f}) => {
  const out = 1.12 * go(f, E.called + 5, 0.46);
  // you give way: your side goes back and lowers its head, and then the other one comes over to it, and where they touch it is white
  const bow = go(f, E.called + 1, 0.26), near = go(f, E.called + 4, 0.28), over = go(f, E.through - 11, 0.36);
  const flat = go(f, E.through - 5, 0.42), come = go(f, E.one + 5, 0.32), cross = go(f, E.through + 2, 0.25), house = go(f, E.one + 8, 0.2), dim = house * (1 - go(f, E.through, 0.36));
  // while nobody answers, one of them insists and then the other: on every beat, and the one that is pushed gives way. When somebody types, both of them listen
  const push = [0, 1, 2].reduce((v, n) => v + (n % 2 ? 1 : -1) * 22 * swell(f, E.yours + 14 + 16 * n, 4), 0);
  const seen = go(f, E.yours, 0.4) * (1 - out);
  const stay = go(f, E.through + 1, 0.34);
  const lights = SIDES.map(([side, s]) => {
    // yours stands on the right and opens to the right. Then it goes to the left, and theirs to the right: the order in which Git writes them
    const tip = s * lerp(26 * come, -1500, cross) + push + (1 - cross) * (s > 0 ? 112 * bow - 58 * over : 206 * over);
    const strip: Strip = {...put(mark(0, 0, lerp(0, lerp(236 * (1 + 0.17 * near), 1500, cross), come), lerp(0, lerp(128 * (1 + 0.17 * near), 2600, cross), come), 50), s * tip, Y + (1 - cross) * ((s > 0 ? 54 * bow : 0) - 24 - 46 * near), 1, s > 0 ? -21 * bow * (1 - cross) : -5 * over * (1 - cross)), end: 0};
    return {side, s, tip, strip};
  });
  return (
    <AbsoluteFill style={{background: mix(night(f), '#000000', cross)}}>
      <Page>
        {/* the boards, and what falls on them */}
        <g opacity={dim}>
          <defs><linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B0514" /><stop offset="1" stopColor="#2A1744" /></linearGradient></defs>
          <rect y={FLOOR - 60} width={W} height={H - FLOOR + 60} fill="url(#floor)" />
          {Array.from({length: 23}, (_, n) => <path key={n} d={`M${X + (n - 11) * 96} ${FLOOR}L${X + (n - 11) * 176} ${H}`} stroke="#07030E" strokeOpacity={0.75} strokeWidth={3} />)}
        </g>
      </Page>
      {/* the screen stands on them */}
      <AbsoluteFill style={{opacity: dim, filter: css('high')}}><Folds high="#2B1846" deep="#0E0619" height={FLOOR} /></AbsoluteFill>
      {/* the lights, on black, and the folds that they fall on. All of it is added to the dark */}
      <AbsoluteFill style={{background: '#000', isolation: 'isolate', mixBlendMode: 'plus-lighter'}}>
        {lights.map(({side, s, tip, strip}) => {
          return (
            <Page key={side} style={{mixBlendMode: 'plus-lighter'}}>
              <Lamp x={X + tip + s * 224} from={X + s * 1120} c={C[side]} k={come * Math.max(0, 1 - 6 * cross)} bend={come} />
              <Light s={strip} flip={s < 0} tone={[mix(LIGHT[side][0], C[side], flat), mix(LIGHT[side][1], C[side], flat)]} bend={come * (1 - flat)} k={1.2 * come * (1 - go(f, E.through - 3, 0.6))} eye={(1 - blink(f, s)) * (1 - 0.94 * go(f, s > 0 ? E.called - 2 : E.through - 8, 0.5))} />
            </Page>
          );
        })}
        <AbsoluteFill style={{mixBlendMode: 'multiply'}}><Folds high="#FFFFFF" deep={mix('#8A8290', '#DCD0EE', cross)} open={go(f, E.through + 6, 0.34)} /></AbsoluteFill>
      </AbsoluteFill>
      <Page style={{mixBlendMode: 'plus-lighter', opacity: dim * come}}>
        {/* where the lamps fall on the boards: the lower part of each sheet, laid flat */}
        <clipPath id="boards"><path d={path([...foot(FLOOR), [W, H], [0, H]])} /></clipPath>
        <g clipPath="url(#boards)">{SIDES.map(([side, s]) => { const x = X + s * 330 + push; return <g key={side}><path d={`M${x - 330} ${FLOOR - 40}L${x} ${FLOOR + 84}V${FLOOR - 40}Z`} fill={mix('#000000', C[side], 0.62)} /><path d={`M${x + 330} ${FLOOR - 40}L${x} ${FLOOR + 84}V${FLOOR - 40}Z`} fill={mix('#000000', C[side], 0.42)} /></g>; })}</g>
      </Page>
      {f > E.yours - 6 && out < 1.05 && (
        <>
          <div style={{...say(158, '#F1E7FF', 560), position: 'absolute', left: 0, width: 1920, textAlign: 'center', top: 44, whiteSpace: 'nowrap', clipPath: `inset(-20px 0 ${130 - 160 * seen}% 0)`}}>This one is yours to call.</div>
          <div style={{...code(SAID, '#FFC6A3'), position: 'absolute', left: X + 56, top: SAID_AT - SAID / 2, clipPath: `inset(-10px ${100 - 100 * go(f, E.yours + 8, 0.4) + 100 * out}% -10px 0)`}}>timeout = 30s</div>
        </>
      )}
      {/* light on the dark, and ink wherever one of the lights falls on it, as in the file */}
      {f > E.yours && ['#A9DFFF', mix(C.ink, '#00479B', go(f, E.through + 7, 0.5))].map((c, i) => i && f < E.called ? null : (
        <AbsoluteFill key={i} style={{clipPath: i ? `path("${lights.map(({s, strip}) => litBy(strip, s < 0, come * (1 - flat))).join('')}")` : undefined, opacity: i ? 1 : 1 - go(f, E.through + 3, 0.6)}}>
          <div style={{...code(lerp(SAID, 116, stay), c), position: 'absolute', left: 0, width: 13 * 0.6 * lerp(SAID, 116, stay), top: lerp(SAID_AT, Y, stay) - lerp(SAID, 116, stay) / 2, transform: `translateX(${lerp(X - 56 - 13 * 0.6 * SAID, X - 6.5 * 0.6 * 116, stay)}px)`, clipPath: `inset(-10px ${104 * go(f, E.row1 - 1, 0.5)}% -10px ${100 - 100 * go(f, E.yours + 8, 0.4)}%)`}}>timeout = 60s</div>
        </AbsoluteFill>
      ))}
      {/* the one that stays goes to the middle, where the two of them are white */}
      {f < E.row1 - 4 && <Ask f={f} at={E.yours + 22} text={LAST} from={E.answer - 7} to={E.answer + 19} thinks={[5, 9]} sent={E.called - 2} left={[1, 0]} settled={E.called + 2} gone={E.row1 - 1} stays />}
    </AbsoluteFill>
  );
};
