import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, lerp, ramp} from '../../../src/engine/motion';
import {Line} from '../../../src/engine/type';
import {Contours, Ground, Word, say} from '../kit';
import {H, Shot3D, W} from '../theme';
import {T} from '../timing';

// The drop. Three real stones land on the beat, the name rises beside them, then the mark steps aside for the line.

const E = T.stack.events;
const LAST = 71; // the stones are still from here on, so the last render is held and moved
// the render starts 3 frames in, so the first stone is already falling on the cut instead of the shot opening on bare paper
const IN = 3;

export const Stack: React.FC = () => {
  const f = useCurrentFrame();
  const aside = ramp(f, E.word - 8, E.word + 7, ease.inOut);
  const glide = ramp(f, E.glide, E.glide + 18, ease.inOut);
  const x = lerp(lerp(W / 2, 570, aside), 436, glide);
  const s = lerp(lerp(1, 0.84, aside), 0.93, glide) * lerp(1, 1.035, ramp(f, E.glide + 18, 144, ease.linear));
  const up = ramp(f, E.word, E.word + 13, ease.out);
  const down = ramp(f, E.glide - 2, E.glide + 7, ease.in);
  return (
    <Ground>
      <Contours hills={[{x: 440, y: 600, r: 210, ax: 1.15}, {x: 1700, y: 160, r: 160, h: 0.3}]} at={E.glide + 8} step={2} draw={30} levels={16} seed={5} opacity={0.2} />
      {/* the name rises out of the ground line, behind the stones, and goes back into it */}
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 772, overflow: 'hidden'}}>
        {up > 0 && down < 1 ? (
          <Word size={330} x={950} y={764 + (1 - up) * 400 + down * 400}>
            cairn
          </Word>
        ) : null}
      </div>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 55%', transform: `translateX(${x - W / 2}px) scale(${s})`}}>
        <Shot3D name="stack" i={Math.min(f + IN, LAST)} />
      </div>
      {/* each line comes up from behind its own baseline, the second 4 frames behind the first, a word every 3 */}
      <Line words={['Decisions']} at={[E.line]} style={say(150)} x={860} y={H / 2 - 18} align="left" enter={{how: 'mask'}} />
      <Line words={['that', 'stay', 'put.']} at={E.line + 4} stagger={3} style={say(150)} x={860} y={H / 2 + 132} align="left" enter={{how: 'mask'}} />
    </Ground>
  );
};
