import React from 'react';
import {useCurrentFrame} from 'remotion';
import {useWidths} from '../../../src/engine/measure';
import {ease, ramp} from '../../../src/engine/motion';
import {Line} from '../../../src/engine/type';
import {Ground, say} from '../kit';
import {C, H, Photo, SERIF_TRACK, W, serifFont} from '../theme';
import {STAMP_ROTS, STAMP_TEXTS, T} from '../timing';

// Shot 1. Four real photos cut in on the beat, each stamped in tomato red a few frames later. The stamp is cut in whole
// on its frame. Then all four become a 2x2 grid on white and the question rises on an oat band.

const PHOTOS = ['lemon', 'eggs', 'spinach', 'rice'] as const;
// The photos are 3:2 on white; a small vertical offset keeps each subject a little off-centre.
const FY = [0.45, 0.55, 0.58, 0.42];
// Where each stamp sits on its photo, before it is clamped 64 px inside the frame.
const STAMP_AT: [number, number][] = [
  [480, 905],
  [1410, 880],
  [960, 905],
  [960, 735],
];

const STAMP_PX = 140;
const STAMP_STYLE = say(STAMP_PX, {color: C.tomato});
const ASK_STYLE = say(200, {color: C.ink});
const BORDER = 6;
const PAD_X = 30;
const PAD_Y = 14;
const INSET = 16;
const GAP = 16;
const CELL_W = (W - INSET * 2 - GAP) / 2;
const CELL_H = (H - INSET * 2 - GAP) / 2;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const Stamp: React.FC<{i: number; f: number; width: number}> = ({i, f, width}) => {
  const {stamp, cut} = T.leftovers.events;
  const end = i < 3 ? cut[i + 1] : T.leftovers.events.grid;
  if (f < stamp[i] || f >= end) return null;
  const rot = STAMP_ROTS[i];
  const boxW = width + PAD_X * 2 + BORDER * 2;
  const boxH = STAMP_PX + PAD_Y * 2 + BORDER * 2;
  const sin = Math.abs(Math.sin((rot * Math.PI) / 180));
  const cos = Math.abs(Math.cos((rot * Math.PI) / 180));
  const hw = (boxW * cos + boxH * sin) / 2;
  const hh = (boxW * sin + boxH * cos) / 2;
  const cx = clamp(STAMP_AT[i][0], 64 + hw, W - 64 - hw);
  const cy = clamp(STAMP_AT[i][1], 64 + hh, H - 64 - hh);
  return (
    <div
      style={{
        position: 'absolute',
        left: cx,
        top: cy,
        width: boxW,
        height: boxH,
        boxSizing: 'border-box',
        border: `${BORDER}px solid ${C.tomato}`,
        borderRadius: 4,
        transform: `translate(-50%, -50%) rotate(${rot}deg)`,
        transformOrigin: '50% 50%',
      }}
    >
      <Line
        words={[STAMP_TEXTS[i]]}
        at={[stamp[i]]}
        style={STAMP_STYLE}
        x={(width + PAD_X * 2) / 2}
        y={PAD_Y + STAMP_PX * (1 - (STAMP_STYLE.base ?? 0.12))}
        enter={{how: 'cut'}}
      />
    </div>
  );
};

export const Leftovers: React.FC = () => {
  const f = useCurrentFrame();
  const {cut, grid, ask} = T.leftovers.events;
  const stampWidths = useWidths(STAMP_TEXTS.map((text) => ({text, font: serifFont(STAMP_PX), spacing: SERIF_TRACK * STAMP_PX})));

  if (f >= grid) {
    return (
      <Ground color={C.white}>
        {PHOTOS.map((name, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          return <Photo key={name} name={name} w={CELL_W} h={CELL_H} fx={0.5} fy={FY[i]} style={{left: INSET + col * (CELL_W + GAP), top: INSET + row * (CELL_H + GAP)}} />;
        })}
        {f >= ask ? (
          <>
            <div style={{position: 'absolute', left: 0, top: 390, width: W, height: 300, background: C.oat}} />
            <Line words={['Dinner?']} at={[ask]} style={ASK_STYLE} x={W / 2} y={620} enter={{how: 'rise'}} />
          </>
        ) : null}
      </Ground>
    );
  }

  const current = cut.reduce((a, at, i) => (f >= at ? i : a), 0);
  const next = current < cut.length - 1 ? cut[current + 1] : grid;
  const zoom = 1 + 0.04 * ramp(f, cut[current], next, ease.linear);
  return (
    <Ground color={C.white}>
      <Photo name={PHOTOS[current]} w={W} h={H} fx={0.5} fy={FY[current]} zoom={zoom} />
      {stampWidths ? <Stamp i={current} f={f} width={stampWidths[current]} /> : null}
    </Ground>
  );
};
