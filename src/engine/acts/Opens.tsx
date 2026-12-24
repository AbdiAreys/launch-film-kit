import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp01, ease, lerp, ramp} from '../motion';
import {along, morph, outline, type Edge} from '../shapes';
import {letterPoints, type StretchFont} from '../stretch';
import {type Box, clip, Over, type Point, Shot, W, H} from './shared';

// OPENS. A letter, or the last shape, grows until its outline is the outline of the thing itself; its holes close; and a front
// passes over it and makes it real.
// Takes over from: Pile with `take` (the same letter in the same box on the same ground), or any flat shape: give its points as `shape`.
// Hands over: `children` standing inside `to` on `after`; with `fill`, filling the frame.

/** The letter as closed lines: the outside first, then its holes. */
export const contours = (font: StretchFont, ch: string, box: Box, weight: number, of: number): Point[][] => {
  const pts = letterPoints(font, ch, box, weight, of);
  const out: Point[][] = [];
  let n = 0;
  let now: Point[] = [];
  const last = () => now[now.length - 1];
  for (const op of font.letters[ch].ops) {
    if (op === 'Z') {
      out.push(now);
      now = [];
    } else if (op === 'Q') {
      const [a, b, c] = [last(), pts[n++], pts[n++]];
      for (let i = 1; i <= 8; i++) {
        const t = i / 8;
        now.push([(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1]]);
      }
    } else if (op === 'C') {
      const [a, b, c, d] = [last(), pts[n++], pts[n++], pts[n++]];
      for (let i = 1; i <= 8; i++) {
        const t = i / 8;
        const k = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3];
        now.push([k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]]);
      }
    } else now.push(pts[n++]);
  }
  return out.sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)));
};
const area = (p: readonly Point[]) => p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0) / 2;

/** A closed line as `n` points that start at the middle of its top and go clockwise, so two of them can turn into each other without a twist. */
export const started = (pts: readonly Point[], n = 220): Point[] => {
  const way = area(pts) < 0 ? [...pts].reverse() : [...pts];
  const xs = way.map((p) => p[0]);
  const mid = (Math.min(...xs) + Math.max(...xs)) / 2;
  const top = Math.min(...way.map((p) => p[1]));
  const tall = Math.max(...way.map((p) => p[1])) - top;
  const fine = along([...way, way[0]], 600).slice(0, -1);
  let best = 0;
  fine.forEach((p, i) => {
    const d = (q: Point) => Math.abs(q[0] - mid) + 3 * Math.max(0, q[1] - top - tall * 0.02);
    if (d(p) < d(fine[best])) best = i;
  });
  const turned = [...fine.slice(best), ...fine.slice(0, best)];
  return along([...turned, turned[0]], n);
};

export const Opens: React.FC<{
  /** The letter as Pile left it, or any closed line of points. */
  letter?: {font: StretchFont; ch: string; box: Box; weight: number; caps?: boolean};
  shape?: readonly Point[];
  ink: string;
  ground: string;
  after?: string;
  /** The outline of the thing, in the frame. `rect(box, corner)` makes one for a screen. */
  to: readonly Point[];
  /** It starts to grow, the front passes, and, if it should, it fills the frame. */
  grow: number;
  real: number;
  fill?: number;
  frames?: number;
  edge?: Edge;
  bands?: readonly string[];
  /** The real thing, drawn where it stands in the frame. */
  children: React.ReactNode;
  /** Words, or anything else that stands on the ground. */
  over?: React.ReactNode;
}> = (p) => (
  <Shot when={[[p.grow - 1, p.grow + 24], [p.real - 1, p.real + 20], [(p.fill ?? 1e6) - 1, (p.fill ?? 1e6) + 18]]}>
    <Scene {...p} />
  </Shot>
);

const Scene: React.FC<React.ComponentProps<typeof Opens>> = ({letter, shape, ink, ground, after = ground, to, grow, real, fill = 1e6, frames = 14, edge, bands = [], children, over}) => {
  const f = useCurrentFrame();
  const lines = letter ? contours(letter.font, letter.ch, letter.box, letter.weight, letter.caps ? letter.font.cap : letter.font.tall) : [[...(shape ?? to)]];
  const [from, end] = [started(lines[0]), started(to)];
  // the change starts at the top of the shape and runs down both its sides
  const now = morph(from, end, (u) => {
    const late = (1 - Math.abs(2 * u - 1)) * 6;
    return ramp(f, grow + late, grow + late + frames, ease.inOut);
  });
  const shut = ramp(f, grow, grow + frames - 2, ease.inOut);
  const holes = lines.slice(1).map((h) => {
    const c = h.reduce((s, p) => [s[0] + p[0] / h.length, s[1] + p[1] / h.length], [0, 0]);
    return h.map(([x, y]): Point => [lerp(x, c[0], shut), lerp(y, c[1], shut)]);
  });
  const wide = ramp(f, fill, fill + 16, ease.inOut);
  // when it fills the frame its outline goes out past every edge, and what is in it stays where it is
  const c: Point = [end.reduce((s, p) => s + p[0], 0) / end.length, end.reduce((s, p) => s + p[1], 0) / end.length];
  const far = Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => Math.hypot(x - c[0], y - c[1]))) + 40;
  const near = Math.min(...end.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
  const edgeNow = wide > 0 ? now.map(([x, y]): Point => [c[0] + (x - c[0]) * lerp(1, far / near, wide), c[1] + (y - c[1]) * lerp(1, far / near, wide)]) : now;
  const done = clamp01(ramp(f, real, real + 17, ease.sway));
  return (
    <AbsoluteFill style={{background: ground, overflow: 'hidden'}}>
      {after !== ground && <Over p={done} {...edge}><AbsoluteFill style={{background: after}} /></Over>}
      {done < 1 && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <path d={outline(edgeNow) + (shut < 1 ? holes.map((h) => outline(h)).join('') : '')} fillRule="evenodd" fill={ink} />
        </svg>
      )}
      {done > 0 && (
        <AbsoluteFill style={{clipPath: wide < 1 ? clip(edgeNow) : undefined}}>
          <Over p={done} bands={bands} {...edge}>{children}</Over>
        </AbsoluteFill>
      )}
      {over}
    </AbsoluteFill>
  );
};
