import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, ramp} from '../../../src/engine/motion';
import {C, MONO, Shot3D, side} from '../theme';
import {T} from '../timing';

// Nine pages, three of them held down. When the wind has taken the rest, each page that stayed says where to look: the
// same three places the receipt quotes two shots later. The labels ride on the cards: Blender writes down where every
// corner is on every frame (table.json), so nothing here is placed by eye.

type Frame = {cards: Record<string, [number, number][]>};
const LABELS: [card: string, text: string][] = [
  ['2', '14:32'],
  ['5', 'row 4'],
  ['8', 'page 1'],
];
const SIZE = 56;

export const Table: React.FC = () => {
  const f = useCurrentFrame();
  const frames = side<{frames: Frame[]}>('table')?.frames;
  const cards = frames?.[Math.min(Math.floor(f), frames.length - 1)].cards;
  return (
    <AbsoluteFill style={{background: C.slate}}>
      <Shot3D name="table" i={f} dark />
      {cards
        ? LABELS.map(([card, text], i) => {
            const p = ramp(f, T.table.events.label[i], T.table.events.label[i] + 9, ease.out);
            if (p <= 0) return null;
            const [, , br, bl] = cards[card];
            const turn = Math.atan2(br[1] - bl[1], br[0] - bl[0]);
            return (
              // a window just under the card's bottom edge: the label slides out from beneath the page
              <div key={card} style={{position: 'absolute', left: bl[0], top: bl[1], width: 460, height: SIZE * 1.7, overflow: 'hidden', transformOrigin: '0 0', transform: `rotate(${turn}rad)`}}>
                <div style={{position: 'absolute', left: 4, top: SIZE * 0.42, transform: `translateY(${(p - 1) * SIZE * 1.7}px)`, fontFamily: MONO, fontSize: SIZE, lineHeight: 1, letterSpacing: '-0.03em', wordSpacing: '-0.3em', color: C.chalk, whiteSpace: 'pre'}}>{text}</div>
              </div>
            );
          })
        : null}
    </AbsoluteFill>
  );
};
