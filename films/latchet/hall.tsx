// The plan as two things. `Wiring` is the chip: gold on green, and what moves in it are pulses. `Hall` is the baggage hall: the same paths are belts, the
// same places in them are bags, the same letters are paint. The film lays the second over the first inside a circle that grows, and because the ground is
// one colour the only thing anybody sees is gold turning into rubber and steel.
import React from 'react';
import {ease, ramp} from '../../src/engine/motion';
import type {View} from '../../src/engine/place';
import {Case, Label, Luggage} from './bags';
import {C, fall, VOICE} from './look';
import {type Bag, CASE, FORK, gone, HALL, MEMORY, pathOf, type Route, ROUTES, SPEED, WALL, wheels} from './plan';
import {Tag} from './tag';
import {T} from './timing';
import {CODE, FLIGHT, SAYS} from './words';

const ALL = Object.keys(ROUTES) as Route[];
const PATHS = ALL.map((r) => pathOf(r));
const Tracks: React.FC<{stroke: string; wide: number; dash?: string; move?: (r: Route) => number}> = ({stroke, wide, dash, move}) => (
  <>{ALL.map((r, i) => <path key={r} d={PATHS[i]} stroke={stroke} strokeWidth={wide} strokeDasharray={dash} strokeDashoffset={move?.(r)} strokeLinejoin="round" fill="none" />)}</>
);

const GLYPHS: Record<string, string[]> = {
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
};
/** The same letters as paint: one shape, so that no seam shows between two cells. */
const PAINTED = CODE.split('').flatMap((ch, n) => GLYPHS[ch].flatMap((row, r) => row.split('').map((bit, c) => (bit === '1' ? `M${MEMORY.x + (n * 6 + c) * MEMORY.cell} ${MEMORY.y + r * MEMORY.cell}h${MEMORY.cell + 2}v${MEMORY.cell + 2}h${-MEMORY.cell - 2}Z` : '')))).join('');

/** The memory: a field of cells, and the ones that are set spell the place. `lit` lights them letter by letter. */
const Cells: React.FC<{lit: (letter: number) => number}> = ({lit}) => {
  const {x, y, cell} = MEMORY;
  return (
    <>
      {CODE.split('').flatMap((ch, n) => GLYPHS[ch].flatMap((row, r) => row.split('').map((bit, c) => {
        const on = bit === '1' ? lit(n) : 0;
        return (
          <g key={`${n}${r}${c}`} transform={`translate(${x + (n * 6 + c) * cell} ${y + r * cell})`}>
            <rect x={5} y={5} width={cell - 10} height={cell - 10} fill="#0A3C38" />
            {on > 0 && <rect x={5} y={5} width={cell - 10} height={cell - 10} fill="#FFF3D6" opacity={on} />}
          </g>
        );
      })))}
    </>
  );
};

/** Fine work between the wires. On the floor of the hall the same lines are the gratings of the drains. */
const COMBS: [number, number, number, number][] = [[2560, 230, 900, 120], [300, 780, 620, 210], [180, 1600, 380, 300], [1000, 3020, 520, 170], [2380, 2420, 420, 220], [3300, 1760, 420, 190], [2700, 3540, 900, 150], [500, 3520, 700, 140]];
const Combs: React.FC<{color: string; wide: number}> = ({color, wide}) => (
  <>{COMBS.map(([x, y, w, h]) => <path key={`${x}${y}`} d={Array.from({length: Math.floor(w / 40)}, (_, i) => `M${x + i * 40} ${y}V${y + h}`).join('')} stroke={color} strokeWidth={wide} />)}</>
);

/** Words that are part of the ground: metal on the chip, paint on the floor. They do not arrive, the place they are on does. */
const Printed: React.FC<{x: number; y: number; size: number; fill: string; children: string}> = ({x, y, size, fill, children}) => (
  <text x={x} y={y} fontFamily={VOICE} fontWeight={500} fontSize={size} letterSpacing={-0.01 * size} fill={fill}>{children}</text>
);

const Outside: React.FC<{from: number; to: number; ends: number[]}> = ({from, to, ends}) => (
  <>
    <rect x={from} y={-800} width={to - from} height={6000} fill="#101214" />
    {[[C.gold, 84], ['#F0C98C', 10]].map(([stroke, wide]) => <path key={stroke} d={ends.map((y) => `M${from} ${y}H${to}`).join('')} stroke={`${stroke}`} strokeWidth={wide} />)}
  </>
);

export const Wiring: React.FC<{f: number; lit: (letter: number) => number; list: Bag[]}> = ({f, lit, list}) => (
  <>
    <rect x={0} y={0} width={HALL} height={HALL} fill={C.floor} />
    <Combs color="#9C7A48" wide={10} />
    <Tracks stroke="#083631" wide={150} />
    <Tracks stroke={C.gold} wide={84} />
    <Tracks stroke="#F0C98C" wide={10} />
    {/* on both sides they go on to the copper, over the black body */}
    <Outside from={-3100} to={4} ends={[500, 1250, 2200, 2750, 3900]} />
    <Outside from={HALL - 4} to={5200} ends={[500, 800, 1500, 2200, 2700, 3300, 3900]} />
    <path d={`M${WALL.x + 40} 0V${HALL}`} stroke={C.gold} strokeWidth={22} />
    <Cells lit={lit} />
    <Printed x={150} y={2545} size={196} fill={C.gold}>{SAYS.chip}</Printed>
    {list.map((b) => <rect key={b.id} x={-46} y={-26} width={92} height={52} fill={b.hero ? C.case : '#FFF3D6'} transform={`translate(${b.x} ${b.y}) rotate(${b.turn}) scale(${b.hero ? 1.7 : 1})`} opacity={ramp(f, T.dive, T.dive + 10, ease.linear)} />)}
  </>
);

const Fork: React.FC<{k: number}> = ({k}) => (
  <g transform={`translate(${FORK[0]} ${FORK[1]})`}>
    <rect x={-118} y={-118} width={236} height={236} fill="#3A4145" />
    {Array.from({length: 25}, (_, i) => (
      <g key={i} transform={`translate(${-92 + 46 * (i % 5)} ${-92 + 46 * Math.floor(i / 5)}) rotate(${-45 * k})`}>
        <rect x={-19} y={-9} width={38} height={18} rx={8} fill={C.belt} />
        <rect x={-19} y={-9} width={38} height={7} rx={3.5} fill={C.steel} />
      </g>
    ))}
  </g>
);

/** The floor of arrivals: painted tiles, eight to the width of a belt and a half. */
const Tiles: React.FC<{id: string}> = ({id}) => (
  <>
    <defs>
      <pattern id={id} width={260} height={260} patternUnits="userSpaceOnUse">
        <rect width={260} height={260} fill={C.tile} />
        {[[0, 0], [260, 0], [0, 260], [260, 260]].map(([x, y]) => <g key={`${x} ${y}`}><circle cx={x} cy={y} r={112} fill={C.blue} /><circle cx={x} cy={y} r={78} fill={C.tile} /><circle cx={x} cy={y} r={44} fill={C.sky} /></g>)}
        <path d="M130 62Q142 118 198 130Q142 142 130 198Q118 142 62 130Q118 118 130 62Z" fill={C.blue} />
        <path d="M130 0V260M0 130H260" stroke="#D5D6CF" strokeWidth={3} />
      </pattern>
    </defs>
    <rect x={WALL.x + WALL.w} y={-600} width={6400} height={5000} fill={`url(#${id})`} />
  </>
);

const PLATE = 'M-30 -146Q52 0 -30 146H112Q194 0 112 -146Z';
/** The carousel: rubber plates that lie over each other like scales, and go at the speed of what is on them. */
const Carousel: React.FC<{f: number; from: number; to: number}> = ({f, from, to}) => {
  const x0 = WALL.x + WALL.w;
  const roll = gone(f) % 284;
  return (
    <>
      <rect x={x0} y={1500 - 176} width={5600} height={352} transform={fall(60)} fill={C.shade} />
      <rect x={x0} y={1500 - 184} width={5600} height={368} fill={C.steelDark} />
      <rect x={x0} y={1500 - 184} width={5600} height={350} fill={C.steel} />
      <rect x={x0} y={1500 - 150} width={5600} height={300} fill="#0D0F10" />
      {/* they come out from under the wall */}
      <svg x={x0 - 60} y={1300} width={5660} height={400} viewBox={`${x0 - 60} 1300 5660 400`} overflow="hidden">
      {Array.from({length: 44}, (_, i) => 43 - i).map((i) => {
        const x = x0 - 284 + roll + i * 142;
        return x < from - 300 || x > to + 300 ? null : <g key={i} transform={`translate(${x} 1500)`}><path d={PLATE} fill={i % 2 ? '#1E2225' : '#24292C'} /><path d="M112 -146Q194 0 112 146" stroke="#4A5357" strokeWidth={5} fill="none" /></g>;
      })}
      </svg>
    </>
  );
};

/** Strips of rubber in the doorway, pushed out by whatever comes through. */
const Curtain: React.FC<{list: Bag[]}> = ({list}) => (
  <>
    {Array.from({length: 9}, (_, i) => {
      const y = 1500 - 118 + i * 26.5;
      const push = Math.max(0, ...list.filter((b) => Math.abs(b.y - 1500) < 60 && Math.abs(y + 13 - 1500) < 100).map((b) => ramp(b.x + 135, WALL.x + 20, WALL.x + 150, ease.linear) * (1 - ramp(b.x - 135, WALL.x + 40, WALL.x + 130, ease.out))));
      return <rect key={i} x={WALL.x + WALL.w - 6} y={y} width={26 + 96 * push} height={24} rx={5} fill={i % 2 ? '#101416' : '#23292C'} />;
    })}
  </>
);

export const Hall: React.FC<{f: number; view: View; list: Bag[]; id: string; onCase?: React.ReactNode}> = ({f, view, list, id, onCase}) => {
  const [from, to] = [view.x - 960 / view.z, view.x + 960 / view.z];
  const [top, foot] = [view.y - 540 / view.z, view.y + 540 / view.z];
  const seen = list.filter((b) => b.hero || (b.x > from - 200 && b.x < to + 200 && b.y > top - 200 && b.y < foot + 200));
  const near = from > WALL.x + 400; // only the carousel is left in the frame
  return (
    <>
      <rect x={-3200} y={-1600} width={WALL.x + 3300} height={7600} fill={C.floor} />
      <Tiles id={id} />
      {!near && (
        <>
          <Tracks stroke={C.safety} wide={372} />
          <Tracks stroke={C.floor} wide={348} />
          <Combs color={C.grate} wide={18} />
          <path d={PAINTED} fill={C.paint} />
          <Printed x={690} y={1800} size={158} fill={C.paint}>{SAYS.hall}</Printed>
          <g transform={fall(56)}><Tracks stroke={C.shade} wide={276} /></g>
          <Tracks stroke={C.steelDark} wide={276} />
          <g transform="translate(-3 -5)"><Tracks stroke={C.steel} wide={264} /></g>
          <Tracks stroke={C.belt} wide={240} />
          <Tracks stroke={C.rib} wide={232} dash="5 35" move={(r) => -(r === 'back' ? 31 : r === 'join' ? 20 : r === 'foot' ? 27 : r === 'last' ? 22 : SPEED) * f} />
          {/* the straight belt again, so that the ribs of the ones that leave it stop at its edge */}
          <path d={pathOf('on')} stroke={C.belt} strokeWidth={240} />
          <path d={pathOf('on')} stroke={C.rib} strokeWidth={232} strokeDasharray="5 35" strokeDashoffset={-SPEED * f} />
          <Fork k={wheels(f)} />
        </>
      )}
      <Carousel f={f} from={from} to={to} />
      {seen.map((b) => (
        <g key={b.id} transform={`translate(${b.x} ${b.y}) rotate(${b.turn}) scale(${CASE})`}>
          {b.hero ? <Case><Tag awake={0} /><Label code={CODE} flight={FLIGHT} torn="stub" />{onCase}</Case> : <Luggage id={b.id} code={b.code} />}
        </g>
      ))}
      {!near && (
        <>
          <Curtain list={seen} />
          <rect x={WALL.x} y={-1600} width={WALL.w} height={7600} transform={fall(70)} fill={C.shade} />
          <rect x={WALL.x} y={-1600} width={WALL.w} height={7600} fill={C.wall} />
          <rect x={WALL.x} y={-1600} width={10} height={7600} fill={C.safety} />
        </>
      )}
    </>
  );
};
