// The last picture: the name is one more tile, in the call that was already there.
import React from 'react';
import {clamp01, ease, keyed, lerp, ramp} from '../../src/engine/motion';
import {Puppets, type Mesh, full, moved, rgb} from '../../src/engine/puppet';
import {HERO, LYON, type XY, heroBend, lyonBend, meshOf} from './bends';
import {C, H, SHADE, W, pic} from './theme';
import {E} from './timing';

const GAP = 18; const BIG = 1452; const SIDE = W - 3 * GAP - BIG; const TALL = (H - 4 * GAP) / 3;
const come = (f: number) => ramp(f, E.joins, E.joins + 15, ease.travel);
/** The tile the whole frame becomes, and where the picture in it stands. */
export const nameTile = (f: number) => {
  const t = come(f); const g = GAP * t; const w = lerp(W, BIG, t);
  return {t, clip: `inset(${g}px ${W - g - w}px ${g}px ${g}px round ${44 * t}px)`, picture: `translate(${g}px, ${lerp(0, 158, t)}px) scale(${w / W})`};
};
const rect = (x: number, y: number, w: number, h: number): Mesh => ({pos: new Float32Array([x, y, x + w, y, x, y + h, x + w, y + h]), uv: full().uv, idx: full().idx});
const round = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}Z`;

export const Others: React.FC<{f: number}> = ({f}) => {
  if (f < E.joins) return null;
  // they come in one behind the other, behind the edge of the name
  const xs = [0, 1, 2].map((i) => lerp(W + GAP, W - GAP - SIDE, ramp(f, E.joins + i * 1.6, E.joins + 15 + i * 1.6, ease.travel)));
  const ys = [0, 1, 2].map((i) => GAP + i * (TALL + GAP));
  const seen = (i: number) => ramp(f, E.joins + 7 + 3 * i, E.joins + 15 + 3 * i, ease.travel); // from anywhere, to the name
  const open = (i: number) => keyed(f, [[E.joins + 11 + 5 * i, 1], [E.joins + 16 + 5 * i, 0.08, ease.out], [E.joins + 25 + 5 * i, 0.72, ease.inOut]]);
  const eye = (i: number, a: XY, to: XY): XY => [lerp(a[0], to[0], seen(i)), lerp(a[1], to[1], seen(i)) + 4 * Math.sin(f / 5 + i)];
  const osaka = meshOf(HERO, heroBend({shut: open(0), look: eye(0, [-20, -24], [28, 18]), nod: 6 * (1 - seen(0)) - 3 * (1 - open(0)), breath: Math.sin(f / 7)}), {k: 0.5, x: xs[0] + SIDE - 2, y: ys[0] + 6, flip: true}, 90, 50);
  const lyon = meshOf(LYON, lyonBend({right: eye(1, [26, -22], [-28, 8]), left: eye(1, [10, 14], [-14, 4]), tilt: lerp(-7, 5, seen(1)) + 1.5 * Math.sin(f / 6), breath: Math.sin(f / 8), chin: clamp01(Math.sin(f / 5)) * seen(1)}), {k: 0.5, x: xs[1] + 2, y: ys[1] - 58}, 70, 90);
  const sao = meshOf(HERO, heroBend({shut: open(2), look: eye(2, [-24, 20], [28, -16]), nod: -5 * (1 - seen(2)) + 4 * (1 - open(2)), breath: Math.cos(f / 7)}), {k: 0.5, x: xs[2] + SIDE - 2, y: ys[2] + 4, flip: true}, 90, 50);
  return (
    <Puppets style={{clipPath: `path('${xs.map((x, i) => round(x, ys[i], SIDE, TALL, 44)).join('')}')`}} layers={[
      {mesh: rect(xs[0], ys[0], SIDE, TALL), flat: rgb(C.orange)}, {mesh: moved(osaka, 16, 40), tex: pic('hero'), flat: rgb(SHADE.orange)}, {mesh: osaka, tex: pic('hero')},
      {mesh: rect(xs[1], ys[1], SIDE, TALL), flat: rgb(C.yellow)}, {mesh: moved(lyon, 16, 40), tex: pic('lyon'), flat: rgb(SHADE.yellow)}, {mesh: lyon, tex: pic('lyon')},
      {mesh: rect(xs[2], ys[2], SIDE, TALL), flat: rgb(C.blue)}, {mesh: moved(sao, 16, 40), tex: pic('hero'), flat: rgb(SHADE.blue)}, {mesh: sao, tex: pic('hero-yellow')},
    ]} />
  );
};
