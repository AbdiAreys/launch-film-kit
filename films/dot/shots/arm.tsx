import React from 'react';
import {lerp} from '../../../src/engine/motion';
import {mixP, type P} from '../kit';
import {H, side} from '../theme';

// Where the arm is: three joints and the ball, frame by frame, as blender/arm.py's camera sees them. The drawing, the outline and the real one
// all stand on these numbers.

/** Where the o of the name is, and how large. blender/arm.py puts the ball there: the same three numbers. */
export const GAP = {x: 905, y: 790, r: 96};
export type Pose = {S: P; E: P; W: P; ball: readonly [number, number, number]; bend: number; lift: number};
const REST: Pose = {S: [1600, 760], E: [1337, 266], W: [905, 310], ball: [905, 480, GAP.r], bend: 96, lift: 61};
const SIDE = side<{frames: Pose[]}>('arm')?.frames;
/** The arm at frame f of its shot. */
export const arm = (f: number): Pose => {
  if (!SIDE) return REST;
  const i = Math.max(0, Math.min(SIDE.length - 1.001, f));
  const [a, b, t] = [SIDE[Math.floor(i)], SIDE[Math.floor(i) + 1], i % 1];
  return {S: mixP(a.S, b.S, t), E: mixP(a.E, b.E, t), W: mixP(a.W, b.W, t), ball: [lerp(a.ball[0], b.ball[0], t), lerp(a.ball[1], b.ball[1], t), lerp(a.ball[2], b.ball[2], t)], bend: lerp(a.bend, b.bend, t), lift: lerp(a.lift, b.lift, t)};
};

/** Where the camera sees its joints when it first appears, and how thick it is there: what is drawn ends as exactly this. */
export const REAL = {S: [1611, 765] as P, E: [1407, 232] as P, W: [904, 306] as P, r: {S: 79, E: 62, W: 45}};

/** The arm as an empty outline: what the sliders are for, before there is an arm. `hollow` is 0 for a plain drawn line. */
export const Outline: React.FC<{pose: Pick<Pose, 'S' | 'E' | 'W'>; thick: number; ink: string; ground: string; hollow?: number; foot?: number; o?: number}> = ({pose: {S, E, W}, thick, ink, ground, hollow = 1, foot = H + 20, o = 1}) => {
  const [half, k] = [(thick * 92) / 108, thick / 108];
  const links = `M${S[0]} ${S[1]}L${E[0]} ${E[1]}L${W[0]} ${W[1]}`;
  const base = `M${S[0] - half} ${foot}V${S[1] + 40 * k}Q${S[0] - half} ${S[1] - 80 * k} ${S[0]} ${S[1] - 80 * k}T${S[0] + half} ${S[1] + 40 * k}V${foot}Z`;
  const hand = [-1, 1].map((d) => `M${W[0]} ${W[1] + 30 * k}Q${W[0] + d * 154 * k} ${W[1] + 40 * k} ${W[0] + d * 154 * k} ${W[1] + 170 * k}T${W[0] + d * 128 * k} ${W[1] + 230 * k}`).join('');
  const layer = (color: string, less: number) => (
    <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
      <path d={hand} strokeWidth={Math.max(0, 34 * k - less)} />
      <path d={base} fill={color} strokeWidth={Math.max(0, 8 - less)} />
      <path d={links} strokeWidth={thick - less} />
    </g>
  );
  return (
    <g opacity={o}>
      {layer(ink, 0)}
      {hollow > 0 && <g opacity={hollow}>{layer(ground, 8)}</g>}
      {[S, E, W].map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={34 * k} fill={hollow > 0.5 ? 'none' : ground} stroke={ink} strokeWidth={4 * hollow} />)}
    </g>
  );
};
