import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, lerp, ramp} from '../../../src/engine/motion';
import {Ink, Note} from '../kit';
import {C, H, Shot3D, side, W} from '../theme';
import {T} from '../timing';

const E = T.soda.events;
const PEN = 134; // the first frame the sets were drawn for
type P = [number, number];
/** Where the joins between the sets are in the picture: near edge of the floor, foot of the wall, top of the wall. */
const drawn = side<{from: number; joins: [P, P, P][][]}>('soda-pen');

/** What the sets are drawn in, and how the real thing takes the drawing's place: filled from below, poured from above, or run
 * out from the can. */
const SETS = [
  {ink: '#0B6B2E', hit: E.hits[0], how: 'fill'},
  {ink: '#5A1FC4', hit: E.hits[1], how: 'pour'},
  {ink: '#E8380D', hit: E.hits[2], how: 'spill'},
  {ink: '#E8112D', hit: E.crane, how: 'fill'},
] as const;

const wave = (x: number, f: number) => 26 * Math.sin(x / 150 + f * 0.55) + 15 * Math.sin(x / 67 - f * 0.8);

/** What is still only a drawing at frame f, as a path. */
const left = (how: string, f: number, hit: number, cx: number) => {
  const u = ramp(f, hit - 5, hit + 5, ease.inOut);
  if (how === 'spill') {
    const r = u * 1320;
    const rim = Array.from({length: 73}, (_, k) => {
      const a = (k / 72) * Math.PI * 2;
      const q = r * (1 + 0.07 * Math.sin(a * 5 + 1) + 0.045 * Math.sin(a * 9 + f * 0.4));
      return `${(cx + q * Math.cos(a)).toFixed(1)} ${(590 + q * Math.sin(a)).toFixed(1)}`;
    });
    return `M-4000 -200H6000V1300H-4000ZM${rim.join('L')}Z`;
  }
  const up = how === 'fill';
  const y = up ? lerp(H + 60, -60, u) : lerp(-60, H + 60, u);
  const edge = Array.from({length: 61}, (_, k) => `${-600 + k * 52} ${(y + wave(k * 52, f)).toFixed(1)}`);
  return `M${edge.join('L')}L2520 ${up ? -300 : H + 300}L-600 ${up ? -300 : H + 300}Z`;
};

export const Soda: React.FC = () => {
  const f = useCurrentFrame();
  const at = (k: number): [P, P, P] => {
    const rows = drawn?.joins ?? [];
    const i = Math.max(0, Math.min(rows.length - 2, Math.floor(f - PEN)));
    const u = Math.min(1, f - PEN - i);
    return rows[i][k].map((p, j) => [lerp(p[0], rows[i + 1][k][j][0], u), lerp(p[1], rows[i + 1][k][j][1], u)]) as [P, P, P];
  };
  return (
    <AbsoluteFill>
      <Shot3D name="soda" i={f} style={{filter: 'saturate(1.14)'}} />
      {drawn &&
        SETS.map((s, k) => {
          if (f < E.whip[k] || f >= s.hit + 5) return null;
          const a = at(k);
          const b = k < 3 ? at(k + 1) : a.map(([x, y]) => [x + 9000, y] as P);
          if (a[1][0] > W + 60) return null;
          const area = [...a, ...[...b].reverse()].map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',');
          const mid = k < 3 ? (a[1][0] + b[1][0]) / 2 : a[1][0] + (at(3)[1][0] - at(2)[1][0]) / 2;
          return (
            <AbsoluteFill key={k} style={{clipPath: `polygon(${area})`}}>
              <AbsoluteFill style={{clipPath: `path(evenodd, '${left(s.how, f, s.hit, mid)}')`, background: '#FFF8EA'}}>
                <Ink id={`ink${k}`} color={s.ink} />
                <Shot3D name="soda-pen" i={f - PEN} style={{filter: `url(#ink${k})`}} />
                <svg width={W} height={H} style={{position: 'absolute', left: mid - W / 2, top: 0, overflow: 'visible'}}>
                  <path d="M38 44C600 34 1300 50 1880 38C1890 360 1876 720 1886 1040C1300 1050 640 1034 34 1044C28 700 44 380 36 30" fill="none" stroke={s.ink} strokeWidth={7} strokeLinecap="round" />
                </svg>
              </AbsoluteFill>
            </AbsoluteFill>
          );
        })}
      <Note f={f} lines={['your agent draws', 'every shot']} from={E.whip[0] + 4} to={E.hits[1] + 2} x={84} y={62} />
      <Note f={f} lines={['then makes', 'it real']} from={E.hits[2] - 6} to={E.crane + 12} x={1420} y={62} />
    </AbsoluteFill>
  );
};
