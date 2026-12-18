import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp01, ease, ramp} from '../../../src/engine/motion';
import {Line as TypeLine} from '../../../src/engine/type';
import {Ground, mono} from '../kit';
import {C} from '../theme';
import {T} from '../timing';

// The branch diagram on paper: prod draws left to right, six commits cut in on it, an orange branch leaves at the third
// square, runs right with two orange commits cut in on their beats, curves back down into prod, and the merge label
// rises under the join. Every line draws by its dash offset; nothing fades or jolts.

const E = T.merge.events;
const Y = 640;
const X0 = 260;
const X1 = 1660;
const DRAW_FRAMES = 20;
const PROD_SQ = [360, 580, 800, 1020, 1240, 1460];
const LEAVE_X = PROD_SQ[2];
const TOP_Y = 400;
const C1_X = 960;
const C2_X = 1120;
const JOIN_X = 1380;
const LABEL = 'fix-billing -> prod merged';
const SIZE = 18;

const ProdSquare: React.FC<{x: number; land: number; f: number; color?: string}> = ({x, land, f, color = C.ink}) => (f >= land ? <rect x={x - SIZE / 2} y={Y - SIZE / 2} width={SIZE} height={SIZE} fill={color} /> : null);

const BranchSquare: React.FC<{x: number; land: number; f: number}> = ({x, land, f}) => (f >= land ? <rect x={x - SIZE / 2} y={TOP_Y - SIZE / 2} width={SIZE} height={SIZE} fill={C.orange} /> : null);

const Drawn: React.FC<{d: string; p: number; color: string}> = ({d, p, color}) =>
  p <= 0 ? null : (
    <path d={d} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp01(p)} />
  );

export const Merge: React.FC = () => {
  const f = useCurrentFrame();

  // The line is already almost half drawn on the first frame, so the push out of the last shot lands on it, not on paper.
  const START = 0.45;
  const prodP = f < E.draw ? 0 : START + (1 - START) * ramp(f, E.draw, E.draw + DRAW_FRAMES, ease.out);
  const branchP = ramp(f, E.branch, E.commit[0], ease.out);
  const runP = ramp(f, E.commit[0], E.commit[1], ease.out);
  const curveP = ramp(f, E.commit[1], E.merge, ease.inOut);

  return (
    <Ground>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', left: 0, top: 0}}>
        <Drawn d={`M ${X0} ${Y} L ${X1} ${Y}`} p={prodP} color={C.ink} />
        {PROD_SQ.map((x, i) => {
          const frac = (x - X0) / (X1 - X0);
          return <ProdSquare key={i} x={x} land={frac <= START ? E.draw : E.draw + DRAW_FRAMES * ((frac - START) / (1 - START))} f={f} />;
        })}
        <Drawn d={`M ${LEAVE_X} ${Y} L ${LEAVE_X} ${TOP_Y} L ${C1_X} ${TOP_Y}`} p={branchP} color={C.orange} />
        <Drawn d={`M ${C1_X} ${TOP_Y} L ${C2_X} ${TOP_Y}`} p={runP} color={C.orange} />
        <Drawn d={`M ${C2_X} ${TOP_Y} L 1220 ${TOP_Y} C 1320 ${TOP_Y} ${JOIN_X} 500 ${JOIN_X} ${Y}`} p={curveP} color={C.orange} />
        <BranchSquare x={C1_X} land={E.commit[0]} f={f} />
        <BranchSquare x={C2_X} land={E.commit[1]} f={f} />
      </svg>
      <TypeLine words={['prod']} at={[0]} style={mono(32, {color: C.mute})} x={X0} y={620} align="left" enter={{how: 'cut'}} />
      <TypeLine words={[LABEL]} at={[E.label]} style={mono(40, {weight: 700})} x={JOIN_X} y={762} enter={{how: 'rise'}} />
    </Ground>
  );
};
