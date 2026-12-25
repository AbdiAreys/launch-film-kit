// What people travel with, seen from above, each in its own units: 900 x 580, lying with its handle ahead. Drawn whole, with ribs, zips and labels,
// because in the hall there are thirty of them and each has to be a bag somebody owns.
import React from 'react';
import {rand} from '../../src/engine/motion';
import {C, fall, MACHINE} from './look';
import {LABEL} from './plan';

const Rib: React.FC<{d: string; dark: string; light: string}> = ({d, dark, light}) => (
  <>
    <path d={d} transform="translate(0 6)" stroke={light} strokeWidth={7} strokeLinecap="round" fill="none" />
    <path d={d} stroke={dark} strokeWidth={8} strokeLinecap="round" fill="none" />
  </>
);
const Wheels: React.FC = () => <>{[-200, 200].map((y) => <rect key={y} x={-478} y={y - 34} width={50} height={68} rx={14} fill="#0D0F10" />)}</>;
const Handle: React.FC = () => (
  <>
    <rect x={438} y={-104} width={52} height={208} rx={22} fill="#0D0F10" />
    <rect x={446} y={-70} width={26} height={140} rx={12} fill="#2B3033" />
  </>
);
const Shell: React.FC<{color: string; dark: string; light: string; children?: React.ReactNode}> = ({color, dark, light, children}) => (
  <>
    <Wheels />
    <Handle />
    <rect x={-450} y={-290} width={900} height={580} rx={84} fill={dark} />
    <rect x={-450} y={-290} width={892} height={568} rx={80} fill={light} />
    <rect x={-440} y={-279} width={882} height={559} rx={74} fill={color} />
    {children}
    {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => (
      <path key={`${x}${y}`} d={`M${x * 446} ${y * 150}V${y * 206}Q${x * 446} ${y * 286} ${x * 366} ${y * 286}H${x * 310}Q${x * 372} ${y * 222} ${x * 446} ${y * 150}Z`} fill={dark} />
    ))}
  </>
);

// the tear, up one side and down the other
const UP = 'L430 40L440 22L427 8L438 -12L428 -30L437 -56';
const DOWN = 'L428 -30L438 -12L427 8L440 22L430 40L430 56';

/** The paper label every bag gets at the desk. `torn` leaves the stub that stays at the handle. */
export const Label: React.FC<{code: string; flight: string; torn?: 'gone' | 'stub'}> = ({code, flight, torn}) => {
  const {x, w} = LABEL;
  const paper = torn === 'stub' ? `M437 -56H${x + w}V56H430${UP}Z` : torn === 'gone' ? `M${x} -56H437${DOWN}H${x}Z` : `M${x} -56H${x + w}V56H${x}Z`;
  return (
    <>
      <path d={paper} transform={fall(torn === 'stub' ? 8 : 16)} fill={C.shade} />
      <path d={paper} fill="#FBFAF4" />
      {torn !== 'stub' && (
        <>
          <text x={x + 18} y={35} fontFamily={MACHINE} fontWeight={600} fontSize={98} letterSpacing={-2} fill="#111">{code}</text>
          {Array.from({length: 22}, (_, i) => <rect key={i} x={x + 218 + i * 6.4} y={-40} width={rand(i + 3) > 0.5 ? 4.4 : 2.2} height={52} fill="#111" />)}
          <text x={x + 218} y={40} fontFamily={MACHINE} fontWeight={500} fontSize={22} fill="#111">{flight}</text>
        </>
      )}
    </>
  );
};

/** The case of the film. In the middle its shell is smooth, and that is where its tag lies and where its maker, or we, can write. */
export const Case: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <g>
    <rect x={-450} y={-290} width={900} height={580} rx={84} transform={fall(44)} fill={C.shade} />
    <Shell color={C.case} dark={C.caseDark} light={C.caseLight}>
      {[-250, -208, -166, 142, 184, 226].map((y) => <Rib key={y} d={`M-${Math.abs(y) > 240 ? 350 : 396} ${y}H${Math.abs(y) > 240 ? 350 : 396}`} dark={C.caseDark} light={C.caseLight} />)}
    </Shell>
    {children}
  </g>
);

const SHELLS = [['#E2432D', '#A32716', '#F4735E'], ['#23408E', '#142660', '#4A69BD'], ['#F1A7BC', '#C8718B', '#FBCBD8'], ['#ECE9DF', '#B9B4A4', '#FFFFFF'], ['#7CC4AE', '#4A917C', '#A9E0CF'], ['#8C2F5B', '#5D1A39', '#B4557F']];
/** Any other bag: `id` decides what it is. */
export const Luggage: React.FC<{id: number; code: string}> = ({id, code}) => {
  const r = (n: number) => rand(id * 5.13 + n);
  const kind = Math.floor(r(1) * 5);
  const [color, dark, light] = SHELLS[Math.floor(r(2) * SHELLS.length)];
  const label = <g transform={`translate(${-20 * r(5)} ${-70 + 140 * r(4)}) rotate(${-5 + 10 * r(6)} 440 0)`}><Label code={code} flight="LT 207" /></g>;
  if (kind === 3) {
    // a guitar case: two bouts nearly the same, square shoulders, a wide neck and a wider head. Always leather, because a pale one is a skittle
    const half = 'C-440 -170 -390 -222 -290 -222C-210 -222 -190 -172 -120 -172C-60 -172 -50 -200 20 -200C80 -200 92 -170 96 -92H318L336 -122H430Q452 -122 452 -100V0';
    const back = 'V100Q452 122 430 122H336L318 92H96C92 170 80 200 20 200C-50 200 -60 172 -120 172C-190 172 -210 222 -290 222C-390 222 -440 170 -440 0Z';
    const [skin, rim] = [['#A8682F', '#5A3216'], ['#7A2A22', '#451410'], ['#C79A5B', '#7D5626']][Math.floor(r(2) * 3)];
    const body = `M-440 0${half}${back}`;
    return (
      <g>
        <path d={body} transform={fall(40)} fill={C.shade} />
        <path d={body} fill={rim} />
        <path d={body} transform="translate(-3 -6) scale(.975)" fill={skin} />
        <path d={body} transform="translate(-6 -4) scale(.86)" fill="none" stroke="#EBC591" strokeWidth={8} strokeDasharray="22 14" />
        {[[-318, 172], [-6, 148], [200, 42], [366, 72]].map(([x, y]) => <rect key={x} x={x} y={y} width={56} height={34} rx={6} fill="#F0D9A0" />)}
        <g transform="translate(-30 0) scale(.9)">{label}</g>
      </g>
    );
  }
  if (kind === 4)
    return (
      <g>
        <rect x={-380} y={-270} width={760} height={540} rx={6} transform={fall(52)} fill={C.shade} />
        <rect x={-380} y={-270} width={760} height={540} rx={6} fill="#A97C46" />
        <rect x={-380} y={-270} width={752} height={532} rx={6} fill="#CFA268" />
        <rect x={-380} y={-44} width={752} height={88} fill="#E9D6AE" />
        <path d="M-380 0H372" stroke="#B98E55" strokeWidth={4} />
        <path d="M-290 160V110M-310 130L-290 104L-270 130M-230 160V110M-250 130L-230 104L-210 130M-320 178H-200" stroke="#5B3E1B" strokeWidth={9} fill="none" />
        <g transform="translate(-60 -120)"><Label code={code} flight="LT 207" /></g>
      </g>
    );
  if (kind === 2)
    return (
      <g>
        <rect x={-440} y={-220} width={880} height={440} rx={150} transform={fall(48)} fill={C.shade} />
        <rect x={-440} y={-220} width={880} height={440} rx={150} fill={dark} />
        <rect x={-440} y={-220} width={866} height={424} rx={146} fill={color} />
        <path d="M-360 0H350" stroke={dark} strokeWidth={12} />
        <path d="M-360 -7H350" stroke={light} strokeWidth={4} />
        {[-190, 190].map((x) => <path key={x} d={`M${x - 26} -216V210M${x + 26} -216V210`} stroke="#16181A" strokeWidth={24} />)}
        <path d="M-164 -96C-60 -170 60 -170 164 -96" stroke="#16181A" strokeWidth={26} fill="none" />
        {label}
      </g>
    );
  return (
    <g>
      <rect x={-450} y={-290} width={900} height={580} rx={84} transform={fall(44)} fill={C.shade} />
      <Shell color={color} dark={dark} light={light}>
        {kind === 0
          ? [-300, -200, -100, 0, 100, 200, 300].map((x) => <Rib key={x} d={`M${x} -230V230`} dark={dark} light={light} />)
          : [-210, -140, -70, 0, 70, 140, 210].map((y) => <Rib key={y} d={`M-390 ${y}H390`} dark={dark} light={light} />)}
      </Shell>
      {label}
    </g>
  );
};
