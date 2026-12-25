import React from 'react';
import {lerp} from '../../src/engine/motion';
import {closed, downAt, FORK_TURN, homeAt, type Kind, knocked, type Part, PARTS, PIVOT, type Pose, poseOf, swing, trainTurn, WATCH} from './movement';
import {C} from './product';

// The watch, drawn from above, which is the one side from which a flat drawing is true. The light comes from the upper left and stays there: a
// wheel turns under it, so every sheen is turned back by as much as its part has turned.

const deg = Math.PI / 180;
const at = (r: number, a: number) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;

/** A toothed wheel with `arms` arms: the rim outside, the gaps between the arms cut out. */
export const gear = (teeth: number, r: number, deep: number, {arms = 0, hub = 0, rim = 0, arm = 0} = {}) => {
  const step = (2 * Math.PI) / teeth;
  let d = Array.from({length: teeth}, (_, i) => {
    const a = i * step;
    return `${i ? 'L' : 'M'}${at(r - deep, a - step * 0.3)}L${at(r, a - step * 0.14)}L${at(r, a + step * 0.14)}L${at(r - deep, a + step * 0.3)}`;
  }).join('') + 'Z';
  for (let i = 0; i < arms; i++) {
    const [a, b] = [(i * 2 * Math.PI) / arms, ((i + 1) * 2 * Math.PI) / arms];
    const [out, inn] = [Math.asin(arm / 2 / rim), Math.asin(arm / 2 / hub)];
    d += `M${at(rim, a + out)}A${rim} ${rim} 0 0 1 ${at(rim, b - out)}L${at(hub, b - inn)}A${hub} ${hub} 0 0 0 ${at(hub, a + inn)}Z`;
  }
  return d;
};
const spoked = (p: Part) => gear(p.teeth!, p.r!, 4.4, {arms: 5, hub: 14, rim: p.r! - 13, arm: 7});
/** The escape wheel: fifteen thin teeth that all lean the way it turns. */
const hooked = (teeth: number, r: number) =>
  Array.from({length: teeth}, (_, i) => {
    const a = (i * 2 * Math.PI) / teeth;
    return `${i ? 'L' : 'M'}${at(r * 0.72, a)}L${at(r, a + 0.2)}L${at(r * 0.97, a + 0.27)}L${at(r * 0.72, a + 0.2)}`;
  }).join('') + `ZM${at(r * 0.56, 0)}A${r * 0.56} ${r * 0.56} 0 1 0 ${at(r * 0.56, Math.PI)}A${r * 0.56} ${r * 0.56} 0 1 0 ${at(r * 0.56, 0)}Z`;
const spiral = (from: number, to: number, turns: number) =>
  Array.from({length: turns * 28 + 1}, (_, i) => `${i ? 'L' : 'M'}${at(lerp(from, to, i / (turns * 28)), (i / 28) * 2 * Math.PI)}`).join('');

type Metal = 'brass' | 'steel' | 'nickel' | 'plate' | 'blue';
const fill = (m: Metal) => `url(#sd-${m})`;
type Fill = typeof fill;
/** One sheen for each metal, laid across the frame and not across the part. */
export const Metals: React.FC = () => (
  <defs>
    {(['brass', 'steel', 'nickel', 'plate', 'blue'] as const).map((m) => (
      <linearGradient key={m} id={`sd-${m}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={C[m][0]} />
        <stop offset="0.45" stopColor={C[m][1]} />
        <stop offset="0.62" stopColor={C[m][0]} stopOpacity={1} />
        <stop offset="1" stopColor={C[m][2]} />
      </linearGradient>
    ))}
    {/* the stripes a finisher cuts into a bridge, and the small overlapping rounds on the plate under it */}
    <pattern id="sd-stripes" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
      <rect width="13" height="13" fill="#D3D5D5" />
      <rect width="6.5" height="13" fill="#E6E6E2" />
      <rect x="6.5" width="0.9" height="13" fill="#ABB0B4" />
    </pattern>
    <pattern id="sd-rounds" width="20" height="20" patternUnits="userSpaceOnUse">
      <rect width="20" height="20" fill="#757C83" />
      {[[0, 0], [20, 0], [0, 20], [20, 20], [10, 10]].map(([x, y]) => (
        <g key={`${x}-${y}`} fill="none">
          <circle cx={x} cy={y} r={11} fill="#828990" stroke="#646B72" strokeWidth={0.8} />
          <circle cx={x} cy={y} r={7} stroke="#959CA3" strokeWidth={0.8} />
          <circle cx={x} cy={y} r={3.5} stroke="#6C737A" strokeWidth={0.8} />
        </g>
      ))}
    </pattern>
  </defs>
);

/** A ruby in its gold setting, with the end of a pivot in it. */
const Jewel: React.FC<{x?: number; y?: number; r?: number; pivot?: boolean}> = ({x = 0, y = 0, r = 8, pivot = true}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r + 3.5} fill={fill('brass')} stroke={C.edge} strokeWidth={0.8} />
    <circle r={r} fill={C.ruby} />
    <path d={`M${at(r * 0.72, 190 * deg)}A${r * 0.72} ${r * 0.72} 0 0 1 ${at(r * 0.72, 290 * deg)}`} fill="none" stroke="#FFB3C2" strokeWidth={r * 0.2} strokeLinecap="round" />
    <circle r={r * 0.3} fill={pivot ? '#E8ECEF' : '#2A0610'} />
  </g>
);

const Bridge: React.FC<{d: string; w: number}> = ({d, w}) => (
  <g strokeLinecap="round" strokeLinejoin="round">
    {([[C.edge, w], ['#FFFFFF', w - 2.4], ['url(#sd-stripes)', w - 7]] as const).map(([ink, wide]) => (
      <path key={ink} d={d} stroke={ink} strokeWidth={wide} fill={closed(d) ? ink : 'none'} />
    ))}
  </g>
);
const Hole: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={9.5} fill="#5A6168" />
    <circle r={6} fill="#1A1D21" />
  </g>
);
/** The screw holes of a bridge or the plate, from the screws themselves. */
const holes = (x: number, y: number, ns: number[]) => PARTS.filter((p) => ns.includes(p.n)).map((p) => <Hole key={p.n} x={p.home[0] - x} y={p.home[1] - y} />);

const Balance: React.FC<{f: number; live: boolean}> = ({f, live}) => {
  const now = live ? swing(f) : 0;
  // the arms are the fastest thing in the film, so they have an open shutter of their own
  const turns = live && Math.abs(swing(f + 0.5) - now) > 4 ? [0, 1, 2, 3, 4, 5].map((k) => swing(f + k * 0.1)) : [now];
  const breath = 1 + now / 900;
  return (
    <>
      <circle r={74} fill="none" stroke={C.edge} strokeWidth={11.5} />
      <circle r={74} fill="none" stroke={fill('brass')} strokeWidth={9} />
      {turns.map((a, i) => (
        <g key={i} transform={`rotate(${a})`} opacity={turns.length > 1 ? 0.34 : 1}>
          <path d="M-70 -4L-12 -9L12 -9L70 -4L70 4L12 9L-12 9L-70 4Z" fill={C.brass[1]} stroke={C.edge} strokeWidth={0.9} />
          {Array.from({length: 14}, (_, k) => <rect key={k} x={77} y={-3.4} width={6} height={6.8} rx={1} fill={C.brass[k % 2 ? 1 : 0]} stroke={C.edge} strokeWidth={0.7} transform={`rotate(${(k * 360) / 14 + 13})`} />)}
        </g>
      ))}
      <path d={spiral(9, 40, 7)} fill="none" stroke={C.blue[1]} strokeWidth={1.5} transform={`rotate(${now * 0.25}) scale(${breath})`} />
      <circle r={7} fill={fill('steel')} stroke={C.edge} strokeWidth={0.8} />
    </>
  );
};

const DRAWN: Record<Kind, React.FC<{p: Part; f: number; live: boolean; fill: Fill}>> = {
  screw: ({fill}) => (
    <>
      <circle r={13} fill={C.blue[2]} />
      <circle r={12} fill={fill('blue')} />
      <rect x={-12.4} y={-2} width={24.8} height={4} fill="#0A1230" />
      <rect x={-12} y={1.3} width={24} height={0.8} fill="#8FB0FF" opacity={0.7} />
    </>
  ),
  cock: ({p}) => (
    <>
      <Bridge d={'d' in p.shape ? p.shape.d : ''} w={46} />
      {holes(p.home[0], p.home[1], [1])}
      <circle cx={56} cy={-30} r={17} fill={fill('steel')} stroke={C.edge} strokeWidth={1} />
      <Jewel x={56} y={-30} r={8.5} />
    </>
  ),
  balance: ({f, live}) => <Balance f={f} live={live} />,
  fork: ({f, live}) => (
    <g transform={`rotate(${FORK_TURN + (live ? knocked(f) : 0)})`}>
      <path d="M-2 -24L4 -24L7 -6L50 -3L58 -8L58 -3L53 0L58 3L58 8L50 3L7 6L4 24L-2 24L-6 0Z" fill={fill('steel')} stroke={C.edge} strokeWidth={1} strokeLinejoin="round" />
      {[-1, 1].map((s) => <rect key={s} x={-9} y={s * 21 - 3.5} width={10} height={7} fill={C.ruby} stroke="#4A0818" strokeWidth={0.7} />)}
      <circle r={4} fill="#E8ECEF" stroke={C.edge} strokeWidth={0.8} />
    </g>
  ),
  ratchet: ({fill}) => (
    <>
      <path d={gear(44, 44, 5)} fill={fill('steel')} stroke={C.edge} strokeWidth={0.9} />
      {[34, 28, 22].map((r) => <circle key={r} r={r} fill="none" stroke="#7D8791" strokeWidth={0.8} />)}
      <circle r={9} fill="#1A1D21" />
    </>
  ),
  crown: ({fill}) => (
    <>
      <path d={gear(30, 30, 5)} fill={fill('steel')} stroke={C.edge} strokeWidth={0.9} />
      <circle r={20} fill="none" stroke="#7D8791" strokeWidth={0.8} />
      <circle r={11} fill={fill('blue')} stroke={C.edge} strokeWidth={0.8} />
      <rect x={-11} y={-1.6} width={22} height={3.2} fill="#0A1230" />
    </>
  ),
  barrelBridge: ({p}) => (
    <>
      <Bridge d={'d' in p.shape ? p.shape.d : ''} w={16} />
      {holes(p.home[0], p.home[1], [5, 8, 9, 10])}
      <circle cx={PIVOT.crown[0] - p.home[0]} cy={PIVOT.crown[1] - p.home[1]} r={7} fill="#5A6168" />
    </>
  ),
  trainBridge: ({p}) => (
    <>
      <Bridge d={'d' in p.shape ? p.shape.d : ''} w={38} />
      {holes(p.home[0], p.home[1], [12, 13])}
      {([PIVOT.third, PIVOT.fourth, PIVOT.escape] as const).map(([x, y]) => <Jewel key={x} x={x - p.home[0]} y={y - p.home[1]} r={8} />)}
    </>
  ),
  escape: ({p, fill}) => (
    <>
      <path d={hooked(15, p.r!)} fill={fill('steel')} fillRule="evenodd" stroke={C.edge} strokeWidth={0.9} />
      <path d="M-20 -2L20 -2L20 2L-20 2ZM-2 -20L2 -20L2 20L-2 20Z" fill={C.steel[1]} stroke={C.edge} strokeWidth={0.5} />
      <circle r={5.5} fill={fill('steel')} stroke={C.edge} strokeWidth={0.8} />
    </>
  ),
  wheel: ({p, fill}) => (
    <>
      <path d={spoked(p)} fill={fill('brass')} fillRule="evenodd" stroke={C.edge} strokeWidth={0.9} />
      <path d={gear(10, 9.5, 3)} fill={fill('steel')} stroke={C.edge} strokeWidth={0.8} />
      <circle r={2.6} fill="#F4F6F8" stroke={C.edge} strokeWidth={0.6} />
    </>
  ),
  barrel: ({p, fill}) => (
    <>
      <path d={gear(p.teeth!, p.r!, 5)} fill={fill('brass')} stroke={C.edge} strokeWidth={0.9} />
      <circle r={70} fill={fill('brass')} stroke={C.edge} strokeWidth={1.2} />
      {[58, 44, 30].map((r) => <circle key={r} r={r} fill="none" stroke={C.brass[2]} strokeOpacity={0.45} strokeWidth={0.9} />)}
      <circle r={13} fill={fill('steel')} stroke={C.edge} strokeWidth={0.9} />
      <circle r={4.5} fill="#1A1D21" />
    </>
  ),
};

/** What lies on the mat throws a hard small shadow. What is carried throws a wide soft one, further away. */
const Shadow: React.FC<{p: Part; pose: Pose; turn: number}> = ({p, turn, pose: {x, y, high}}) => {
  const s = p.shape;
  const look = {stroke: '#0B0D12', opacity: 0.42 - 0.2 * high, style: high > 0.02 ? {filter: `blur(${(1 + 11 * high).toFixed(2)}px)`} : undefined};
  // light falls through a wheel
  const open = p.kind === 'wheel' ? spoked(p) : p.kind === 'escape' ? hooked(p.teeth!, p.r!) : null;
  return (
    <g transform={`translate(${x + 4 + 30 * high} ${y + 6 + 46 * high}) scale(${1 + 0.16 * high})`}>
      {open ? <path d={open} {...look} fill="#0B0D12" fillRule="evenodd" stroke="none" transform={`rotate(${turn})`} /> : p.kind === 'balance' ? <path d="M-74 0A74 74 0 1 0 74 0A74 74 0 1 0 -74 0" {...look} fill="none" strokeWidth={11} /> :
        'r' in s ? <circle r={s.r} {...look} fill="#0B0D12" stroke="none" /> : <path d={s.d} {...look} fill={closed(s.d) ? '#0B0D12' : 'none'} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};

const One: React.FC<{p: Part; pose: Pose; f: number}> = ({p, pose, f}) => {
  const home = f >= homeAt(p) || pose.high === 0 && f < downAt(p);
  const turn = pose.turn + (p.train ? trainTurn(Math.min(f, f < homeAt(p) ? downAt(p) : f), p.train) : 0);
  const Drawn = DRAWN[p.kind];
  return (
    <>
      <Shadow p={p} pose={pose} turn={turn} />
      <g transform={`translate(${pose.x} ${pose.y}) scale(${1 + 0.16 * pose.high}) rotate(${turn})`}>
        <defs>
          {(['brass', 'steel', 'blue'] as const).map((m) => <linearGradient key={m} id={`sd-${m}-${p.n}`} href={`#sd-${m}`} gradientTransform={`rotate(${-turn} 0.5 0.5)`} />)}
        </defs>
        <Drawn p={p} f={f} live={home} fill={(m) => `url(#sd-${m}-${p.n})`} />
      </g>
    </>
  );
};

/** The case, the plate, and every part on it or on its way. What is in the air is above what is not. */
export const Watch: React.FC<{f: number}> = ({f}) => {
  const all = PARTS.map((p) => ({p, pose: poseOf(p, f)})).sort((a, b) => Number(a.pose.high > 0.02) - Number(b.pose.high > 0.02) || b.p.n - a.p.n);
  const [x, y] = WATCH;
  return (
    <svg width={1} height={1} style={{position: 'absolute', overflow: 'visible'}}>
      <Metals />
      <g transform={`translate(${x} ${y})`}>
        <g transform="translate(9 14)" opacity={0.4} style={{filter: 'blur(9px)'}}>
          <circle r={262} fill="#0B0D12" />
          <rect x={-338} y={-26} width={90} height={52} rx={12} fill="#0B0D12" />
        </g>
        {/* the crown, and the bow that a chain goes through */}
        <path d="M-330 -34A46 46 0 1 0 -330 34" fill="none" stroke={C.edge} strokeWidth={15} />
        <path d="M-330 -34A46 46 0 1 0 -330 34" fill="none" stroke={C.steel[1]} strokeWidth={11} />
        <rect x={-290} y={-20} width={40} height={40} fill={fill('steel')} stroke={C.edge} strokeWidth={1.4} />
        <rect x={-334} y={-29} width={48} height={58} rx={7} fill={fill('steel')} stroke={C.edge} strokeWidth={1.4} />
        {[-20, -12, -4, 4, 12, 20].map((v) => <path key={v} d={`M-331 ${v}L-289 ${v}`} stroke="#59636D" strokeWidth={1.8} />)}
        <circle r={262} fill={fill('steel')} stroke={C.edge} strokeWidth={1.6} />
        <circle r={246} fill="none" stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={2} />
        <circle r={232} fill={fill('nickel')} stroke="#5A636C" strokeWidth={2} />
        <circle r={220} fill="#1D2126" />
        <circle r={215} fill="url(#sd-rounds)" stroke="#3B4148" strokeWidth={1.5} />
        {holes(0, 0, [1, 8, 9, 10, 12, 13])}
        <circle cx={PIVOT.barrel[0]} cy={PIVOT.barrel[1]} r={89} fill="#535A61" stroke="#3B4148" strokeWidth={1.4} />
        <circle cx={PIVOT.balance[0]} cy={PIVOT.balance[1]} r={88} fill="#535A61" stroke="#3B4148" strokeWidth={1.4} />
        {(['barrel', 'centre', 'third', 'fourth', 'escape', 'fork', 'balance'] as const).map((k) => <Jewel key={k} x={PIVOT[k][0]} y={PIVOT[k][1]} r={k === 'barrel' ? 11 : 7} pivot={false} />)}
      </g>
      {all.map(({p, pose}) => <One key={p.n} p={p} pose={pose} f={f} />)}
    </svg>
  );
};
