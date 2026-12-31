import React from 'react';
import {AbsoluteFill} from 'remotion';
import {rand} from '../../../src/engine/motion';
import {H, Page, W, X, Y, mix} from '../kit';
import {arms, mirrored, path, type P, type Strip} from '../shape';

// The stage at night: a tall screen of folded paper, a floor, and two lights. Yours is orange and Jonah's is blue, and where both fall on the same fold it is white.

/** The folds of the screen, from left to right: where each begins, how wide it is. No two are the same. */
const FOLDS = (() => {
  const w = Array.from({length: 17}, (_, n) => 1 + 0.55 * rand(n * 7 + 3)), sum = w.reduce((a, b) => a + b, 0);
  let x = 0;
  return w.map((v) => { const f = {x, w: (v * W) / sum}; x += f.w; return f; });
})();
/** Where the edge of a fold is, as a part of its width: the side that looks at the light is the wider one. */
const CREASE = 0.62;
/** How far the paper comes forward at `x`: 1 on an edge, -1 in a valley, and straight between them. */
const ridge = (x: number) => { const f = FOLDS.find((q) => x >= q.x && x < q.x + q.w); if (!f) return 0; const t = (x - f.x) / f.w; return t < CREASE ? -1 + (2 * t) / CREASE : 1 - (2 * (t - CREASE)) / (1 - CREASE); };

/** The folds as shade. `deep` is the colour of a valley, `high` of a ridge. */
export const Folds: React.FC<{id: string; high: string; deep: string; height?: number}> = ({id, high, deep, height = H}) => (
  <Page>
    <defs>
      <linearGradient id={`lit-${id}`}><stop offset="0" stopColor={mix(high, deep, 0.24)} /><stop offset="1" stopColor={high} /></linearGradient>
      <linearGradient id={`dark-${id}`}><stop offset="0" stopColor={mix(high, deep, 0.78)} /><stop offset="1" stopColor={deep} /></linearGradient>
    </defs>
    {FOLDS.map(({x, w}, n) => <React.Fragment key={n}><rect x={x - 0.6} y={-20} width={w * CREASE + 1.2} height={height + 20} fill={`url(#lit-${id})`} /><rect x={x + w * CREASE} y={-20} width={w * (1 - CREASE) + 0.6} height={height + 20} fill={`url(#dark-${id})`} /></React.Fragment>)}
  </Page>
);
/** The screen when both lights lie over each other on all of it. */
export const Lit: React.FC = () => <AbsoluteFill style={{background: '#fff'}}><Folds id="lit" high="#FFFFFF" deep="#CDBFE4" /></AbsoluteFill>;

/** One light on the screen: the mark, and its edge runs over the folds as a real one would. `bend` is how much. */
export const Light: React.FC<{s: Strip; flip: boolean; tone: readonly [string, string]; bend: number; soft: number}> = ({s, flip, tone, bend, soft}) => {
  const a = flip ? mirrored(arms(s, 0)) : arms(s, 0);
  const lie = (p: readonly P[]) => {
    const out: P[] = [];
    p.forEach(([x, y], n) => {
      const [x2, y2] = p[(n + 1) % p.length], steps = bend > 0.02 ? Math.min(60, Math.max(1, Math.ceil(Math.hypot(x2 - x, y2 - y) / 5))) : 1;
      for (let q = 0; q < steps; q++) { const [u, v] = [x + ((x2 - x) * q) / steps, y + ((y2 - y) * q) / steps], r = bend * ridge(u + X); out.push([u, v + 20 * r]); }
    });
    return path(out);
  };
  return (
    <g transform={`translate(${X} 0)`} filter={soft > 0.02 ? 'url(#penumbra)' : undefined}>
      <path d={lie(a.upper)} fill={tone[0]} stroke={tone[0]} strokeWidth={2} /><path d={lie(a.lower)} fill={tone[1]} stroke={tone[1]} strokeWidth={2} />
    </g>
  );
};
/** The lamp itself is out of the picture. What we see of it is the dust in its beam, the glow round the mark, and its light on the floor. */
export const Lamp: React.FC<{id: string; x: number; from: number; c: string; k: number}> = ({id, x, from, c, k}) => (
  <g opacity={k}>
    <defs>
      <radialGradient id={`glow-${id}`}><stop offset="0" stopColor={c} stopOpacity={0.4} /><stop offset="0.55" stopColor={c} stopOpacity={0.13} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>
      <linearGradient id={`beam-${id}`} gradientUnits="userSpaceOnUse" x1={from} y1={-120} x2={x} y2={Y + 120}><stop offset="0" stopColor={c} stopOpacity={0.42} /><stop offset="0.5" stopColor={c} stopOpacity={0.15} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient>
    </defs>
    <ellipse cx={x} cy={Y} rx={620} ry={520} fill={`url(#glow-${id})`} />
    <path d={`M${from - 30} -120L${from + 30} -120L${x + 215} ${Y + 236}L${x - 215} ${Y - 236}Z`} fill={`url(#beam-${id})`} />
  </g>
);
