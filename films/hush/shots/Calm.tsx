import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, lerp, ramp, rand} from '../../../src/engine/motion';
import {Line} from '../../../src/engine/type';
import {Ground, say} from '../kit';
import {C, UI, W} from '../theme';
import {T} from '../timing';

// A single calm sentence, then notification banners slide in from the top edge on the 8th-note grid and then faster and
// faster, each new one pushing the stack down until the sentence is buried and the frame is full.

const BANNER_TEXTS = [
  'Mom · call me when you can',
  'Slack · #launch: quick q?',
  'Shop · 20% OFF ENDS TONIGHT',
  'Bank · Card used at Corner Deli',
  'News · Markets open lower',
  'Calendar · Standup in 5 min',
  'Group chat · 14 new messages',
  'Rides · Rate your trip',
  'Photos · You have a new memory',
  'Mail · Re: re: re: invoice',
  'Game · Your energy is full',
  'Weather · Rain at 4 pm',
];

export const BANNERS = T.calm.events.banner;
export const BANNER_GEOM = {top: 12, w: 1040, h: 120, gap: 8, step: 128};
const ENTER = 9; // frames a banner takes to slide down from the top edge into the stack

const split = (text: string) => {
  const i = text.indexOf(' · ');
  return {app: i < 0 ? text : text.slice(0, i), msg: i < 0 ? '' : text.slice(i + 3)};
};

/** The same stack in calm and sweep. `f` is a calm-shot frame (sweep passes the frozen last frame). Banners whose top
 * is at or above `maskY` are gone: the sweep bar takes them with a cut, never a fade. Banners slide down from the top
 * edge with ease.out and nothing below them jolts when one lands: the stack makes room while the new one arrives. */
export const BannerStack: React.FC<{f: number; maskY?: number}> = ({f, maskY = -Infinity}) => (
  <>
    {BANNERS.map((t, i) => {
      if (f <= t - ENTER) return null;
      // each later banner pushes the ones below it down over its whole entry, finishing on its landing frame
      let push = 0;
      for (let j = i + 1; j < BANNERS.length; j++) push += BANNER_GEOM.step * ramp(f, BANNERS[j] - ENTER, BANNERS[j], ease.out);
      const p = ramp(f, t - ENTER, t, ease.out);
      const y = lerp(-BANNER_GEOM.h, BANNER_GEOM.top + push, p);
      if (y < maskY) return null;
      const jx = (rand(i * 7 + 1) - 0.5) * 80;
      const rot = (rand(i * 7 + 2) - 0.5) * 3;
      const {app, msg} = split(BANNER_TEXTS[i % BANNER_TEXTS.length]);
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: W / 2 - BANNER_GEOM.w / 2 + jx,
            top: y,
            width: BANNER_GEOM.w,
            height: BANNER_GEOM.h,
            boxSizing: 'border-box',
            background: C.panel,
            border: `2px solid ${C.edge}`,
            borderRadius: 8,
            transform: `rotate(${rot}deg)`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            paddingLeft: 44,
            paddingRight: 44,
            gap: 6,
            overflow: 'hidden',
          }}
        >
          <div style={{fontFamily: UI, fontWeight: 400, fontSize: 26, lineHeight: '30px', color: C.quiet, whiteSpace: 'nowrap'}}>{app}</div>
          <div style={{fontFamily: UI, fontWeight: 400, fontSize: 34, lineHeight: '40px', color: C.bone, whiteSpace: 'nowrap'}}>{msg}</div>
        </div>
      );
    })}
  </>
);

const SENTENCE = 'Finishing the last chapter.';

export const Calm: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Ground color={C.night} grain={0.04}>
      <Line words={[SENTENCE]} at={[0]} style={say(64)} x={W / 2} y={566} enter={{how: 'cut'}} />
      <BannerStack f={f} />
    </Ground>
  );
};
