import React from 'react';
import outlines from './outlines.json';
import {type Cone, type Outlines, ink as inkOf, shout as shoutOf} from '../../src/engine/letters';
import type {P2} from './Bird';
import {ease, lerp, ramp} from '../../src/engine/motion';

// Letters as outlines, so that a voice can bend them. One typeface says everything, in every language; a quiet one is in the product's button.
type Face = 'big' | 'small';
const SET = outlines as unknown as Record<Face, Outlines>;
const box = new Map<string, readonly [number, number, number, number]>();
/** left, right, bottom and top of the ink, in ems */
export const ink = (face: Face, ch: string) => {
  const k = face + ch;
  if (!box.has(k)) box.set(k, inkOf(SET[face], ch).map((v) => v / 1000) as unknown as readonly [number, number, number, number]);
  return box.get(k)!;
};
/** A letter drawn through a map from ems to the frame. */
export const drawn = (face: Face, ch: string, map: (x: number, y: number) => P2) =>
  SET[face][ch].c.map((p) => { let s = ''; for (let i = 0; i < p.length; i += 2) { const [x, y] = map(p[i] / 1000, p[i + 1] / 1000); s += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; } return s + 'Z'; }).join('');
/** The cry, out of the beak. */
export const shout = (text: string, cone: Cone, here: (i: number) => number, roll?: (d: number) => number) => shoutOf(SET.big, text, cone, here, roll);

export const widthOf = (face: Face, text: string, track = 0) => [...text].reduce((s, ch) => s + (ch === ' ' ? 0.3 : SET[face][ch].w / 1000 + track), 0);
/** A plain line of type. `part` squashes each letter between two heights of its line, 0 the foot and 1 the top: that is how one line pushes another out. */
export const line = (face: Face, text: string, x: number, y: number, size: number, {track = 0, part = () => [0, 1] as const, lo = -0.12, hi = 0.88}: {track?: number; part?: (u: number, i: number) => readonly [number, number]; lo?: number; hi?: number} = {}) => {
  let at = x;
  const whole = widthOf(face, text, track) || 1;
  return [...text].map((ch, i) => {
    if (ch === ' ') { at += 0.3 * size; return ''; }
    const x0 = at; at += (SET[face][ch].w / 1000 + track) * size;
    const [a, b] = part((x0 - x) / size / whole, i);
    if (b - a < 0.01) return '';
    return drawn(face, ch, (gx, gy) => { const v = (gy - lo) / (hi - lo); return [x0 + gx * size, y - (lo + (hi - lo) * lerp(a, b, v)) * size]; });
  }).join('');
};
/** One line pushes the other out from below, letter by letter. */
export const Swap: React.FC<{face: Face; says: readonly (readonly [number, string])[]; f: number; x: number; y: number; size: number; fill: string; take?: number; spread?: number; centre?: boolean; track?: number}> = ({face, says, f, x, y, size, fill, take = 7, spread = 5, centre, track = 0}) => (
  <>
    {says.map(([at, text], n) => {
      const next = says[n + 1]?.[0] ?? 1e6;
      if (f < at - 1 || f > next + take + spread + 1) return null;
      const left = centre ? x - (widthOf(face, text, track) * size) / 2 : x;
      const d = line(face, text, left, y, size, {track, part: (u) => {
        const inn = at < 0 ? 1 : ramp(f, at + u * spread, at + u * spread + take, ease.inOut);
        const out = ramp(f, next + u * spread, next + u * spread + take, ease.inOut);
        return [out, Math.max(out, inn)];
      }});
      return <path key={n} d={d} fill={fill} />;
    })}
  </>
);
