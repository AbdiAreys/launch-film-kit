import React from 'react';
import mark from './mark.json';

// The mark: three stones in a 100 x 100 box. The 3D shots inflate the same outlines, so flat and stone always match.

export type StoneId = 'base' | 'middle' | 'top';
export const STONES = mark.stones as {id: StoneId; cx: number; cy: number; w: number; h: number; fill: string; d: string}[];
export const stone = (id: StoneId) => STONES.find((s) => s.id === id)!;

type Move = {x?: number; y?: number; rot?: number; sx?: number; sy?: number; fill?: string; hide?: boolean};

/** The flat mark, `size` px a side. `move` shifts single stones, in mark units; a stone turns about its own underside,
 * because that is where a stone rocks. */
export const Mark: React.FC<{size: number; move?: Partial<Record<StoneId, Move>>; children?: React.ReactNode; style?: React.CSSProperties}> = ({
  size,
  move = {},
  children,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block', overflow: 'visible', ...style}}>
    {STONES.map((s) => {
      const m = move[s.id] ?? {};
      if (m.hide) return null;
      const foot = `${s.cx} ${s.cy + s.h / 2}`;
      return (
        <g key={s.id} transform={`translate(${m.x ?? 0} ${m.y ?? 0}) rotate(${m.rot ?? 0} ${foot})`}>
          <path d={s.d} fill={m.fill ?? s.fill} transform={`translate(${foot}) scale(${m.sx ?? 1} ${m.sy ?? 1}) translate(${-s.cx} ${-(s.cy + s.h / 2)})`} />
        </g>
      );
    })}
    {children}
  </svg>
);
