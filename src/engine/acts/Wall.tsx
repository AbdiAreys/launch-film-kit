import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, lerp, pluck, ramp} from '../motion';
import {share} from '../stretch';
import {H, Held, Shot, W} from './shared';

// WALL. The film's own shots again, small and all playing. The one that filled the frame is pushed into its place by the others;
// on the beats one of them swells and the rest give way; at the end one pushes all the others out.
// Takes over from: any act. Its last picture is tile `first`.
// Hands over: tile `last` filling the frame, at the moment `at + (length of the act) - 1` of its shot, or held there with `hold`.

export type Tile = {Shot: React.FC; /** the frame of the shot it plays from */ at: number; /** it does not play */ hold?: boolean; /** the point of the picture to keep in view */ look?: readonly [number, number]};

export const Wall: React.FC<{
  tiles: readonly Tile[];
  /** How many are in each line. */
  rows: readonly number[];
  first: number;
  last: number;
  open: number;
  /** [frame, tile] */
  swells?: readonly (readonly [number, number])[];
  close: number;
  gap?: number;
  ground: string;
}> = (p) => (
  <Shot samples={8} when={[[p.open - 1, p.open + 18], ...(p.swells ?? []).map(([a]) => [a - 4, a + 8] as const), [p.close - 1, p.close + 12]]}>
    <Scene {...p} />
  </Shot>
);

const Scene: React.FC<React.ComponentProps<typeof Wall>> = ({tiles, rows, first, last, open, swells = [], close, gap = 14, ground}) => {
  const f = useCurrentFrame();
  const o = ramp(f, open, open + 16, ease.inOut);
  const c = ramp(f, close, close + 11, ease.inOut);
  const g = gap * o * (1 - c);
  const lineOf = (i: number) => rows.reduce<[number, number]>(([r, left], n, q) => (r >= 0 ? [r, left] : left < n ? [q, left] : [-1, left - n]), [-1, i]);
  const grow = (i: number) => swells.reduce((s, [a, t]) => s + (t === i ? pluck(f, a, 9) : 0), 0);
  const [fr, lr] = [lineOf(first)[0], lineOf(last)[0]];
  const tall = share(rows.map((n, r) => {
    const from = rows.slice(0, r).reduce((s, v) => s + v, 0);
    const k = Math.max(0, ...Array.from({length: n}, (_, q) => grow(from + q)));
    return (r === fr ? 1 : o) * (r === lr ? 1 : 1 - c) * (1 + 0.75 * k);
  }), 0, H);
  let i = 0;
  return (
    <AbsoluteFill style={{background: ground, overflow: 'hidden'}}>
      {rows.map((n, r) => {
        const ids = Array.from({length: n}, () => i++);
        const parts = share(ids.map((t) => ((t === first ? 1 : r === fr ? o : 1)) * (t === last ? 1 : r === lr ? 1 - c : 1) * (1 + 0.95 * grow(t))), 0, W);
        return ids.map((t, q) => {
          const {Shot: Tile, at, hold, look = [0.5, 0.5]} = tiles[t];
          const [x, y, w, h] = [parts[q].at + g / 2, tall[r].at + g / 2, parts[q].size - g, tall[r].size - g];
          if (w < 2 || h < 2) return null;
          const s = Math.max(w / W, h / H);
          return (
            <div key={t} style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: lerp(0, w - W * s, look[0]), top: lerp(0, h - H * s, look[1]), width: W, height: H, transformOrigin: '0 0', transform: `scale(${s})`}}>
                <Held at={hold ? at : at + f}><Tile /></Held>
              </div>
            </div>
          );
        });
      })}
    </AbsoluteFill>
  );
};
