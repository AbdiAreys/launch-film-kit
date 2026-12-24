import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp01, ease, lerp, ramp, track} from '../motion';
import {zoomed} from '../shapes';
import {type Box, FRAME, H, type Point, pointAt, put, Shot, W} from './shared';

// DIVE. The camera goes into a real screen, follows one line on it, lands where something happens, and pulls back while the rest
// of the screen arrives round it, piece by piece.
// Takes over from: any act that ends with this `World` filling the frame at `wide` (give it to Press as `under`, to Opens as a child).
// Hands over: the whole screen, standing: the world in its window `home`, `Rest` round it. `onScreen(point, view, home)` says where a
// point of the world is then, which is what Taut needs to pick up the line.

/** A camera: how large the world is drawn, and the point of it that is in the middle of the window. */
export type View = {s: number; x: number; y: number};
export const onScreen = ([x, y]: Point, v: View, win: Box = FRAME): Point => [win.x + win.w / 2 + (x - v.x) * v.s, win.y + win.h / 2 + (y - v.y) * v.s];
export const viewed = (a: View, b: View, t: number): View => {
  const s = zoomed(a.s, b.s, t);
  // the point goes with the size, so that the camera travels in one line
  const u = Math.abs(1 / b.s - 1 / a.s) > 1e-4 ? (1 / s - 1 / a.s) / (1 / b.s - 1 / a.s) : t;
  return {s, x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u)};
};

/** A world as a camera sees it, in a window or filling the frame. For the act before, which ends on what Dive starts from. */
export const Seen: React.FC<{view: View; win?: Box; children: React.ReactNode}> = ({view: v, win = FRAME, children}) => (
  <div style={{...put(win), overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${win.w / 2 - v.x * v.s}px, ${win.h / 2 - v.y * v.s}px) scale(${v.s})`}}>{children}</div>
  </div>
);

export type WorldProps = {/** how far along the path it is, 0 to 1 */ k: number; /** how large the world is drawn now */ s: number; /** 0 close, 1 when the whole screen is there */ whole: number};

export const Dive: React.FC<{
  /** Drawn in its own units, from 0,0. It is scaled as a drawing, so it is sharp at any size. */
  World: React.FC<WorldProps>;
  /** The line it follows, evenly spaced points in the world's units. */
  path: readonly Point[];
  /** [frame, how far along]: it passes through these without stopping. The first is where it sets off. */
  going: readonly (readonly [number, number])[];
  wide: View;
  /** How close the camera is while it follows, and how much of the path it looks ahead. */
  close: number;
  ahead?: number;
  into: number;
  back: number;
  /** Where the world stands on the finished screen, and how it is seen there. */
  home: Box;
  view: View;
  /** The rest of the screen. `row(i)` is 0 up to 1, each a few frames after the one before: use it as how far a piece has come. */
  Rest: React.FC<{row: (i: number) => number}>;
  /** What rides on the end of the line, in the frame's units: a name, a number. */
  Head?: React.FC<{at: Point; k: number; whole: number}>;
  ground: string;
  /** [from, to]: when something in the world moves fast after that, so that it is shot with the shutter open. */
  fast?: readonly (readonly [number, number])[];
  children?: React.ReactNode;
}> = (p) => (
  <Shot when={[[p.into - 1, p.back + 30], ...(p.fast ?? [])]}>
    <Scene {...p} />
  </Shot>
);

const Scene: React.FC<React.ComponentProps<typeof Dive>> = ({World, path, going, wide, close, ahead = 0.03, into, back, home, view, Rest, Head, ground, children}) => {
  const f = useCurrentFrame();
  const k = clamp01(track(f, going)[0]);
  // the camera is steadier than the line: it looks at the middle of a stretch of it, so a corner does not throw it
  const eye = Array.from({length: 13}, (_, i) => pointAt(path, k + ahead * (i / 6 - 0.7))).reduce<Point>((s, p) => [s[0] + p[0] / 13, s[1] + p[1] / 13], [0, 0]);
  const near = {s: close, x: eye[0], y: eye[1]};
  const first = viewed(wide, near, ramp(f, into, into + 18, ease.inOut));
  const out = ramp(f, back, back + 18, ease.inOut);
  const v = viewed(first, view, out);
  const win = {x: lerp(0, home.x, out), y: lerp(0, home.y, out), w: lerp(W, home.w, out), h: lerp(H, home.h, out)};
  const at = onScreen(pointAt(path, k), v, win);
  const row = (i: number) => ramp(f, back + 7 + i * 3, back + 20 + i * 3, ease.arrive);
  return (
    <AbsoluteFill style={{background: ground, overflow: 'hidden'}}>
      <Seen view={v} win={win}>
        <World k={k} s={v.s} whole={out} />
      </Seen>
      {out > 0 && <Rest row={row} />}
      {Head && <Head at={at} k={k} whole={out} />}
      {children}
    </AbsoluteFill>
  );
};
