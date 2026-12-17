import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Ground, fall} from '../kit';
import {C, H, W} from '../theme';
import {T} from '../timing';

// A colour field with one square landing each bar, on the frames timing.ts lists. The last one is the accent. This is
// where a photo, a product screen or a 3D shot would go: <Photo name="..." w={W} h={H} /> or <Shot3D name="..." i={f} />.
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
        const p = fall(f, at, 700);
        if (!p.shown) return null;
        const [c, r] = [i % cols, Math.floor(i / cols)];
        return (
          <div
            key={i}
            style={{position: 'absolute', left: left + c * (SIZE + GAP), top: top + r * (SIZE + GAP) + p.y + p.knock * 5, width: SIZE, height: SIZE, borderRadius: 4, background: i === steps.length - 1 ? C.accent : C.paper}}
          />
        );
      })}
    </Ground>
  );
};
