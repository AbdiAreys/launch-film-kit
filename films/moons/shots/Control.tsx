import React from 'react';
import {type Measure, useWidths} from '../../../src/engine/measure';
import {clamp01, grid, lerp, ramp} from '../../../src/engine/motion';
import {Caret, DISC, Say, Strip, fade, land} from '../kit';
import {BACK, C, LOVE, MOVE, NAME, PICK, PINK, SAY, TAG, X, Y} from '../theme';
import {E} from '../timing';

// The kit's control from the moment the wheel stops to the name. Every line of the film after the first ask is on it: what came back, what to change, which one, and who made it.
// It comes out from behind the button when somebody has something to say, and goes back in when it is sent.
const PAD = 60; // from the end of the control to its words
const [NARROW, WIDE, LAST] = [1056, 1440, 1290]; // for the answer, for an ask beside the button, and for the name
const RUN: Measure[] = [{text: TAG, font: `500 48px ${SAY}`}];
const letters = (s: string, t: number, a: number, b: number) => s.slice(0, Math.floor(clamp01((grid(t) - a + 1) / (b - a)) * s.length + 1e-6));
/** Every ask: its words, the frames its first and last letter are typed, the frame it is sent, and the cut it asks about. */
const ASKS = [
  {words: MOVE, from: E['move.key.0'], to: E['move.key.8'], sent: E['move.send'] + 9, cut: 'cut 1'},
  {words: LOVE, from: E['move.love.0'], to: E['move.love.7'], sent: E['song.roll'] + 9, cut: 'cut 2'},
  {words: PINK, from: E['pink.key.0'], to: E['pink.key.7'], sent: E['twice.press'] + 1, cut: 'cut 3'},
  {words: PICK, from: E['twice.pick.0'], to: E['twice.pick.6'], sent: E['end.shrink'], cut: 'cut 3'},
];

export const Control: React.FC<{t: number}> = ({t}) => {
  const widths = useWidths(RUN);
  const {'line.say': say, 'move.walk': walk, 'move.send': send, 'move.ask': again, 'song.roll': roll, 'pink.open': open, 'pink.part': part, 'twice.split.0': split, 'twice.press': press, 'end.shrink': end, 'end.name': name, 'end.tag': tag, 'end.land': done} = E;
  if (t < say - 1 || !widths) return null;
  // out from behind the button, 0 to 1: once for the answer and the first change, once for the second, and then for good
  const out = Math.max(ramp(t, say - 1, say + 8, land(4)) * (1 - ramp(t, send - 1, send + 8, land(2))), ramp(t, again - 1, again + 8, land(4)) * (1 - ramp(t, roll - 1, roll + 8, land(2))), ramp(t, open - 1, open + 8, land(4)));
  if (out <= 0.004) return null;
  const last = ramp(t, end - 1, end + 11, land(3));
  const wide = t < walk ? NARROW : t < send + 9 ? lerp(NARROW, WIDE, ramp(t, walk - 1, walk + 8, land(4))) : lerp(lerp(WIDE, 1120, ramp(t, part - 1, part + 12, land(3))), LAST, last);
  const w = lerp(225, wide, out);
  const words = fade(out, 0.84, 0.97);
  const said = words * fade(t, say + 4, say + 8) * (1 - fade(t, walk - 3, walk + 1));
  const ask = ASKS.find((a) => t < a.sent) ?? ASKS[3];
  const typing = t < ask.to + 5;
  const two = t >= split && t < press + 1; // while there are two, the control is about the new one
  const gone = words * (1 - fade(t, end, end + 4));
  return (
    <Strip w={w} h={lerp(lerp(201, 177, out), 201, last)} shade={out}>
      {said > 0 && (
        <>
          <Say x={X - DISC - 39} y={Y + 18} size={54} from="right" opacity={said}>{BACK[0]}</Say>
          <Say x={X + DISC + 39} y={Y + 18} size={54} opacity={said}>{BACK[1]}</Say>
        </>
      )}
      {t >= walk + 3 && gone > 0 && (
        <>
          <Say x={X - w / 2 + PAD} y={Y + 16} size={48} opacity={gone}>{letters(ask.words, t, ask.from, ask.to)}{typing && <Caret h={54} />}</Say>
          <Say x={X + w / 2 - PAD} y={Y + 16} size={48} from="right" color={two ? C.rose : C.quiet} opacity={gone * fade(t, walk + 3, walk + 7)}>{two ? 'cut 4' : ask.cut}</Say>
        </>
      )}
      {t >= name && <Say x={X - LAST / 2 + PAD} y={Y + 16} size={48}>{letters(NAME, t, name, name + 12)}</Say>}
      {t >= tag && <Say x={X + LAST / 2 - PAD - widths[0]} y={Y + 16} size={48} color={C.quiet}>{letters(TAG, t, tag, done)}</Say>}
    </Strip>
  );
};
