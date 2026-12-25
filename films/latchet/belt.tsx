// The first place: one belt, very close. The camera rides along with the case, so the belt and what is painted on it stand still and everything that is
// built on the floor goes by: rails, joints, the next belt, and the gantries that read labels.
import React from 'react';
import {ease, ramp} from '../../src/engine/motion';
import {Case, Label, Luggage} from './bags';
import {C, fall, VOICE} from './look';
import {gantries, LABEL, PASS} from './plan';
import {Tag} from './tag';
import {B, T} from './timing';
import {CODE, FLIGHT, SAYS} from './words';

const wrap = (v: number, by: number) => ((v % by) + by) % by;

/** Words that a gantry leaves behind as it goes over: what is right of its middle can be read. */
const Uncovered: React.FC<{edge: number; x: number; y: number; size: number; fill: string; children: string}> = ({edge, x, y, size, fill, children}) => {
  const from = Math.max(x - size, edge);
  return from > x + size * 14 ? null : (
    <svg x={from} y={y - size * 1.1} width={size * 16} height={size * 1.5} overflow="hidden">
      <text x={x - from} y={size * 1.1} fontFamily={VOICE} fontWeight={500} fontSize={size} letterSpacing={-0.015 * size} fill={fill}>{children}</text>
    </svg>
  );
};

const RIBS = Array.from({length: 34}, (_, i) => `M${-1590 + i * 118} -386V386`).join('');

const Gantry: React.FC<{x: number}> = ({x}) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={-75} y={-1400} width={150} height={2800} transform={fall(130)} fill={C.shade} />
    <rect x={-104} y={-460} width={5} height={920} fill="#FF3B2F" />
    <rect x={-75} y={-1400} width={150} height={2800} fill="#30373A" />
    <rect x={-75} y={-1400} width={12} height={2800} fill="#5C686C" />
    <rect x={-40} y={-430} width={84} height={860} rx={10} fill="#1B1F21" />
    {[-330, -110, 110, 330].map((y) => <rect key={y} x={-26} y={y - 70} width={56} height={140} rx={8} fill="#0B0D0E" />)}
    {[-450, 450].map((y) => <circle key={y} cx={0} cy={y} r={17} fill={C.steel} />)}
  </g>
);

export const Belt: React.FC<{f: number}> = ({f}) => {
  const passed = PASS * f;
  const [first, second] = gantries(f);
  const taken = f - B.tear; // frames since the gantry has the label
  return (
    <>
      <rect x={-1600} y={-1200} width={4000} height={2400} fill={C.floor} />
      {/* the belts on both sides, a little slower */}
      {[-960, 960].map((y, n) => (
        <g key={y}>
          <rect x={-1600} y={y - 440} width={4000} height={880} fill={C.steel} />
          <rect x={-1600} y={y - 400} width={4000} height={800} fill={C.belt} />
          {Array.from({length: 5}, (_, i) => {
            const by = 1240;
            const step = Math.floor((12 * f + 500 * n) / by) + i;
            const x = i * by - 1900 - wrap(12 * f + 500 * n, by);
            return <g key={step} transform={`translate(${x} ${y + (n ? -120 : 120)})`}><Luggage id={700 + 50 * n + step} code={n ? 'OSL' : 'YYZ'} /></g>;
          })}
        </g>
      ))}
      <rect x={-1600} y={-460} width={4000} height={920} transform={fall(50)} fill={C.shade} />
      <rect x={-1600} y={-460} width={4000} height={920} fill={C.steelDark} />
      <rect x={-1600} y={-460} width={4000} height={908} fill={C.steel} />
      {Array.from({length: 10}, (_, i) => i * 420 - 1700 - wrap(passed, 420)).map((x) => (
        <g key={x}>{[-430, 430].map((y) => <g key={y}><rect x={x} y={y - 30} width={6} height={60} fill={C.steelDark} /><circle cx={x + 70} cy={y} r={11} fill={C.steelDark} /><circle cx={x + 68} cy={y - 2} r={8} fill="#EDF1EF" /></g>)}</g>
      ))}
      <rect x={-1600} y={-400} width={4000} height={800} fill={C.belt} />
      <path d={RIBS} stroke={C.rib} strokeWidth={16} />
      {/* printed on the rubber: the ribs go on through the letters */}
      {SAYS.belt.map((words, i) => <Uncovered key={words} edge={first} x={560} y={-22 + 122 * i} size={112} fill={C.paint}>{words}</Uncovered>)}
      <path d={RIBS} stroke={C.belt} strokeWidth={7} opacity={0.55} />

      <Case>
        <Tag awake={ramp(f, T.read, T.read + 15, ease.inOut)} />
        <Uncovered edge={second} x={184} y={-50} size={11.6} fill={C.ink}>{SAYS.tag}</Uncovered>
        {taken < 0 ? <Label code={CODE} flight={FLIGHT} /> : <Label code={CODE} flight={FLIGHT} torn="stub" />}
      </Case>
      {/* its loose end is in the brushes of the gantry: it goes where the gantry goes, and swings as it is pulled */}
      {taken >= 0 && first > -1700 && <g transform={`translate(${-PASS * taken} ${-1.5 * taken}) rotate(${-9 * ramp(taken, 0, 12, ease.out)} ${LABEL.x} 0)`}><Label code={CODE} flight={FLIGHT} torn="gone" /></g>}
      {[first, second].filter((x) => Math.abs(x) < 1700).map((x, i) => <Gantry key={i} x={x} />)}
    </>
  );
};
