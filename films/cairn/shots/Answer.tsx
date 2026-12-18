import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Grain} from '../../../src/engine/Grain';
import {ease, knock, lerp, ramp} from '../../../src/engine/motion';
import {C, H, Shot3D, W, side} from '../theme';
import {T} from '../timing';
import {CARD_H, CARD_W, DecisionCard} from '../ui/DecisionCard';

// The receipt: a real card on a real desk, then a match cut to the same card as the live screen, in the same place.

export const Receipt: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#CFCABF'}}>
      <Shot3D name="receipt" i={f} />
    </AbsoluteFill>
  );
};

const E = T.answer.events;
type Corners = {frames: {corners: [number, number][]}[]};

/** Where Blender left the card: its height and centre on the last frame of the receipt shot. */
const landed = () => {
  const c = side<Corners>('receipt')?.frames.at(-1)?.corners;
  if (!c) return {s: (H * 0.88) / CARD_H, x: W / 2, y: H / 2};
  const [tl, tr, br, bl] = c;
  const h = (Math.hypot(bl[0] - tl[0], bl[1] - tl[1]) + Math.hypot(br[0] - tr[0], br[1] - tr[1])) / 2;
  return {s: h / CARD_H, x: (tl[0] + tr[0] + br[0] + bl[0]) / 4, y: (tl[1] + tr[1] + br[1] + bl[1]) / 4};
};

export const Answer: React.FC = () => {
  const f = useCurrentFrame();
  const from = landed();
  // the cut lands on the same card in the same place, still; the push starts from rest so the join cannot be seen
  const punch = ramp(f, 0, 22, ease.travel);
  const scroll = ramp(f, E.scroll, E.scroll + 15, ease.inOut);
  const back = ramp(f, 116, 136, ease.inOut);
  // the camera in card pixels: which point of the card is in the middle of the frame, and how big it is
  const tickStep = E.tick.reduce((a, at) => a + ramp(f, at - 3, at + 9, ease.out), 0);
  let s = lerp(from.s, 1.34, punch);
  let cy = lerp(CARD_H / 2, 700, punch) + tickStep * 92;
  s = lerp(s, 1.46, scroll);
  cy = lerp(cy, 1262, scroll);
  s = lerp(s, 0.62, back) * (1 + 0.0004 * f);
  cy = lerp(cy, CARD_H / 2, back);
  const jolt = E.tick.reduce((a, at) => a + knock(f, at + 2, 2, 5) * 3, 0);
  return (
    <AbsoluteFill style={{background: C.lichen, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: lerp(from.x, W / 2, punch) - (CARD_W / 2) * s,
          top: lerp(from.y, H / 2, punch) - cy * s + jolt,
          width: CARD_W,
          height: CARD_H,
          transform: `scale(${s})`,
          transformOrigin: '0 0',
          borderRadius: 8,
          boxShadow: '0 30px 90px rgba(28,32,35,0.22), 0 4px 14px rgba(28,32,35,0.12)',
        }}
      >
        <div style={{position: 'absolute', inset: 0, borderRadius: 8, overflow: 'hidden'}}>
          <DecisionCard tick={(i) => ramp(f, E.tick[i], E.tick[i] + 5, ease.out)} revisit={ramp(f, E.revisit - 1, E.revisit + 9, ease.out)} />
        </div>
      </div>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
