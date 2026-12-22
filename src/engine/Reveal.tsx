import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame, useVideoConfig} from 'remotion';
import {behind, type Edge} from './shapes';

/** A picture that comes in behind a moving edge, with bands of flat colour running ahead of it: a drawing becomes the photograph,
 * a letter becomes the place. `p` goes 0 to 1. Put it over the old picture and line the two up first, so that what the edge
 * passes over is the same thing made real. */
export const Reveal: React.FC<Edge & {p: number; bands?: readonly string[]; gap?: number; children: React.ReactNode}> = ({p, bands = [], gap = 150, children, ...edge}) => {
  const f = useCurrentFrame();
  const {width: w, height: h} = useVideoConfig();
  if (p <= 0) return null;
  return (
    <>
      {p < 1 && bands.map((color, i) => <AbsoluteFill key={i} style={{background: color, clipPath: behind(p, w, h, {...edge, f, ahead: gap * (bands.length - i), runUp: gap * bands.length})}} />)}
      <AbsoluteFill style={{clipPath: p < 1 ? behind(p, w, h, {...edge, f, runUp: gap * bands.length}) : undefined}}>{children}</AbsoluteFill>
    </>
  );
};

/** A whole shot, small, playing from the frame `at`. A film can show its own shots again, as cards, on a wall, on a screen: they are the
 * real thing at any size, and they move. */
export const Live: React.FC<{Shot: React.FC; at: number; w: number; h?: number; style?: React.CSSProperties}> = ({Shot, at, w, h, style}) => {
  const {width, height} = useVideoConfig();
  const tall = h ?? (w * height) / width;
  return (
    <div style={{position: 'relative', width: w, height: tall, overflow: 'hidden', ...style}}>
      <div style={{position: 'absolute', left: 0, top: 0, width, height, transformOrigin: '0 0', transform: `scale(${w / width}, ${tall / height})`}}>
        <Freeze frame={at}>
          <Shot />
        </Freeze>
      </div>
    </div>
  );
};
