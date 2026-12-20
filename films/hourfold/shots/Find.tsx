import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, lerp, ramp} from '../../../src/engine/motion';
import {Line} from '../../../src/engine/type';
import {between, Drum, DRUM, Ground, H, PASSED, say, Sky, W} from '../kit';
import {C} from '../theme';
import {T} from '../timing';
import {Board, PANE_BOTTOM, PANE_TOP, PANE_W} from '../ui/Board';
import {PEOPLE} from '../ui/people';

// The camera stands back and the rows are rings on a drum. It spins a whole day, then the window tries the hours, a beat
// each, like the dials of a lock, until all six are awake.

const E = T.find.events;
const LEN = T.find.to - T.find.from;
/** where the window stands, by event: your nine, then the afternoon, then back towards the one that works */
const TRY = [9, 14, 12, 11, 10];
const STOPS = [...E.hop, E.lock];

const under = (at: number) => {
  const spin = lerp(PASSED.hour - 24, TRY[0], ramp(at, 0, STOPS[0] - 3, ease.travel));
  return STOPS.reduce((x, stop, i) => (i ? lerp(x, TRY[i], ramp(at, stop - 9, stop + 1, ease.inOut)) : x), spin);
};

export const Find: React.FC = () => {
  const f = useCurrentFrame();
  const v = between(PASSED, DRUM, ramp(f, 0, 34, ease.travel));
  const hour = TRY[STOPS.reduce((k, stop, i) => (f >= stop - 2 ? i : k), 0)];
  const open = ramp(f, E.open, LEN - 1, ease.in);
  const push = 1 + 0.07 * ramp(f, 24, LEN, ease.linear);
  // the window is a hole in the product: it grows until it is a strip of that hour's sky, the height of the frame
  const y = (n: number) => H / 2 + (n - H / 2) * push;
  const [top, bottom] = [lerp(y(PANE_TOP), -4, open), H - lerp(y(PANE_BOTTOM), H + 4, open)];
  const side = W / 2 - (PANE_W * push) / 2;
  return (
    <Ground color={C.night}>
      <AbsoluteFill style={{transform: `scale(${push})`}}>
        <Drum v={v} turn={(r, at) => under(at - (at > 4 ? r * 0.7 : 0)) + PEOPLE[r].off} />
        <Line words={['Find', 'the', 'hour', 'everyone’s', 'awake.']} at={E.line} style={say(108, {color: C.white})} x={W / 2} y={184} leave={{at: E.open - 8, how: 'mask', frames: 8}} enter={{how: 'mask'}} />
        <Board hour={hour} offs={PEOPLE.map((p) => p.off)} names={28} window={E.hop[0]} lock={E.lock} quiet={E.open - 6} color={C.white} />
      </AbsoluteFill>
      {f >= E.open ? (
        <AbsoluteFill style={{clipPath: `inset(${top}px ${side}px ${bottom}px ${side}px)`}}>
          <Sky at={10} />
        </AbsoluteFill>
      ) : null}
    </Ground>
  );
};
