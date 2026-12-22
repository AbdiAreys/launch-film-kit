import React from 'react';
import {AbsoluteFill} from 'remotion';
import {pluck, swell} from '../../src/engine/motion';
import {type StretchFont, letterPath, share} from '../../src/engine/stretch';
import type {TypeStyle} from '../../src/engine/type';
import letters from './letters.json';
import {C, H, SAY, SAY_TRACK, W} from './theme';

// The smallest useful pieces. Every shot starts from a Ground. Type to read comes from src/engine/type.tsx (Line, Beat, Edit,
// Typed, Decode). The changes come from docs/parts.md.

export const Ground: React.FC<{color?: string; children?: React.ReactNode}> = ({color = C.paper, children}) => (
  <AbsoluteFill style={{background: color, overflow: 'hidden'}}>{children}</AbsoluteFill>
);

/** The film's speaking voice at a size. Quiet lines sit near 78 px (a capital about 5% of the frame height) in a regular
 * or medium weight; one word on a beat can be five times that. */
export const say = (size: number, o: Partial<TypeStyle> = {}): TypeStyle => ({family: SAY, size, weight: 500, tracking: SAY_TRACK, color: C.ink, ...o});

// Every letter of a free font (Anybody), so the starter can say anything. Make your own with npm run fonts -- stretch.
const FONT = letters as StretchFont;

/** A line of letters that fills the frame's width in a strip `h` tall. Each letter takes extra room when it is plucked, and a small
 * wave keeps them alive afterwards. */
export const Word: React.FC<{text: string; y: number; h: number; at: number; f: number; ground: string; ink: string}> = ({text, y, h, at, f, ground, ink}) => {
  const all = [...text].filter((ch) => ch === ' ' || FONT.letters[ch]);
  const force = all.map((_, i) => pluck(f, at + 2 * i) + 0.35 * swell((f - at) % 48, 24 + 3 * i, 4));
  const parts = share(all.map((ch, i) => (ch === ' ' ? 0.35 : /[il.,!:'1Ifjrt]/.test(ch) ? 0.55 : /[mwMW]/.test(ch) ? 1.4 : 1) * (1 + 1.6 * force[i])), 40, W - 80);
  const pad = Math.min(46, h * 0.14);
  const low = /[gjpqy,]/.test(text) ? 0.17 * h : 0; // room for what hangs under the line
  if (h < 1) return null;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <rect x={0} y={y} width={W} height={h + 2} fill={ground} />
      {h > 2 * pad + low + 4 && all.map((ch, i) => ch !== ' ' && (
        <path key={i} d={letterPath(FONT, ch, {x: parts[i].at + 9, y: y + pad, w: Math.max(2, parts[i].size - 18), h: h - 2 * pad - low}, 560 + 340 * Math.min(1, force[i]))} fill={ink} />
      ))}
    </svg>
  );
};

export {H, W};
