import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {clamp01, ease, lerp, ramp} from '../motion';
import {Shutter} from '../Shutter';
import {behind, zoomed, type Edge} from '../shapes';
import type {Box, Point} from '../stretch';

// What the acts share. No colours and no type in here, and no frame numbers but the lengths of moves.

export type {Box, Point};
export const W = 1920;
export const H = 1080;
export const FRAME: Box = {x: 0, y: 0, w: W, h: H};

/** A shot shown small inside another one is not blurred again: sixteen moments of sixteen moments is a render nobody waits for. */
const Inside = React.createContext(false);
export const Flat: React.FC<{children: React.ReactNode}> = ({children}) => <Inside.Provider value={true}>{children}</Inside.Provider>;

/** The open shutter every act is shot with. `when` is the stretches that move fast. Without it, the whole act. */
export const Shot: React.FC<{when?: readonly (readonly [number, number])[]; samples?: number; children: React.ReactNode}> = ({when = [[-1e6, 1e6]], samples = 16, children}) => {
  const inside = React.useContext(Inside);
  if (inside) return <>{children}</>;
  return (
    <Shutter when={when} samples={samples}>
      <Flat>{children}</Flat>
    </Shutter>
  );
};

/** Holds a shot at one moment, small or large, inside another act. */
export const Held: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => (
  <Flat>
    <Freeze frame={Math.max(0, at)}>{children}</Freeze>
  </Flat>
);

/** A box on its way to another. Its size goes at a steady rate to the eye, and its middle goes with its size, so that it reads as one move. */
export const between = (a: Box, b: Box, t: number): Box => {
  if (t <= 0 || t >= 1) return t <= 0 ? a : b;
  const [w, h] = [zoomed(Math.max(1, a.w), Math.max(1, b.w), t), zoomed(Math.max(1, a.h), Math.max(1, b.h), t)];
  const u = Math.abs(b.w - a.w) > 1 ? (w - a.w) / (b.w - a.w) : t;
  const [cx, cy] = [lerp(a.x + a.w / 2, b.x + b.w / 2, u), lerp(a.y + a.h / 2, b.y + b.h / 2, u)];
  return {x: cx - w / 2, y: cy - h / 2, w, h};
};
export const grown = (b: Box, by: number): Box => ({x: b.x - by, y: b.y - by, w: b.w + 2 * by, h: b.h + 2 * by});
export const middle = (b: Box): Point => [b.x + b.w / 2, b.y + b.h / 2];
export const boxAt = (cx: number, cy: number, w: number, h = w): Box => ({x: cx - w / 2, y: cy - h / 2, w, h});

/** Two hex colours, `t` of the way. */
export const mix = (a: string, b: string, t: number) => {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const n = (h: string) => (h.length === 4 ? [1, 2, 3].map((i) => parseInt(h[i] + h[i], 16)) : [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const [p, q] = [n(a), n(b)];
  return `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], t))).join(',')})`;
};

/** The outline of a box as points, from the middle of its top and clockwise. `round` is the corner, in px. Give a circle a corner of half its size. */
export const rect = (b: Box, round = 0): Point[] => {
  const r = Math.min(Math.max(0, round), b.w / 2, b.h / 2);
  const corner = (cx: number, cy: number, from: number): Point[] => (r < 0.5 ? [[cx, cy]] : Array.from({length: 13}, (_, i): Point => [cx + r * Math.cos(from + (i / 12) * (Math.PI / 2)), cy + r * Math.sin(from + (i / 12) * (Math.PI / 2))]));
  const [l, t, rr, bb] = [b.x + r, b.y + r, b.x + b.w - r, b.y + b.h - r];
  const top: Point = [b.x + b.w / 2, b.y];
  return [top, ...corner(rr, t, -Math.PI / 2), ...corner(rr, bb, 0), ...corner(l, bb, Math.PI / 2), ...corner(l, t, Math.PI), top];
};

/** Points given in a box of 1 by 1, put into a box. */
export const into = (unit: readonly Point[], b: Box): Point[] => unit.map(([x, y]) => [b.x + x * b.w, b.y + y * b.h]);

/** A line of points as a CSS clip-path. */
export const clip = (pts: readonly Point[]) => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;

export const put = (b: Box): React.CSSProperties => ({position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h});

/** Something drawn for a box of `of` px wide, shown in any other box of the same shape. */
export const Fit: React.FC<{box: Box; of: number; children: React.ReactNode; style?: React.CSSProperties}> = ({box, of, children, style}) => (
  <div style={{position: 'absolute', left: box.x, top: box.y, width: of, height: (of * box.h) / box.w, transformOrigin: '0 0', transform: `scale(${box.w / of})`, ...style}}>{children}</div>
);

/** A ground that takes over behind an edge, with bands running ahead of it. */
export const Over: React.FC<Edge & {p: number; bands?: readonly string[]; gap?: number; children: React.ReactNode}> = ({p, bands = [], gap = 130, children, ...edge}) =>
  p <= 0 ? null : (
    <>
      {p < 1 && bands.map((c, i) => <AbsoluteFill key={i} style={{background: c, clipPath: behind(p, W, H, {...edge, ahead: gap * (bands.length - i), runUp: gap * bands.length})}} />)}
      <AbsoluteFill style={{clipPath: p < 1 ? behind(p, W, H, {...edge, runUp: gap * bands.length}) : undefined}}>{children}</AbsoluteFill>
    </>
  );

/** How many frames the thing it is asked in has stood in its place; a large number where no act has just put it there. With it a thing
 * can do what it does once it is there: draw its line, turn, fill up. */
const Stood = React.createContext(1e6);
export const useStood = () => React.useContext(Stood);
export const Standing: React.FC<{since: number; children: React.ReactNode}> = ({since, children}) => <Stood.Provider value={useCurrentFrame() - since}>{children}</Stood.Provider>;

/** What a hit does to a thing: it goes `size` px one way and is back, with one small swing over. */
export const kick = (f: number, at: number, size = 1) => (f < at ? 0 : size * Math.exp(-(f - at) / 3.2) * Math.sin(((f - at) / 5) * Math.PI));

/** A line of points moved along by `k` (0 to 1): the point there. */
export const pointAt = (pts: readonly Point[], k: number): Point => {
  const v = clamp01(k) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(v));
  return [lerp(pts[i][0], pts[i + 1][0], v - i), lerp(pts[i][1], pts[i + 1][1], v - i)];
};
/** The first `k` of a line. */
export const upTo = (pts: readonly Point[], k: number): Point[] => {
  const v = clamp01(k) * (pts.length - 1);
  return [...pts.slice(0, Math.floor(v) + 1), pointAt(pts, k)];
};
export const line = (pts: readonly Point[]) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;

/** Children come up from behind their own lower edge and stand; `out` takes them away the same way, faster. */
export const Rise: React.FC<{at: number; out?: number; frames?: number; box: Box; children: React.ReactNode}> = ({at, out = 1e6, frames = 13, box, children}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + frames, ease.arrive);
  const q = ramp(f, out, out + 8, ease.leave);
  if (p <= 0 || q >= 1) return null;
  return (
    <div style={{...put(box), overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - p - q) * 104}%)`}}>{children}</div>
    </div>
  );
};
