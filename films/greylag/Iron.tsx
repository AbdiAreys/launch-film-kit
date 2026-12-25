import React from 'react';
import {rand} from '../../src/engine/motion';
import {IRON, NAME} from './place';

// The product, seen from straight above, in millimetres. The tip of the nose is 0, 0 and the heel is at y = 150. Grey enamel, an orange sole that shows all round and
// makes the bill of the goose, a handle in cream. The light comes from the top left, as it does on the shirt.

/** The outline, `by` mm smaller than the sole. */
const outline = (by: number) => {
  const [w, top, end] = [IRON.w / 2 - by, by * 1.9, IRON.long - by];
  return `M0 ${top}C${w * 0.34} ${top + 8} ${w * 0.86} ${46 + by * 0.4} ${w * 0.98} 88C${w * 1.04} 114 ${w} ${end - 14} ${w * 0.84} ${end - 4}C${w * 0.6} ${end + 1} ${-w * 0.6} ${end + 1} ${-w * 0.84} ${end - 4}C${-w} ${end - 14} ${-w * 1.04} 114 ${-w * 0.98} 88C${-w * 0.86} ${46 + by * 0.4} ${-w * 0.34} ${top + 8} 0 ${top}Z`;
};
const C = {sole: '#FF6418', soleDark: '#C93F06', enamel: '#7E8791', enamelDark: '#4C545E', enamelLight: '#AEB6BE', handle: '#F6EEDF', handleDark: '#CDBFA6', ink: '#2B3038'};

export const IronDefs: React.FC = () => (
  <defs>
    <linearGradient id="sole" x1="0" y1="0" x2="1" y2="0.35"><stop offset="0" stopColor="#FF8A3C" /><stop offset="0.4" stopColor={C.sole} /><stop offset="1" stopColor={C.soleDark} /></linearGradient>
    <linearGradient id="enamel" x1="0" y1="0" x2="1" y2="0.12"><stop offset="0" stopColor={C.enamel} /><stop offset="0.2" stopColor={C.enamelLight} /><stop offset="0.52" stopColor={C.enamel} /><stop offset="1" stopColor={C.enamelDark} /></linearGradient>
    <linearGradient id="bill" x1="0" y1="0" x2="1" y2="0.2"><stop offset="0" stopColor="#FFA05A" /><stop offset="0.45" stopColor={C.sole} /><stop offset="1" stopColor="#D9480B" /></linearGradient>
    <linearGradient id="grip" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFFDF7" /><stop offset="0.45" stopColor={C.handle} /><stop offset="1" stopColor={C.handleDark} /></linearGradient>
    <filter id="near" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.4" /></filter>
    <filter id="far" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7" /></filter>
    <clipPath id="nose"><path d="M-60 -10H60V30C30 40 -30 40 -60 30Z" /></clipPath>
    <radialGradient id="puff"><stop offset="0" stopColor="#fff" stopOpacity="0.5" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.2" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
  </defs>
);

/** `lift` 0 stands on the cloth, 1 is in the hand: larger, with its shadow further away and softer. */
export const Iron: React.FC<{x: number; y: number; lift: number; font: string}> = ({x, y, lift, font}) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform={`translate(${4 + 20 * lift} ${5 + 24 * lift})`} opacity={0.5 - 0.22 * lift}>
      <path d={outline(-0.5)} fill="#1B1F52" filter={lift > 0.02 ? 'url(#far)' : 'url(#near)'} />
    </g>
    <g transform={`translate(0 75) scale(${1 + 0.07 * lift}) translate(0 -75)`}>
      <path d={outline(0)} fill="url(#sole)" />
      <path d={outline(3.4)} fill="#7A2A08" opacity={0.55} />
      <path d={outline(4.4)} fill="url(#enamel)" />
      <path d={outline(4.4)} fill="url(#bill)" clipPath="url(#nose)" />
      <path d={outline(7.5)} fill="none" stroke="#fff" strokeOpacity={0.34} strokeWidth={0.9} strokeDasharray="0 262 104 400" strokeLinecap="round" />
      {/* the handle stands high over the body, so its shadow lies well beside it */}
      <rect x={-4} y={54} width={26} height={84} rx={12} fill="#1D222B" opacity={0.42} filter="url(#near)" />
      <rect x={-13} y={42} width={26} height={90} rx={12.5} fill="url(#grip)" />
      <rect x={-13} y={42} width={26} height={90} rx={12.5} fill="none" stroke="#8F8266" strokeOpacity={0.5} strokeWidth={0.5} />
      <rect x={-6.5} y={50} width={13} height={19} rx={6.5} fill={C.ink} />
      <rect x={-5.4} y={50.8} width={10.8} height={9} rx={5} fill="#fff" opacity={0.13} />
      <text transform="translate(3.2 125) rotate(-90)" fontFamily={font} fontSize={10.4} fontWeight={600} fill={C.ink}>{NAME}</text>
      <rect x={-9} y={140.5} width={5} height={3} rx={1} fill="#E9C46A" />
      <rect x={4} y={140.5} width={5} height={3} rx={1} fill="#E9C46A" />
    </g>
  </g>
);

const LIFE = 22;
/** Steam that comes out from under the sole and is gone in two thirds of a second. `at` says where the iron was at any frame. */
export const Steam: React.FC<{f: number; at: (f: number) => {x: number; y: number; steam: number}}> = ({f, at}) => (
  <>
    {Array.from({length: LIFE * 2}, (_, n) => {
      const born = (Math.floor(f * 2) - n) / 2;
      const age = (f - born) / LIFE;
      if (born < 0 || age < 0 || age >= 1) return null;
      const from = at(born);
      if (from.steam < 0.15) return null;
      const r = (k: number) => rand(born * 2 * 13 + k);
      const side = r(1) < 0.5 ? -1 : 1;
      const out = age * (1.6 - 0.6 * age);
      return (
        <circle key={n} cx={from.x + side * (34 + 26 * r(2) * out) + 10 * age} cy={from.y + 30 + 116 * r(3) - 26 * out} r={9 + 24 * out * (0.6 + 0.5 * r(4))}
          fill="url(#puff)" opacity={from.steam * Math.min(1, age * 6) * (1 - age) ** 1.4} />
      );
    })}
  </>
);
