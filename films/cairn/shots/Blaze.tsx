import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, ramp} from '../../../src/engine/motion';
import {Paint} from '../../../src/engine/Paint';
import {Beat} from '../../../src/engine/type';
import {Contours, Ground, say} from '../kit';
import {C, W} from '../theme';
import {T} from '../timing';

// The film's one wipe, and its one silence: a dark map, a breath, then trail paint in three passes of a roller.

const E = T.blaze.events;
const BAND = 440;

export const Blaze: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Ground color={C.slate} grain={0.08}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + f * 0.0014})`}}>
        <Contours hills={[{x: 1010, y: 560, r: 260, ax: 1.35, ay: 0.9}, {x: 240, y: 190, r: 130, h: 0.4}, {x: 1720, y: 930, r: 130, h: 0.35}]} levels={22} seed={21} color={C.chalk} opacity={0.15} />
        {/* where the trail has got to: one mark of paint, waiting */}
        <div style={{position: 'absolute', left: 1010 - 9, top: 560 - 26, width: 18, height: 52, background: C.blaze}} />
      </div>
      {E.stroke.map((at, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: -260,
            top: -60 + i * 380,
            width: W + 520,
            height: BAND,
            // the roller goes there and back, so the middle pass comes from the right
            transform: `${i === 1 ? 'scaleX(-1) ' : ''}rotate(${[-0.7, 0.5, -0.4][i]}deg)`,
          }}
        >
          <Paint w={W + 520} h={BAND} p={ramp(f, at - 1, at + 9, ease.inOut)} color={C.blaze} seed={31 + i * 7} ragged={0.34} bristles={64} />
        </div>
      ))}
      {/* the word is cut in on the beat after the paint: no move, it is simply there */}
      <Beat words={['Found.']} at={[E.word]} style={say(430, {weight: 600})} x={W / 2} y={682} />
    </Ground>
  );
};
