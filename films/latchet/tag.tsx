// The product: a rubber tag on a strap. In its window lies a sheet of film with a copper antenna and, in the middle, the chip. It has no battery, so
// until a reader passes nothing in it happens. `awake` is how far the current has run in from both ends, 0 to 1.
import React from 'react';
import {C, fall, MACHINE, VOICE} from './look';
import {BODY, TAG} from './plan';
import {NAME} from './words';

const MID = BODY.x + BODY.w / 2;
const HALF = BODY.w / 2;
const [IN, OUT] = [HALF, 82];
/** One arm of the antenna, from its far end to the chip: folded, as they are, to be long in a small place. `side` is -1 or 1. */
const arm = (side: number) => {
  const x = (d: number) => MID + side * d;
  const folds = Array.from({length: 7}, (_, i) => OUT - 4 - i * 9);
  return `M${x(OUT)} 19V-19H${x(folds[0])}${folds.map((d, i) => `V${i % 2 ? -19 : 19}H${x(i < 6 ? folds[i + 1] : d)}`).join('')}V0H${x(IN)}`;
};
const ARMS = [arm(-1), arm(1)];

export const Tag: React.FC<{awake: number}> = ({awake}) => {
  const {x, y, w, h} = TAG;
  return (
    <g>
      <g transform={fall(9)}><rect x={x} y={y} width={w} height={h} rx={15} fill="rgba(80,45,0,0.45)" /><path d={`M${x + w - 8} 6H452`} stroke="rgba(80,45,0,0.45)" strokeWidth={20} /></g>
      <path d={`M${x + w - 14} 0H458`} stroke={C.tag} strokeWidth={22} />
      <path d={`M${x + w - 14} -7H458`} stroke="#3A4145" strokeWidth={2} />
      <rect x={x} y={y} width={w} height={h} rx={15} fill="#000" />
      <rect x={x} y={y} width={w - 1.4} height={h - 1.8} rx={14.4} fill="#3A4145" />
      <rect x={x + 1.4} y={y + 1.8} width={w - 2.8} height={h - 3.6} rx={13.6} fill={C.tag} />
      <rect x={398} y={-10} width={5} height={20} rx={2.5} fill="#000" />
      <rect x={MID - 90} y={-26} width={180} height={52} rx={5} fill="#000" />
      <rect x={MID - 89} y={-25} width={179} height={51} rx={4.4} fill={C.film} />
      {ARMS.map((d) => (
        <g key={d} fill="none" strokeLinejoin="round">
          <path d={d} transform="translate(.7 1)" stroke="rgba(60,40,20,0.35)" strokeWidth={3.4} />
          <path d={d} stroke={C.copper} strokeWidth={3.4} />
          {awake > 0 && <path d={d} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - awake} stroke={C.awake} strokeWidth={3.4} />}
        </g>
      ))}
      <rect x={BODY.x} y={BODY.y} width={BODY.w} height={BODY.h} rx={0.3} transform="translate(.6 .9)" fill="rgba(60,40,20,0.4)" />
      <rect x={BODY.x} y={BODY.y} width={BODY.w} height={BODY.h} rx={0.3} fill="#101214" />
      <text x={MID - 89} y={38} fontFamily={VOICE} fontWeight={500} fontSize={9.6} fill="#E8EAE6">{NAME}</text>
      <text x={MID + 90} y={37.4} textAnchor="end" fontFamily={MACHINE} fontWeight={400} fontSize={6.4} fill="#9AA3A0">no battery</text>
    </g>
  );
};
