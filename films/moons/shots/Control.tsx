import React from 'react';
import {type Measure, useWidths} from '../../../src/engine/measure';
import {clamp01, grid, lerp, ramp} from '../../../src/engine/motion';
import {Caret, DISC, Say, Strip, fade, glide, land} from '../kit';
import {BACK, C, CHANGE, NAME, PICK, SAY, TAG, X, Y} from '../theme';
import {E} from '../timing';

// The kit's control from the moment the wheel stops to the name. Every line of the film after the first ask is on it: what came back, what to change, which one, and who made it.
const EDGE = 477; // how far the words reach from the middle
const RUN: Measure[] = [{text: TAG, font: `500 48px ${SAY}`}];
const letters = (s: string, t: number, a: number, b: number) => s.slice(0, Math.floor(clamp01((grid(t) - a + 1) / (b - a)) * s.length + 1e-6));

export const Control: React.FC<{t: number}> = ({t}) => {
  const widths = useWidths(RUN);
  const {'line.say': say, 'line.walk': walk, 'line.key.0': k0, 'line.key.11': k1, 'twice.split.0': split, 'twice.press': press, 'twice.pick.0': p0, 'twice.pick.6': p1, 'end.shrink': end, 'end.name': name, 'end.tag': tag, 'end.land': done} = E;
  if (t < say || !widths) return null;
  const come = ramp(t, say, say + 8, land(4));
  const wide = ramp(t, walk, walk + 8, glide);
  const last = ramp(t, end + 3, end + 14, glide);
  const gone = 1 - fade(t, end, end + 4);
  const said = fade(t, say + 3, say + 7) * (1 - fade(t, walk - 3, walk + 1));
  const second = t >= split && t < press + 1; // while there are two, the control is about the new one
  const ask = t < press + 1 ? letters(CHANGE, t, k0, k1) : letters(PICK, t, p0, p1);
  const typing = (t >= walk + 4 && t < k1 + 2) || (t >= press + 1 && t < p1 + 4);
  return (
    <Strip w={lerp(lerp(lerp(225, 1056, come), 1056, wide), 1290, last)} h={lerp(lerp(lerp(201, 177, come), 177, wide), 201, last)} shade={come}>
      {said > 0 && (
        <>
          <Say x={X - DISC - 39} y={Y + 18} size={54} from="right" opacity={said}>{BACK[0]}</Say>
          <Say x={X + DISC + 39} y={Y + 18} size={54} opacity={said}>{BACK[1]}</Say>
        </>
      )}
      {t >= walk + 4 && gone > 0 && (
        <>
          <Say x={X - EDGE} y={Y + 18} size={54} opacity={gone}>{ask}{typing && <Caret h={60} />}</Say>
          <Say x={X + EDGE} y={Y + 18} size={54} from="right" color={second ? C.blue : C.quiet} opacity={gone * fade(t, walk + 4, walk + 8)}>{second ? 'cut 2' : 'cut 1'}</Say>
        </>
      )}
      {t >= name && <Say x={X - 588} y={Y + 16} size={48}>{letters(NAME, t, name, name + 6)}</Say>}
      {t >= tag && <Say x={X + 588 - widths[0]} y={Y + 16} size={48} color={C.quiet}>{letters(TAG, t, tag, done)}</Say>}
    </Strip>
  );
};
