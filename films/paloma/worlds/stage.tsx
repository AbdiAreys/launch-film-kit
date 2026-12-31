import React from 'react';
import {AbsoluteFill} from 'remotion';
import {lerp, rand} from '../../../src/engine/motion';
import {H, Page, W, X, Y, mix} from '../kit';
import {arms, mirrored, path, type P, type Strip} from '../shape';

// The stage at night: a screen of folded paper that stands on a floor, and two lights. Yours is orange and Jonah's is blue, and where both fall on the same sheet it is white.

/** The panels of the screen, from left to right: where each fold begins, how wide it is. No two are the same. */
const FOLDS = (() => {
  const w = Array.from({length: 8}, (_, n) => 1 + 0.5 * rand(n * 7 + 3)), sum = w.reduce((a, b) => a + b, 0);
  let x = 0;
  return w.map((v) => { const f = {x, w: (v * W) / sum}; x += f.w; return f; });
})();
/** Where the edge of a fold is, as a part of its width: the side that looks at the light is the wider one. */
const CREASE = 0.6;
/** How far the paper comes forward at `x`: 1 on an edge, -1 in a valley, and straight between them. */
const ridge = (x: number) => { const f = FOLDS.find((q) => x >= q.x && x < q.x + q.w); if (!f) return 0; const t = (x - f.x) / f.w; return t < CREASE ? -1 + (2 * t) / CREASE : 1 - (2 * (t - CREASE)) / (1 - CREASE); };
/** We look a little down on it, so what stands nearer to us stands lower. */
const DOWN = 28;
/** The foot of the screen on a floor at `y`, from left to right. */
export const foot = (y: number): P[] => [...FOLDS.flatMap(({x, w}): P[] => [[x, y - DOWN], [x + w * CREASE, y + DOWN]]), [W, y - DOWN]];

/** The screen: two sides to every fold, and each side is one colour, as with everything that is folded here. `deep` is the side in the shade. */
export const Folds: React.FC<{high: string; deep: string; height?: number}> = ({high, deep, height = H + 60}) => (
  <Page>
    {FOLDS.map(({x, w}, n) => { const e = x + w * CREASE, up = height - DOWN, low = height + DOWN; return (
      <React.Fragment key={n}>
        <path d={path([[x - 0.6, -20], [e, -20], [e, low], [x - 0.6, up]])} fill={mix(high, deep, 0.1 * (n % 3))} />
        <path d={path([[e, -20], [x + w + 0.6, -20], [x + w + 0.6, up], [e, low]])} fill={mix(deep, high, 0.12 * (n % 2))} />
      </React.Fragment>
    ); })}
  </Page>
);
/** The screen when both lights lie over each other on all of it. */
export const Lit: React.FC = () => <AbsoluteFill style={{background: '#fff'}}><Folds high="#FFFFFF" deep="#DCD0EE" /></AbsoluteFill>;

/** One light on the screen: the mark, and its edge runs over the folds as a real one would. `bend` is how much. */
export const Light: React.FC<{s: Strip; flip: boolean; tone: readonly [string, string]; bend: number}> = ({s, flip, tone, bend}) => {
  const a = flip ? mirrored(arms(s, 0)) : arms(s, 0);
  const lie = (p: readonly P[]) => {
    const out: P[] = [];
    p.forEach(([x, y], n) => {
      const [x2, y2] = p[(n + 1) % p.length], steps = bend > 0.02 ? Math.min(60, Math.max(1, Math.ceil(Math.hypot(x2 - x, y2 - y) / 5))) : 1;
      for (let q = 0; q < steps; q++) { const [u, v] = [x + ((x2 - x) * q) / steps, y + ((y2 - y) * q) / steps], r = bend * ridge(u + X); out.push([u, v + DOWN * r]); }
    });
    return path(out);
  };
  return (
    <g transform={`translate(${X} 0)`}>
      <path d={lie(a.upper)} fill={tone[0]} stroke={tone[0]} strokeWidth={2} /><path d={lie(a.lower)} fill={tone[1]} stroke={tone[1]} strokeWidth={2} />
    </g>
  );
};
/** The lamp itself is out of the picture. What we see of it is its beam: a long sheet with a fold in it, like everything else here. */
export const Lamp: React.FC<{x: number; from: number; c: string; k: number; bend: number}> = ({x, from, c, k, bend}) => {
  const s = Math.sign(from - x), at = (t: number, off: number): P => { const u = x + (from - x) * t, v = Y - (Y + 160) * t; return [u + s * off * 0.62, v + off + DOWN * bend * ridge(u)]; };
  const run = Array.from({length: 90}, (_, i) => i / 89), edge = (off: number, narrow: number) => run.map((t) => at(t, lerp(off, narrow, t)));
  return <g opacity={k}><path d={path([...edge(-240, -46), ...edge(0, 0).reverse()])} fill={mix('#000000', c, 0.34)} /><path d={path([...edge(0, 0), ...edge(240, 46).reverse()])} fill={mix('#000000', c, 0.2)} /></g>;
};
