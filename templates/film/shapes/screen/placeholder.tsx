import React from 'react';
import {ease, lerp, rand, ramp} from '../../src/engine/motion';
import {along} from '../../src/engine/shapes';
import {line, type Point, pointAt, upTo, useStood, type WorldProps} from '../../src/engine/acts';
import {C, SAY, UI} from './product';

// PLACEHOLDER FILE. A made-up app that puts a day's stops in the right order, so that the film can be judged before the product is in it.
// Nothing here is real. When product.tsx no longer needs anything from this file, delete it: npm run check fails while it is here.
// What is worth keeping is how much there is to see: a real screen has this much on it, at every size.

type Kind = 'grid' | 'rings' | 'canals' | 'hills' | 'coast' | 'spokes' | 'old';
const TAU = Math.PI * 2;
/** Streets are straight lines in a square of 1 by 1; a town is what bends the square. */
const bend = (kind: Kind, W: number, H: number) => (u: number, v: number): Point => {
  if (kind === 'rings') return [W * 0.46 + Math.cos(u * TAU) * lerp(0.05, 0.95, v) * W, H * 0.52 + Math.sin(u * TAU) * lerp(0.05, 0.95, v) * W * (1 + 0.05 * Math.sin(u * TAU * 3))];
  if (kind === 'canals') return [W * 0.5 + Math.cos(Math.PI * lerp(-0.04, 1.04, u)) * lerp(0.1, 1.05, v) * W * 0.78, H * -0.02 + Math.sin(Math.PI * lerp(-0.04, 1.04, u)) * lerp(0.1, 1.05, v) * H];
  if (kind === 'spokes') return [W * 0.1 + Math.cos(lerp(-0.7, 1.9, u)) * lerp(0.04, 1.4, v) * W, H * 0.24 + Math.sin(lerp(-0.7, 1.9, u)) * lerp(0.04, 1.4, v) * W];
  const [x, y] = [lerp(-0.14, 1.14, u), lerp(-0.14, 1.14, v)];
  if (kind === 'hills') return [W * (x + 0.07 * Math.sin(y * 6 + 1)), H * (y + 0.09 * Math.sin(x * 7) + 0.03 * Math.sin(x * 15 + y * 4))];
  if (kind === 'old') return [W * (x + 0.045 * Math.sin(y * 13 + x * 5) + 0.03 * Math.sin(y * 29)), H * (y + 0.05 * Math.sin(x * 11 + y * 7) + 0.03 * Math.sin(x * 23))];
  const a = kind === 'coast' ? 0.34 : -0.2;
  const [cx, cy] = [(x - 0.5) * W, (y - 0.5) * H];
  return [W / 2 + (cx * Math.cos(a) - cy * Math.sin(a)) * 1.12, H / 2 + (cx * Math.sin(a) + cy * Math.cos(a)) * 1.12];
};

const quad = (at: (u: number, v: number) => Point, u0: number, v0: number, u1: number, v1: number, n: number) => {
  const side = (a: [number, number], b: [number, number]) => Array.from({length: n}, (_, i) => at(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)));
  return `${line([...side([u0, v0], [u1, v0]), ...side([u1, v0], [u1, v1]), ...side([u1, v1], [u0, v1]), ...side([u0, v1], [u0, v0])])}Z`;
};

export type Town = {w: number; h: number; blocks: string; lots: string; parks: string; trees: string; river: string; bridges: string; node: (i: number, j: number) => Point; sea?: string};
/** A whole town from a few numbers. The same numbers always give the same town. */
export const town = (kind: Kind, w: number, h: number, nu: number, nv: number, seed: number, wet?: (t: number) => Point): Town => {
  const at = bend(kind, w, h);
  const curved = kind === 'grid' || kind === 'coast' ? 1 : 4;
  const [blocks, lots, parks, trees]: string[][] = [[], [], [], []];
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const s = seed + i * 31 + j * 77;
      // every fourth street is a wide one
      const [l, r, t, b] = [i % 4 === 0 ? 0.13 : 0.06, i % 4 === 3 ? 0.13 : 0.06, j % 4 === 0 ? 0.15 : 0.07, j % 4 === 3 ? 0.15 : 0.07];
      const [u0, u1, v0, v1] = [(i + l) / nu, (i + 1 - r) / nu, (j + t) / nv, (j + 1 - b) / nv];
      if (rand(s) < 0.09) {
        parks.push(quad(at, u0, v0, u1, v1, curved));
        for (let k = 0; k < 9; k++) {
          const [x, y] = at(lerp(u0, u1, 0.1 + 0.8 * rand(s + k * 3.1)), lerp(v0, v1, 0.12 + 0.76 * rand(s + k * 5.7)));
          const q = (w / nu) * 0.05 * (0.7 + rand(s + k));
          trees.push(`M${(x - q).toFixed(1)} ${y.toFixed(1)}a${q.toFixed(1)} ${q.toFixed(1)} 0 1 0 ${(2 * q).toFixed(1)} 0a${q.toFixed(1)} ${q.toFixed(1)} 0 1 0 ${(-2 * q).toFixed(1)} 0`);
        }
        continue;
      }
      blocks.push(quad(at, u0, v0, u1, v1, curved));
      const [a, c] = [2 + Math.floor(rand(s + 1) * 3), 2];
      for (let x = 0; x < a; x++)
        for (let y = 0; y < c; y++) {
          if (rand(s + x * 7 + y * 13) < 0.12) continue;
          const deep = 0.1 + 0.3 * rand(s + x * 3 + y * 5);
          const [p0, p1] = [lerp(u0, u1, (x + 0.09) / a), lerp(u0, u1, (x + 0.93) / a)];
          const [q0, q1] = y === 0 ? [lerp(v0, v1, 0.07), lerp(v0, v1, 0.5 - deep * 0.5)] : [lerp(v0, v1, 0.5 + deep * 0.5), lerp(v0, v1, 0.93)];
          lots.push(quad(at, p0, q0, p1, q1, curved > 1 ? 2 : 1));
        }
    }
  const river = wet ? line(Array.from({length: 60}, (_, i) => wet(i / 59))) : '';
  const bridges = Array.from({length: Math.floor(nu / 4) + 1}, (_, i) => line(Array.from({length: 24}, (_q, k) => at((i * 4) / nu, k / 23)))).join('');
  return {w, h, blocks: blocks.join(''), lots: lots.join(''), parks: parks.join(''), trees: trees.join(''), river, bridges, node: (i, j) => at(i / nu, j / nv)};
};

export type Inks = {street: string; block: string; lot: string; park: string; tree: string; water: string};
const Streets: React.FC<{t: Town; ink: Inks; id: string; wide: number}> = ({t, ink, id, wide}) => (
  <>
    <rect x={-t.w * 0.3} y={-t.h * 0.3} width={t.w * 1.6} height={t.h * 1.6} fill={ink.street} />
    <path d={t.blocks} fill={ink.block} />
    <path d={t.lots} fill={ink.lot} />
    <path d={t.parks} fill={ink.park} />
    <path d={t.trees} fill={ink.tree} />
    {t.river && (
      <>
        <path d={t.river} fill="none" stroke={ink.street} strokeWidth={wide * 1.2} />
        <path d={t.river} fill="none" stroke={ink.water} strokeWidth={wide} />
        <clipPath id={id}><path d={t.river} fill="none" /></clipPath>
        <path d={t.bridges} fill="none" stroke={ink.street} strokeWidth={wide * 0.13} strokeDasharray="none" opacity={0.9} />
      </>
    )}
  </>
);

// ---------------------------------------------------------------- the screen's own town
const NIGHT: Inks = {street: '#33383D', block: '#1C2023', lot: '#272C30', park: '#16352B', tree: '#21503F', water: '#0F3350'};
export const MAP = {w: 3000, h: 1900};
const HOME_TOWN = town('hills', MAP.w, MAP.h, 24, 16, 5, (t) => [lerp(-400, 3600, t), 1270 + 170 * Math.sin(t * 6.4 + 0.2) - 500 * t]);
const walk = (nodes: [number, number][]): Point[] =>
  along(nodes.slice(1).flatMap(([i, j], q) => {
    const [a, b] = nodes[q];
    return Array.from({length: 24}, (_, k) => HOME_TOWN.node(lerp(a, i, k / 24), lerp(b, j, k / 24)));
  }).concat([HOME_TOWN.node(...nodes[nodes.length - 1])]), 480);
/** The day as it was written down, and the same stops in the order that is short. */
export const LONG = walk([[5, 11], [5, 4], [16, 4], [16, 6], [8, 6], [8, 9], [12, 9], [12, 11], [20, 11], [20, 6]]);
export const SHORT = walk([[5, 11], [5, 6], [8, 6], [8, 9], [12, 9], [12, 4], [16, 4], [16, 6], [20, 6]]);
/** How far along the long way a corner of the town is. */
const reached = (i: number, j: number) => {
  const [x, y] = HOME_TOWN.node(i, j);
  const far = LONG.map((p) => Math.hypot(p[0] - x, p[1] - y));
  return far.indexOf(Math.min(...far)) / (LONG.length - 1);
};
/** Where the stops are: in the town, along the long way, and in which order the short way takes them. */
export const STOPS = [
  {name: 'Mill Lane 4', what: 'two parcels', k: 0.0, was: '9:00', now: '9:00', to: 0},
  {name: 'Orchard Row 19', what: 'signature', k: reached(16, 4), was: '9:40', now: '9:58', to: 3},
  {name: 'Kestrel Street 7', what: 'before ten', k: reached(8, 6), was: '10:35', now: '9:22', to: 1},
  {name: 'Dock Road 112', what: 'ring twice', k: reached(12, 9), was: '11:10', now: '9:41', to: 2},
  {name: 'Long Acre 30', what: 'last one', k: 1, was: '11:41', now: '10:16', to: 4},
];
export const TOTAL = {was: 161, now: 76};
export const spoken = (min: number) => `${Math.floor(min / 60)} h ${String(Math.round(min % 60)).padStart(2, '0')}`;
const spot = (k: number) => LONG[Math.round(k * (LONG.length - 1))];

/** The map on the screen. `better` is how far the route has gone from the long way to the short one; `shown` is how many of
 * the stops after the first are on it. Their names are there until the line sets off. */
export const CityMap: React.FC<WorldProps & {better?: number; routed?: number; shown?: number}> = ({k, s, whole, better = 0, routed = 1, shown = 4}) => {
  const route = LONG.map((p, i): Point => {
    const late = 0.35 * (i / LONG.length);
    const t = ease.inOut(Math.min(1, Math.max(0, (better - late) / 0.65)));
    return [lerp(p[0], SHORT[i][0], t), lerp(p[1], SHORT[i][1], t)];
  });
  const w = 15 / s ** 0.55;
  return (
    <svg width={MAP.w} height={MAP.h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <Streets t={HOME_TOWN} ink={NIGHT} id="home" wide={150} />
      {k > 0 && routed > 0 && (
        <>
          <path d={line(upTo(route, k))} fill="none" stroke="#15171A" strokeWidth={w * 2} strokeLinejoin="round" strokeLinecap="round" />
          <path d={line(upTo(route, k))} fill="none" stroke={C.signal} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
        </>
      )}
      {STOPS.map((q, i) => {
        // a stop is a ring until the line gets to it
        const got = k <= 0 ? (i === 0 ? 1 : 0) : ramp(k, q.k - 0.012, q.k + 0.004, ease.linear);
        const [x, y] = spot(q.k);
        const here = i ? ramp(shown, i - 1, i, ease.arrive) : 1;
        if (here <= 0) return null;
        const r = here * (lerp(20, 30, whole) / s ** 0.6) * (1 + 0.5 * got * (1 - ramp(k, q.k + 0.004, q.k + 0.07, ease.linear)));
        return (
          <g key={q.name}>
            {k < 0.03 && shown > 0 && <text x={x + (x > MAP.w * 0.75 ? -52 : 52)} y={y + 28} textAnchor={x > MAP.w * 0.75 ? 'end' : 'start'} opacity={Math.min(1, i ? here : shown) * (1 - k / 0.03)} fontFamily={SAY} fontWeight={400} fontSize={96} fill={C.paint} stroke={C.asphalt} strokeWidth={14} paintOrder="stroke">{q.name}</text>}
            <circle cx={x} cy={y} r={r} fill={got > 0.5 ? C.signal : '#15171A'} stroke={got > 0.5 ? '#15171A' : C.paint} strokeWidth={r * 0.24} />
            {got > 0.5 && <text x={x} y={y + r * 0.46} textAnchor="middle" fontFamily={SAY} fontWeight={700} fontSize={r * 1.35} fill="#15171A">{lerp(i, q.to, better > 0.5 ? 1 : 0) + 1}</text>}
          </g>
        );
      })}
    </svg>
  );
};

const PANEL = 640;
const ROW = {y: 176, step: 133};
/** What stands round the map: the day, its stops, how long it takes. `better` re-orders it: a row that moves up pushes the other down. */
export const Panel: React.FC<{row: (i: number) => number; better: number; gone?: number}> = ({row, better, gone = 0}) => (
  <>
    <div style={{position: 'absolute', left: -gone * 900, top: 0, width: PANEL, height: 1080, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, background: C.asphalt, transform: `translateX(${(1 - row(0)) * -PANEL}px)`}} />
      <div style={{position: 'absolute', left: 48, top: 40, height: 116, overflow: 'hidden'}}>
        <div style={{font: `300 118px ${SAY}`, lineHeight: '116px', letterSpacing: '-0.02em', color: C.paint, transform: `translateY(${(1 - row(1)) * 118}px)`}}>Saturday</div>
      </div>
      {STOPS.map((q, i) => {
        const at = lerp(i, q.to, better);
        const up = q.to < i ? Math.sin(Math.PI * better) : 0;
        return (
          <div key={q.name} style={{position: 'absolute', left: 0, top: ROW.y + at * ROW.step, width: PANEL, height: ROW.step, zIndex: up > 0 ? 2 : 1, overflow: 'hidden'}}>
            <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - row(2 + i)) * ROW.step}px)`, background: up > 0 ? C.signal : C.asphalt, color: up > 0 ? C.asphalt : C.paint}}>
              <div style={{position: 'absolute', left: 48, right: 48, top: 0, height: 2, background: '#3A4045'}} />
              <div style={{position: 'absolute', left: 48, top: 22, font: `400 54px ${SAY}`, lineHeight: '54px', letterSpacing: '-0.005em'}}>{q.name}</div>
              <div style={{position: 'absolute', left: 48, top: 80, font: `400 27px ${UI}`, lineHeight: '32px', opacity: 0.72}}>{q.what}</div>
              <div style={{position: 'absolute', right: 48, top: 24, font: `300 82px ${SAY}`, lineHeight: '82px', fontVariantNumeric: 'tabular-nums'}}>{better > 0.5 ? q.now : q.was}</div>
            </div>
          </div>
        );
      })}
    </div>
    <div style={{position: 'absolute', left: 0, top: 860 + gone * 260, width: 1920, height: 220, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, background: C.signal, color: C.asphalt, transform: `translateY(${(1 - row(4)) * 220}px)`}}>
        <div style={{position: 'absolute', left: 48, top: 18, font: `300 190px ${SAY}`, lineHeight: '190px', letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums'}}>{spoken(lerp(TOTAL.was, TOTAL.now, better))}</div>
        <div style={{position: 'absolute', left: 700, top: 116, font: `400 64px ${SAY}`, lineHeight: '64px'}}>{better > 0.5 ? 'five stops, the short way round' : 'five stops, as they came in'}</div>
      </div>
    </div>
  </>
);

/** The clock on the end of the line. */
export const Clock: React.FC<{at: Point; k: number; whole: number}> = ({at, k, whole}) => {
  const min = 9 * 60 + k * TOTAL.was;
  if (k <= 0 || whole > 0.5) return null;
  return (
    <div style={{position: 'absolute', left: at[0] + 64, top: at[1] - 110, clipPath: `inset(-10% ${whole * 220}% -10% -5%)`, font: `300 210px ${SAY}`, lineHeight: '190px', letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', color: C.paint, textShadow: '0 0 30px #15171A, 0 0 8px #15171A', whiteSpace: 'nowrap'}}>
      {Math.floor(min / 60)}:{String(Math.floor(min % 60)).padStart(2, '0')}
    </div>
  );
};

/** The app's one key, drawn 760 wide. Its side is seen until it goes down. */
export const PlanKey: React.FC<{down: number; pressed: number}> = ({down}) => {
  const y = 54 * down;
  return (
    <svg width={760} height={760} viewBox="0 0 760 760" style={{overflow: 'visible'}}>
      <rect x={0} y={60} width={760} height={700} rx={44} fill="#A87400" />
      <g transform={`translate(0 ${y})`}>
        <rect x={0} y={0} width={760} height={700} rx={44} fill={C.signal} />
        <rect x={26} y={26} width={708} height={648} rx={26} fill="none" stroke="#FFDD7A" strokeWidth={5} />
        <path d="M150 258V170H330V330H590V214" fill="none" stroke={C.asphalt} strokeWidth={26} strokeLinejoin="round" />
        <circle cx={150} cy={270} r={34} fill={C.signal} stroke={C.asphalt} strokeWidth={24} />
        <circle cx={590} cy={196} r={46} fill={C.asphalt} />
        <text x={380} y={614} textAnchor="middle" fontFamily={SAY} fontWeight={400} fontSize={300} letterSpacing={-6} fill={C.asphalt}>Plan</text>
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------- other towns, as sheets that hang on the line
const river = (a: number, b: number, c: number) => (t: number): Point => [lerp(-40, 800, t), a * 760 + b * 760 * Math.sin(t * c)];
const SHEETS: {name: string; t: Town; ink: Inks; way: [number, number][]}[] = [
  {name: 'Gridley', t: town('grid', 760, 760, 13, 13, 2, river(0.2, 0.05, 4)), ink: {street: '#F4F0E4', block: '#E2DACA', lot: '#C9BDA6', park: '#A8C79A', tree: '#7FA873', water: '#8FBFD9'}, way: [[3, 9], [7, 9], [7, 5], [10, 5]]},
  {name: 'Ringstead', t: town('rings', 760, 760, 22, 9, 8), ink: {street: '#FBE9E2', block: '#F3C9B8', lot: '#E39A80', park: '#7FAE8E', tree: '#5C8F70', water: '#7FB3C8'}, way: [[13, 5], [17, 5], [17, 3], [21, 3]]},
  {name: 'Halfmoon', t: town('canals', 760, 760, 20, 9, 4), ink: {street: '#5FA6C9', block: '#EAF1EC', lot: '#C2D3CC', park: '#9CC59A', tree: '#6FA071', water: '#5FA6C9'}, way: [[4, 6], [9, 6], [9, 3], [14, 3]]},
  {name: 'Upper Fold', t: town('hills', 760, 760, 13, 13, 21, river(0.82, 0.08, 5)), ink: {street: '#1B3B33', block: '#2A5648', lot: '#3B7560', park: '#5F9D6E', tree: '#87BD86', water: '#9FD0D8'}, way: [[3, 4], [6, 4], [6, 8], [10, 8]]},
  {name: 'Fan Bay', t: town('spokes', 760, 760, 14, 10, 12, river(0.08, 0.03, 6)), ink: {street: '#FFF3D0', block: '#FFD98C', lot: '#F0B24E', park: '#9CB86A', tree: '#76974A', water: '#3F8FB8'}, way: [[4, 3], [9, 3], [9, 6], [7, 6]]},
  {name: 'Old Wend', t: town('old', 760, 760, 15, 15, 33, river(0.55, 0.12, 3.6)), ink: {street: '#EDE7F2', block: '#CFC3DD', lot: '#A892C2', park: '#8DB59B', tree: '#6B967B', water: '#5D86C4'}, way: [[3, 11], [6, 11], [6, 5], [11, 5]]},
];

/** A town printed on a sheet, 760 square, folded once and once again. Its short way is drawn once it is in its place. */
export const Sheet: React.FC<{i: number}> = ({i}) => {
  const {name, t, ink, way} = SHEETS[i];
  const k = ramp(useStood(), 1, 30, ease.inOut);
  const pts = along(way.slice(1).flatMap(([a, b], q) => Array.from({length: 10}, (_, k) => t.node(lerp(way[q][0], a, k / 10), lerp(way[q][1], b, k / 10)))).concat([t.node(...way[way.length - 1])]), 80);
  return (
    <svg width={760} height={760} viewBox="0 0 760 760" style={{overflow: 'hidden', display: 'block'}}>
      <Streets t={t} ink={ink} id={`sheet${i}`} wide={64} />
      <path d={line(upTo(pts, k))} fill="none" stroke="#15171A" strokeWidth={17} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={pts[0][0]} cy={pts[0][1]} r={19} fill="#F4F0E4" stroke="#15171A" strokeWidth={11} />
      <circle cx={pointAt(pts, k)[0]} cy={pointAt(pts, k)[1]} r={23} fill="#15171A" />
      <path d="M190 0V760M570 0V760" stroke="#000" strokeOpacity={0.1} strokeWidth={2} />
      <path d="M380 0V760M0 380H760" stroke="#000" strokeOpacity={0.16} strokeWidth={3} />
      <rect x={380} y={0} width={190} height={380} fill="#fff" opacity={0.05} />
      <rect x={0} y={380} width={380} height={380} fill="#000" opacity={0.035} />
      <rect x={0} y={640} width={760} height={120} fill={C.paint} />
      <text x={30} y={733} fontFamily={SAY} fontWeight={400} fontSize={104} letterSpacing={-1} fill={C.asphalt}>{name}</text>
    </svg>
  );
};
export const SHEET_COUNT = SHEETS.length;
