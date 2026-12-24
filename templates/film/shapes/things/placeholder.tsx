import React from 'react';
import {ease, lerp, rand, ramp} from '../../src/engine/motion';
import {along} from '../../src/engine/shapes';
import {line, type Point, upTo, type WorldProps} from '../../src/engine/acts';
import {C} from './product';

// PLACEHOLDER FILE. Made-up plates from a made-up pottery, so that the film can be judged before the product is in it. Nothing here is
// real. When product.tsx no longer needs anything from this file, delete it: npm run check fails while it is here. Photographs of the
// real things, cut out and seen from the same side, go in the same places: npm run photos.

const TAU = Math.PI * 2;
const at = (r: number, a: number): Point => [500 + r * Math.cos(a), 500 + r * Math.sin(a)];
const go = (p: Point) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
/** One stroke of a brush: thin where it starts, full, and thin again. */
const leaf = (r0: number, r1: number, a: number, wide: number, lean = 0) => {
  const m = (r0 + r1) / 2;
  return `M${go(at(r0, a))}Q${go(at(m, a + wide + lean))} ${go(at(r1, a + lean))}Q${go(at(m, a - wide + lean))} ${go(at(r0, a))}Z`;
};
const round = (n: number, f: (a: number, i: number) => string) => Array.from({length: n}, (_, i) => f((i / n) * TAU - Math.PI / 2, i)).join('');
const dot = (p: Point, r: number) => `M${(p[0] - r).toFixed(1)} ${p[1].toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
/** A ring painted by hand on a turning wheel: it is never quite even. */
const ring = (r: number, w: number, seed: number) => {
  const wob = (a: number) => Math.sin(a * 3 + seed) * w * 0.1 + Math.sin(a * 7 + seed * 2) * w * 0.06;
  const a = Array.from({length: 73}, (_, i) => at(r + w / 2 + wob((i / 72) * TAU), (i / 72) * TAU));
  const b = Array.from({length: 73}, (_, i) => at(r - w / 2 + wob((i / 72) * TAU + 1), (-i / 72) * TAU));
  return `${line(a)}Z${line(b)}Z`;
};
/** A wavy ring, `d` out of `r`. */
const wavy = (r: number, k: number, d: number, dir: 1 | -1) =>
  Array.from({length: 181}, (_, i) => {
    const a = ((dir * i) / 180) * TAU;
    return at(r + d + Math.sin(a * 14 + k * 1.3) * 17, a);
  });
const check = (k: number) =>
  round(28, (a, i) => {
    const [r0, r1, w] = [205 + k * 50, 255 + k * 50, TAU / 28];
    return (i + k) % 2 ? `M${go(at(r0, a))}L${go(at(r1, a))}L${go(at(r1, a + w))}L${go(at(r0, a + w))}Z` : '';
  });

type Plate = {glaze: string; rim: string; paint: [string, string][]};
export const PLATES: Plate[] = [
  // cobalt leaves on white
  {glaze: '#F4EFE3', rim: '#1C3FAE', paint: [['#1C3FAE', round(24, (a) => leaf(232, 455, a, 0.075, 0.12)) + ring(205, 13, 1)], ['#1C3FAE', round(8, (a) => leaf(20, 165, a, 0.24)) + dot([500, 500], 17)], ['#E2583A', round(24, (a) => dot(at(236, a + 0.13), 8.5))]]},
  // persimmon, cut in half
  {glaze: '#E2583A', rim: '#8E2413', paint: [['#F7C35F', round(16, (a) => leaf(120, 400, a, 0.15))], ['#8E2413', round(16, (a) => leaf(190, 345, a, 0.055)) + ring(428, 9, 2)], ['#FBEBD0', round(16, (a) => dot(at(430, a + TAU / 32), 13)) + dot([500, 500], 62)], ['#8E2413', round(8, (a) => leaf(0, 48, a, 0.3))]]},
  // checks on celadon
  {glaze: '#A9CDB4', rim: '#22463A', paint: [['#22463A', [0, 1, 2, 3, 4].map(check).join('')], ['#F2F4E6', ring(182, 15, 3) + round(5, (a) => leaf(0, 140, a, 0.36))]]},
  // iron black and a wheel of rice grains
  {glaze: '#1E1B1D', rim: '#C68A3A', paint: [['#F0E2C4', [0, 1, 2, 3].map((k) => round(36 - k * 7, (a) => leaf(400 - k * 82, 452 - k * 82, a + k * 0.09, 0.03 + k * 0.012))).join('')], ['#C68A3A', ring(120, 7, 1) + round(9, (a) => leaf(24, 100, a, 0.25))]]},
  // ochre, a big slow star
  {glaze: '#EDB63B', rim: '#7B2E1E', paint: [['#7B2E1E', round(12, (a) => leaf(0, 440, a, 0.13))], ['#F9EBC6', round(12, (a) => leaf(150, 452, a + TAU / 24, 0.08))], ['#1F5C57', round(12, (a) => dot(at(300, a + TAU / 24), 11)) + dot([500, 500], 34)]]},
  // rose, waves round and round
  {glaze: '#EFA9A7', rim: '#6D1B34', paint: [['#6D1B34', [0, 1, 2, 3, 4].map((k) => `${line(wavy(160 + k * 66, k, 11, 1))}Z${line(wavy(160 + k * 66, k, -11, -1))}Z`).join('')], ['#FFF1E2', round(14, (a) => dot(at(108, a), 9)) + dot([500, 500], 52)], ['#6D1B34', dot([500, 500], 22)]]},
];

/** A plate, seen from straight above, drawn in a square of 1000. `turned` is in turns. */
export const PlateArt: React.FC<{i: number; turned?: number}> = ({i, turned = 0}) => {
  const p = PLATES[i];
  return (
    <>
      <circle cx={500} cy={500} r={500} fill={p.rim} />
      <circle cx={500} cy={500} r={487} fill={p.glaze} />
      <circle cx={500} cy={500} r={330} fill="none" stroke="#000" strokeOpacity={0.07} strokeWidth={26} />
      <circle cx={500} cy={497} r={345} fill="none" stroke="#fff" strokeOpacity={0.16} strokeWidth={7} />
      <g transform={`rotate(${turned * 360} 500 500)`}>{p.paint.map(([ink, d], k) => <path key={k} d={d} fill={ink} />)}</g>
      <path d={`M${go(at(462, -2.5))}A462 462 0 0 1 ${go(at(462, -1.75))}`} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={9} strokeLinecap="round" />
    </>
  );
};
/** The same, 820 wide. */
export const PlateThing: React.FC<{i: number; turned?: number}> = ({i, turned}) => <svg width={820} height={820} viewBox="0 0 1000 1000" style={{display: 'block', overflow: 'visible'}}><PlateArt i={i} turned={turned} /></svg>;

// ---------------------------------------------------------------- the grounds: cloth on a table
export const Table: React.FC<{ground: string; ink: string; kind: number}> = ({ground, ink, kind}) => (
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    <rect width={1920} height={1080} fill={ground} />
    {kind === 0 && Array.from({length: 16}, (_, i) => <rect key={i} x={i * 128 + 30} width={i % 2 ? 10 : 46} height={1080} y={0} fill={ink} />)}
    {kind === 1 && Array.from({length: 13}, (_, i) => <rect key={i} x={i * 160} width={80} height={1080} y={0} fill={ink} opacity={0.5} />)}
    {kind === 1 && Array.from({length: 8}, (_, i) => <rect key={`h${i}`} y={i * 160 - 20} height={80} width={1920} x={0} fill={ink} opacity={0.5} />)}
    {kind === 2 && Array.from({length: 9}, (_, i) => <path key={i} d={`M0 ${i * 135 + 40}H1920`} stroke={ink} strokeWidth={i % 3 ? 7 : 34} />)}
    {kind === 3 && <path d={Array.from({length: 12 * 22}, (_, i) => `M${(i % 22) * 92 + (Math.floor(i / 22) % 2) * 46} ${Math.floor(i / 22) * 96 + 7}l13 13l-13 13l-13 -13Z`).join('')} fill={ink} />}
  </svg>
);

// ---------------------------------------------------------------- one plate being painted, and the table it ends on
export const TABLE = {w: 3400, h: 2000};
const MID: Point = [TABLE.w / 2, TABLE.h / 2];
/** The brush goes round as the wheel turns, from the middle out: one line, four times round. */
export const STROKE: Point[] = along(Array.from({length: 700}, (_, i): Point => {
  const u = i / 699;
  const r = lerp(60, 452, u) + Math.sin(u * 60) * 3;
  const a = u * TAU * 4.25 - Math.PI / 2;
  return [MID[0] + r * Math.cos(a), MID[1] + r * Math.sin(a)];
}), 620);
const OTHERS: {i: number; x: number; y: number; d: number}[] = [
  {i: 0, x: 760, y: 470, d: 800}, {i: 1, x: 2660, y: 420, d: 720}, {i: 3, x: 2740, y: 1470, d: 860}, {i: 4, x: 690, y: 1500, d: 700},
  {i: 5, x: 1690, y: 90, d: 560}, {i: 2, x: 1720, y: 1880, d: 560}, {i: 2, x: 30, y: 930, d: 640}, {i: 0, x: 3390, y: 960, d: 640},
];
const turn = (spun: number, n: number) => ramp(spun, n * 0.045, 0.64 + n * 0.045, ease.inOut);
/** `laid` puts the others on the table, one after the other. `spun` turns every one of them once round, one
 * after the other. `bare` leaves the painted line out: it has been picked up. */
export const TableWorld: React.FC<WorldProps & {laid?: number; spun?: number; bare?: boolean}> = ({k, laid = 0, spun = 0, bare}) => (
  <svg width={TABLE.w} height={TABLE.h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <rect x={-1000} y={-1000} width={5400} height={4000} fill={C.cloth} />
    {Array.from({length: 40}, (_, i) => <rect key={i} x={-1000 + i * 140} y={-1000} width={i % 2 ? 12 : 54} height={4000} fill={C.stripe} />)}
    {OTHERS.map((o, n) => {
      const p = ramp(laid, n / 12, n / 12 + 0.32, (t) => t);
      if (p <= 0) return null;
      const s = (o.d / 1000) * lerp(2.1, 1, 1 - (1 - p) ** 3);
      const [dx, dy] = [(o.x - MID[0]) * (1 - p) ** 2 * 1.2, (o.y - MID[1]) * (1 - p) ** 2 * 1.2];
      return <g key={n} transform={`translate(${o.x + dx} ${o.y + dy}) scale(${s}) translate(-500 -500)`}><PlateArt i={o.i} turned={(1 - p) * 0.2 + rand(n) * 0.3 + turn(spun, n + 1)} /></g>;
    })}
    <g transform={`translate(${MID[0]} ${MID[1]})`}>
      <circle r={500} fill={C.cobalt} />
      <circle r={487} fill={C.linen} />
      <circle r={330} fill="none" stroke="#000" strokeOpacity={0.06} strokeWidth={26} />
      <circle r={16} fill={C.cobalt} />
    </g>
    {!bare && k > 0 && <path d={line(upTo(STROKE, k))} transform={`rotate(${turn(spun, 0) * 360} ${MID[0]} ${MID[1]})`} fill="none" stroke={C.cobalt} strokeWidth={34} strokeLinejoin="round" strokeLinecap="round" />}
  </svg>
);

// ---------------------------------------------------------------- what hangs on the line: a tea towel, 700 by 800
export const Towel: React.FC = () => (
  <svg width={700} height={800} viewBox="0 0 700 800" style={{display: 'block', overflow: 'visible'}}>
    <path d="M0 0H700V800H0Z" fill={C.linen} />
    <path d="M0 60H700M0 740H700" stroke={C.cobalt} strokeWidth={26} />
    <path d="M0 96H700M0 704H700" stroke={C.cobalt} strokeWidth={6} />
    {[0, 1, 2, 3].flatMap((r) => [0, 1, 2].map((c) => <g key={`${r}${c}`} transform={`translate(${134 + c * 216} ${186 + r * 143}) scale(${r % 2 === c % 2 ? 0.19 : 0.13}) translate(-500 -500)`}><PlateArt i={(r * 3 + c * 2) % 6} /></g>))}
    <path d={Array.from({length: 50}, (_, i) => `M${i * 14 + 7} 800v${(16 + 10 * rand(i)).toFixed(1)}`).join('')} stroke={C.linen} strokeWidth={7} />
  </svg>
);
