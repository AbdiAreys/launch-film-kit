import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, lerp, ramp} from '../../../src/engine/motion';
import {Ground} from '../kit';
import {C, H, W} from '../theme';
import {T} from '../timing';

// A colour field with one square arriving each bar, on the frames timing.ts lists: it slides a short way into place
// with `arrive` (18 frames, most of the trip in the first 4) and stops dead. The last one is the accent. This is where a
// photo, a product screen or a 3D shot would go: <Photo name="..." w={W} h={H} /> or <Shot3D name="..." i={f} />.
const SIZE = 104;
const GAP = 28;

export const Field: React.FC = () => {
  const f = useCurrentFrame();
  const steps = T.field.events.step;
  const cols = Math.min(steps.length, 9);
  const rows = Math.ceil(steps.length / cols);
  const left = (W - (cols * SIZE + (cols - 1) * GAP)) / 2;
  const top = (H - (rows * SIZE + (rows - 1) * GAP)) / 2;
  return (
    <Ground color={C.ink}>
      {steps.map((at, i) => {
        if (f < at) return null;
        const p = ramp(f, at, at + 18, ease.arrive);
        const [c, r] = [i % cols, Math.floor(i / cols)];
        return (
          <div
            key={i}
            style={{position: 'absolute', left: left + c * (SIZE + GAP) + lerp(-SIZE * 0.6, 0, p), top: top + r * (SIZE + GAP), width: SIZE, height: SIZE, borderRadius: 4, background: i === steps.length - 1 ? C.accent : C.paper}}
          />
        );
      })}
    </Ground>
  );
};
