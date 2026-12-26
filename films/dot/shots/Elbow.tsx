import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {behind} from '../../../src/engine/shapes';
import {clamp01, ease, lerp, pluck, ramp} from '../../../src/engine/motion';
import {Dot, mixP, type P, Sheet, Speak, useLetters} from '../kit';
import {C, ELBOW, H, Shot3D, W} from '../theme';
import {T} from '../timing';
import {KNOB_END, knobAt, TRACK} from './Grey';
import {arm, GAP, Outline} from './arm';

// The slider bends at its own knob, and what it draws is an arm. The knob runs down the arm into its hand, the drawing becomes the real
// thing (blender/arm.py), and the arm puts the dot where its name has a hole.

const E = T.elbow.events;
/** The line that shoots out of the dot at the end: the next shot's rail. */
export const LINE = 24;
/** The size at which a small letter of this face is as tall as the ball. */
const FACE = {family: ELBOW, size: Math.round((2 * GAP.r) / 0.515), weight: 500, track: -0.02};
/** The face is narrow and the ball is round: the letters make room for it. */
const ROOM = 16;

const at = (f: number): readonly [number, number, number] => {
  const p = arm(Math.max(f, E.real));
  const fold = ramp(f, E.fold, E.fold + 13, ease.inOut);
  if (f < E.roll) return [...mixP(knobAt(127), p.E, fold), KNOB_END];
  // down the arm like a bead, round the wrist and into the hand
  const run = ramp(f, E.roll, E.roll + 11, ease.inOut) * 1.32;
  const q = run < 1 ? mixP(p.E, p.W, run) : mixP(p.W, [p.ball[0], p.ball[1]], (run - 1) / 0.32);
  if (f < E.real) return [q[0], q[1], lerp(KNOB_END, GAP.r, ramp(f, E.roll + 5, E.roll + 12, ease.inOut))];
  if (f < E.place) return p.ball;
  return [GAP.x, GAP.y, lerp(GAP.r, 62, ramp(f, E.line, E.line + 14, ease.inOut))];
};

/** The arm as a drawing: thick lines and round joints, on its way from a straight slider to the pose of the real one. */
const Drawn: React.FC<{f: number}> = ({f}) => {
  const p = arm(E.real);
  const fold = ramp(f, E.fold, E.fold + 13, ease.inOut);
  const knob = knobAt(127);
  const [S, K, B] = [mixP([TRACK.x1, TRACK.y], p.S, fold), mixP(knob, p.E, fold), mixP([TRACK.x0, TRACK.y], p.W, fold)];
  const thick = lerp(TRACK.thick, 108, fold);
  const base = ramp(f, E.fold + 6, E.fold + 15, ease.out);
  const joint = (i: number) => ramp(f, E.fold + 7 + i * 2, E.fold + 14 + i * 2, ease.out);
  const claw = ramp(f, E.grip - 9, E.grip - 2, ease.out);
  const shut = ramp(f, E.grip - 2, E.grip + 3, ease.inOut);
  const g = GAP.r + lerp(58, 16, shut);
  return (
    <g strokeLinecap="round" fill="none">
      <path d={`M${S[0] - 92 * base} ${H + 20}V${S[1] + 40}Q${S[0] - 92 * base} ${S[1] - 80 * base} ${S[0]} ${S[1] - 80 * base}T${S[0] + 92 * base} ${S[1] + 40}V${H + 20}Z`} fill={C.white} opacity={base > 0 ? 1 : 0} />
      <path d={`M${S[0]} ${S[1]}L${K[0]} ${K[1]}`} stroke={fold < 0.02 ? '#5F74FF' : `color-mix(in oklab, #fff ${fold * 100}%, #5F74FF)`} strokeWidth={thick} />
      <path d={`M${K[0]} ${K[1]}L${B[0]} ${B[1]}`} stroke={C.white} strokeWidth={thick} />
      {claw > 0 && (
        <g stroke={C.white} strokeWidth={34}>
          {[-1, 1].map((d) => <path key={d} d={`M${p.W[0]} ${p.W[1] + 30}Q${p.W[0] + d * g * claw} ${p.W[1] + 40} ${p.W[0] + d * g * claw} ${p.W[1] + 40 + 130 * claw}T${p.W[0] + d * (g - 26) * claw} ${p.W[1] + 40 + 190 * claw}`} />)}
        </g>
      )}
      {[S, B].map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={34 * joint(i)} fill={C.cobalt} />)}
    </g>
  );
};

export const Elbow: React.FC = () => {
  const f = useCurrentFrame();
  const xs = useLetters('elbow', FACE);
  if (!xs) return null;
  const x0 = GAP.x - GAP.r - ROOM - xs[3];
  const mid = (i: number) => (i < 3 ? x0 + (xs[i] + xs[i + 1]) / 2 : GAP.x + GAP.r + ROOM + (xs[5] - xs[4]) / 2);
  const y0 = GAP.y + GAP.r - 5;
  const real = ramp(f, E.real, E.real + 13, ease.linear);
  const p = arm(f);
  // the ball stays a ball until the next world's line goes through it
  const flat = ramp(f, E.line - 2, E.line + 4, ease.inOut);
  const line = ramp(f, E.line, E.line + 9, ease.out);
  const dark = ramp(f, E.dark, E.dark + 13, ease.inOut);
  const says = ramp(f, E.real + 8, E.real + 16, ease.out) * (1 - ramp(f, E.place - 8, E.place - 1, ease.in));
  return (
    <AbsoluteFill style={{background: C.cobalt}}>
      <Sheet>
        {[...'elbow'].map((c, i) => {
          if (c === 'o') return null;
          const n = i > 3 ? 3 : i;
          const k = ramp(f, E.letters[n], E.letters[n] + 9, ease.out);
          const hit = pluck(f, E.place + 1 + Math.abs(i - 3) * 2, 5);
          return k <= 0 ? null : (
            <text key={i} x={mid(i)} y={y0} textAnchor="middle" style={{fontFamily: ELBOW, fontSize: FACE.size, fontWeight: lerp(200, FACE.weight, k) + 170 * hit, fill: C.white}} opacity={clamp01(k * 3)}>
              {c}
            </text>
          );
        })}
        {f < E.place + 4 && f > E.letters[1] && <circle cx={GAP.x} cy={GAP.y} r={GAP.r} fill="none" stroke={C.white} strokeWidth={5} strokeDasharray="3 21" strokeLinecap="round" opacity={ramp(f, E.letters[1], E.letters[1] + 8)} transform={`rotate(${f * 2} ${GAP.x} ${GAP.y})`} />}
      </Sheet>
      {real < 1 && (
        <Sheet>
          {f < E.grip && <Outline pose={arm(E.real)} thick={108} ink="#5F74FF" ground={C.cobalt} />}
          <Drawn f={f} />
          <Dot f={f} at={at} />
        </Sheet>
      )}
      {real > 0 && (
        <AbsoluteFill style={{clipPath: real < 1 ? behind(real, W, H, {from: 'left', shape: 'slant', slope: 0.2}) : undefined}}>
          {real < 1 && <AbsoluteFill style={{background: C.cobalt}} />}
          <Shot3D name="arm" i={f} />
        </AbsoluteFill>
      )}
      <Sheet>
        {says > 0 && (
          <g opacity={says} style={{fontFamily: ELBOW, fontSize: 58, fontWeight: 500, fontVariantNumeric: 'tabular-nums'}} fill={C.white}>
            <text x={p.E[0] + 96} y={p.E[1] - 24}>{Math.round(p.bend)}°</text>
            <text x={p.S[0] + 120} y={p.S[1] - 24}>{Math.round(p.lift)}°</text>
          </g>
        )}
        {flat > 0 && <circle cx={GAP.x} cy={GAP.y} r={GAP.r} fill={C.dot} opacity={flat} />}
        <Speak f={f} at={E.open + 2} text="Robot arms you teach by hand." x={x0 + 8} y={y0 + 124} face={{family: ELBOW, size: 84, track: 0}} fill={C.white} rate={0.4} />
        {dark > 0 && <rect x={0} y={GAP.y * (1 - dark)} width={W} height={lerp(0, H, dark)} fill={C.black} />}
        {line > 0 && <path d={`M${lerp(GAP.x, -20, line)} ${GAP.y}H${lerp(GAP.x, W + 20, line)}`} stroke={C.white} strokeWidth={LINE} />}
        {f >= E.line && <Dot f={f} at={at} />}
      </Sheet>
    </AbsoluteFill>
  );
};
