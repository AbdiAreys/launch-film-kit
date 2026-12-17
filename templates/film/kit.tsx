import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {useWidths} from '../../src/engine/measure';
import {clamp01, knock} from '../../src/engine/motion';
import {C, H, SAY, SAY_TRACK, W, sayFont} from './theme';

// The smallest useful pieces. Every shot starts from a Ground and, when it speaks, a Say.

export const Ground: React.FC<{color?: string; children?: React.ReactNode}> = ({color = C.paper, children}) => (
  <AbsoluteFill style={{background: color, overflow: 'hidden'}}>{children}</AbsoluteFill>
);

/** How a thing lands: how far above its resting place it is at frame f (it falls, slow then fast) and the little knock it
 * takes when it arrives at frame `at`. Nothing fades in: things arrive. */
export const fall = (f: number, at: number, height = 800, frames = 9) => {
  const t = clamp01((f - (at - frames)) / frames);
  return {shown: f > at - frames, y: f < at ? -height * (1 - t * t) : 0, knock: knock(f, at, 2.2, 6)};
};

/** One line of spoken type, centred on (W / 2, baseline y). Word i lands on frame land[i]; the words already standing
 * take a small knock from each landing, so the line has weight. */
export const Say: React.FC<{words: string[]; land: readonly number[]; size: number; y: number; color?: string}> = ({words, land, size, y, color = C.ink}) => {
  const f = useCurrentFrame();
  const track = SAY_TRACK * size;
  // text widths are measured with the real font once it is loaded (see src/engine/measure.ts)
  const m = useWidths([...words, ' '].map((text) => ({text, font: sayFont(size), spacing: track})));
  if (!m) return null;
  const gap = m[words.length];
  let left = (W - (words.reduce((a, _, i) => a + m[i], 0) + gap * (words.length - 1))) / 2;
  return (
    <>
      {words.map((word, i) => {
        const x = left;
        left += m[i] + gap;
        const p = fall(f, land[i], y + size);
        if (!p.shown) return null;
        const bump = land.reduce((a, at, j) => (j > i ? a + knock(f, at, 2.4, 6) : a), 0);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y - size + p.y + bump * 6, height: size, lineHeight: `${size}px`, fontFamily: SAY, fontWeight: 700, fontSize: size, letterSpacing: `${SAY_TRACK}em`, color, whiteSpace: 'pre'}}>
            {word}
          </div>
        );
      })}
    </>
  );
};

export {H, W};
