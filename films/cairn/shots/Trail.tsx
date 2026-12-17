import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {useWidths} from '../../../src/engine/measure';
import {clamp01, knock} from '../../../src/engine/motion';
import {Say, Word} from '../kit';
import {C, SAY_TRACK, Shot3D, UI, W, sayFont, side} from '../theme';
import {T} from '../timing';
import {TRAIL} from '../ui/story';

// The fog from bar 5 again, but now somebody has been here before. One move along a marked trail, a decision on every
// cairn, and the last one stands exactly where the flat mark stands in the next shot. Blender writes down where each
// label belongs on every frame (trail.json).

type Cairn = {id: number; x: number; y: number; scale: number; visible: boolean};

export const Trail: React.FC = () => {
  const f = useCurrentFrame();
  const frames = side<{frames: {cairns: Cairn[]}[]}>('trail')?.frames;
  const {line} = T.trail.events;
  const at = Math.min(Math.floor(f), (frames?.length ?? 1) - 1);
  // the widths at full size (104 px), so a label near the right edge can be pulled back inside the frame
  const widths = useWidths(TRAIL.map((t) => ({text: t.text, font: sayFont(104), spacing: SAY_TRACK * 104})));
  return (
    <AbsoluteFill style={{background: '#B9C1BE', overflow: 'hidden'}}>
      <Shot3D name="trail" i={f} />
      {(frames?.[at].cairns ?? [])
        // far labels are too small to read and pile up on each other in the fog: a label shows once its cairn is near
        .filter((c) => c.visible && c.scale > 0.45 && TRAIL[c.id])
        .sort((a, b) => a.scale - b.scale)
        .map((c) => {
          // between two frames (the 60 fps master) a label goes half way, like everything else
          const next = frames?.[Math.min(at + 1, frames.length - 1)].cairns.find((n) => n.id === c.id);
          const u = next?.visible ? f - at : 0;
          const mix = (a: number, b?: number) => a + ((b ?? a) - a) * u;
          const [y, s] = [mix(c.y, next?.y), mix(c.scale, next?.scale)];
          const size = 104 * s;
          const x = Math.min(mix(c.x, next?.x), W - 64 - (widths?.[c.id] ?? 0) * s);
          return (
            // it comes out of the fog with its cairn: the same distance, the same fog
            <div key={c.id} style={{position: 'absolute', left: 0, top: 0, opacity: clamp01((s - 0.45) / 0.2)}}>
              <Word size={size} x={x} y={y}>
                {TRAIL[c.id].text}
              </Word>
              <div style={{position: 'absolute', left: x + size * 0.04, top: y + size * 0.24, fontFamily: UI, fontWeight: 500, fontSize: size * 0.4, color: C.stone, whiteSpace: 'nowrap'}}>{TRAIL[c.id].when}</div>
            </div>
          );
        })}
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${knock(f, line[2], 2.4, 6) * 3}px)`}}>
        <Say words={['Nobody', 'gets', 'lost', 'twice.']} land={line} size={150} y={960} color={C.chalk} />
      </div>
    </AbsoluteFill>
  );
};
