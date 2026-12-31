import React from 'react';
import {AbsoluteFill} from 'remotion';
import {go} from '../../../src/engine/flow';
import {lerp, swell} from '../../../src/engine/motion';
import {Ask, C, Fold, Page, TONE, X, Y, code, mix, say} from '../kit';
import {mark, type Strip} from '../shape';
import {E} from '../timing';

// Bars 13 and 14. One is left, and it is not one for a machine: both are right. It asks. Then the two sides go through each other, and where their light lies over each other it is white.

const Side: React.FC<{f: number; side: 'you' | 'them'}> = ({f, side}) => {
  const s = side === 'you' ? 1 : -1, T = side === 'you' ? TONE.you : TONE.them, flat = go(f, E.through - 5, 0.42);
  const come = go(f, E.one + 5, 0.32), cross = go(f, E.through + 2, 0.25);
  // yours stands on the right and opens to the right. Then it goes to the left, and theirs to the right: the order in which Git writes them
  // while it waits, one of them insists and then the other: on every beat, and the one that is pushed gives way
  const push = [0, 1, 2, 3, 4].reduce((v, n) => v + (n % 2 ? 1 : -1) * 22 * swell(f, E.yours + 14 + 16 * n, 4), 0);
  const tip = X + s * lerp(26 * come, -1500, cross) + push;
  const strip: Strip = {...mark(s * tip, Y, lerp(0, lerp(236, 1500, cross), come), lerp(0, lerp(128, 2600, cross), come), 50), end: 0};
  return <Fold s={strip} flip={s < 0} tone={[mix(T[0], C[side], flat), mix(T[1], C[side], flat)]} lines={cross > 0.02 ? 0 : 9} fine={0.26 * (1 - flat)} seal={flat > 0.5} />;
};

export const One: React.FC<{f: number}> = ({f}) => {
  const out = 1.12 * go(f, E.called + 5, 0.46);
  return (
    <AbsoluteFill style={{background: f < E.one + 18 ? undefined : '#06020C', isolation: 'isolate'}}>
      <Ask f={f} at={E.yours + 22} text="jonah's right" from={E.answer} to={E.answer + 22} sent={E.called} left={[1, 0]} settled={E.called + 4} gone={E.through - 5} />
      <Page style={{mixBlendMode: 'plus-lighter'}}><Side f={f} side="them" /></Page>
      <Page style={{mixBlendMode: 'plus-lighter'}}><Side f={f} side="you" /></Page>
      {f > E.yours - 6 && out < 1.05 && (
        <>
          <div style={{...say(112, '#E6D6F7', 520), position: 'absolute', left: 0, width: 1920, textAlign: 'center', top: 96, clipPath: `inset(-20px 0 ${130 - 160 * go(f, E.yours, 0.4) * (1 - out)}% 0)`}}>This one is yours to call.</div>
          <div style={{...code(58, '#8FD6FF'), position: 'absolute', right: 1920 - 610, top: Y - 29, clipPath: `inset(-10px 0 -10px ${100 - 100 * go(f, E.yours + 8, 0.4) + 100 * out}%)`}}>timeout = 60s</div>
          <div style={{...code(58, '#FFB184'), position: 'absolute', left: 1310, top: Y - 29, clipPath: `inset(-10px ${100 - 100 * go(f, E.yours + 8, 0.4) + 100 * out}% -10px 0)`}}>timeout = 30s</div>
        </>
      )}
    </AbsoluteFill>
  );
};
