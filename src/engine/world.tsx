import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {LIGHT, cast, opened, pass, round} from './depth';
import {clamp01} from './motion';
import {outline} from './shapes';
import type {Point} from './stretch';

// A world is a whole picture, three layers deep or more, round the one shape that stays where it is. These give it its depth and open the next one. They have no look of their own.
// Draw the shape itself last and outside of them: it does not come, it does not leave, it is what everything passes.

/** Everything that stands at one depth, as one sheet the size of the frame. `z` 0 is the ground, 1 is as near as the shape, 2 and more is in front of it. `come` and `leave` go from 0 to 1 with `go` or `flow`,
 *  and each only once. `lift` is how far it is above what lies under it: its shadow has the outline of what you draw. A layer that runs to the edges of the frame is drawn larger than the frame, or it is z 0. */
export const Layer: React.FC<{z: number; come?: number; leave?: number; x?: number; y?: number; reach?: number; lift?: number; dark?: number; soft?: number; children: React.ReactNode}> = ({z, come = 1, leave = 0, x, y, reach, lift = 0, dark, soft = 0, children}) => {
  const {width, height} = useVideoConfig();
  const size = pass(z, come, leave, reach);
  const filter = [soft ? `blur(${soft}px)` : '', cast(lift, dark) ?? ''].join(' ').trim();
  return <AbsoluteFill style={{transformOrigin: `${x ?? width / 2}px ${y ?? height / 2}px`, transform: size === 1 ? undefined : `scale(${size})`, filter: filter || undefined}}>{children}</AbsoluteFill>;
};

/** Everything drawn before it goes out of focus: a picture behind the product's screen would be read as well, and then neither is. Put it between the two. `p` goes to 1 before the screen comes, and back to 0 when it has gone. */
export const OutOfFocus: React.FC<{p: number; soft?: number}> = ({p, soft = 26}) => (p <= 0 ? null : <AbsoluteFill style={{backdropFilter: `blur(${soft * clamp01(p)}px)`}} />);

/** The next world, seen through the shape. At `p` 0 the opening IS the shape, at 1 it is the whole frame, and the other way round when `p` goes back to 0: then the world closes into the shape.
 *  `shape` is the radius of a circle, or points round (0, 0). `edge` is how thick the old world is: its cut edge throws a shadow on the new one. `turn` turns the opening while it grows. */
export const Through: React.FC<{p: number; shape: number | readonly Point[]; x?: number; y?: number; turn?: number; edge?: number; children: React.ReactNode}> = ({p, shape, x, y, turn = 0, edge = 26, children}) => {
  const {width: w, height: h} = useVideoConfig();
  if (p <= 0) return null;
  if (p >= 0.999) return <AbsoluteFill>{children}</AbsoluteFill>;
  const line = outline(opened(typeof shape === 'number' ? round(shape) : shape, p, {x: x ?? w / 2, y: y ?? h / 2, w, h, turn}));
  return (
    <AbsoluteFill style={{clipPath: `path("${line}")`}}>
      {children}
      {edge > 0 && (
        <svg width={w} height={h} style={{position: 'absolute', overflow: 'visible', filter: `blur(${0.5 * edge}px)`, opacity: 0.5 * clamp01(12 * p)}}>
          <path fillRule="evenodd" d={`M${-4 * w} ${-4 * h}H${5 * w}V${5 * h}H${-4 * w}Z${line}`} transform={`translate(${LIGHT[0] * edge} ${LIGHT[1] * edge})`} />
        </svg>
      )}
    </AbsoluteFill>
  );
};
