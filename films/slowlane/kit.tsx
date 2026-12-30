import React from 'react';
import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import {clamp01, ease} from '../../src/engine/motion';
import fonts from './fonts.json';

export const [W, H] = [1920, 1080];
/** The hour after sunset, taken from one photograph, the desert house: plum for the road, apricot for the product, raspberry only for what is broken. */
export const C = {card: '#FFFCFA', phone: '#0C0C0C', rim: 'transparent', road: '#2A1830', say: '#FBEDE4', dim: 'rgba(251,237,228,.45)', paint: '#54405A', lane: '#F6B996', paper: '#FBF4EF', ink: '#24132A', soft: '#8E8092', line: '#EBE0E2', cell: '#F4EBEA', red: '#D92B4B', green: '#4B8C74'};
const F = filmFonts('slowlane', fonts);
export const SANS = F.voice;
export const MONO = F.code;
export const {Photo, Mix} = assets('slowlane');

export const abs = (left: number, top: number, width?: number, height?: number): React.CSSProperties => ({position: 'absolute', left, top, width, height});

/** The mark: a lane, seen from above. As tall as a phone, so a phone can become it. `run` is how many dashes have gone by: a whole number is the mark at rest. */
export const Mark: React.FC<{h: number; ground?: string; dash?: string; run?: number; style?: React.CSSProperties}> = ({h, ground = C.lane, dash = C.ink, run = 0, style}) => {
  const dashes = [-42, 34, 110].map((a) => a + (run % 1) * 76).map((a) => [Math.max(17, a), Math.min(173, a + 46)]).filter(([a, b]) => b > a);
  return (
    <svg width={(h * 88) / 190} height={h} viewBox="0 0 88 190" style={{display: 'block', overflow: 'visible', ...style}}>
      <rect width={88} height={190} rx={17} fill={ground} />
      <path d={dashes.map(([a, b]) => `M44 ${a}V${b}`).join('')} stroke={dash} strokeWidth={11} />
    </svg>
  );
};

// ---------------------------------------------------------------- the customer's app: a booking app, on somebody's phone
export type Stay = {photo: string; name: string; place: string; price: number; rate: string};
export const STAYS: Stay[] = [
  {photo: 'p01', name: 'A-frame in the pines', place: 'Mount Hood, Oregon', price: 240, rate: '4.96'},
  {photo: 'p02', name: 'Birch cabin', place: 'Muskoka, Ontario', price: 185, rate: '4.91'},
  {photo: 'p03', name: 'Winter lake hut', place: 'Kuusamo, Finland', price: 210, rate: '4.88'},
  {photo: 'p04', name: 'Meadow cabin', place: 'Zlatibor, Serbia', price: 95, rate: '4.82'},
  {photo: 'p05', name: 'Attic with a view', place: 'Tahoe, California', price: 320, rate: '4.93'},
  {photo: 'p06', name: 'Long pool house', place: 'Alentejo, Portugal', price: 410, rate: '4.97'},
  {photo: 'p07', name: 'Courtyard house', place: 'Seville, Spain', price: 275, rate: '4.90'},
  {photo: 'p08', name: 'The arch', place: 'Mallorca, Spain', price: 230, rate: '4.85'},
  {photo: 'p09', name: 'Cliff pool', place: 'Hvar, Croatia', price: 380, rate: '4.94'},
  {photo: 'p10', name: 'White terraces', place: 'Milos, Greece', price: 295, rate: '4.89'},
  {photo: 'p11', name: 'Evening room', place: 'Lisbon, Portugal', price: 120, rate: '4.79'},
  {photo: 'p12', name: 'Garden bedroom', place: 'Ghent, Belgium', price: 105, rate: '4.84'},
  {photo: 'p13', name: 'Cedar room', place: 'Karuizawa, Japan', price: 265, rate: '4.95'},
  {photo: 'p14', name: 'Clay house', place: 'Siwa, Egypt', price: 90, rate: '4.87'},
  {photo: 'p15', name: 'Beach hut', place: 'Agadir, Morocco', price: 70, rate: '4.76'},
  {photo: 'p16', name: 'Desert pool', place: 'Marfa, Texas', price: 350, rate: '4.92'},
  {photo: 'p17', name: 'Red door', place: 'Skoura, Morocco', price: 115, rate: '4.86'},
  {photo: 'p18', name: 'Row of three', place: 'Catskills, New York', price: 205, rate: '4.90'},
];
export const [PW, PH] = [400, 864];
const t = (size: number, color: string = C.ink, weight = 500): React.CSSProperties => ({fontFamily: SANS, fontSize: size, color, fontWeight: weight, letterSpacing: size > 40 ? '-0.03em' : '-0.015em', lineHeight: 1.15, whiteSpace: 'nowrap'});
export const type = t;

const Star = () => <svg width={18} height={18} viewBox="0 0 24 24" style={{display: 'inline-block', marginRight: 5, verticalAlign: -2}}><path d="M12 1.800l3.100 6.700 7.300.9-5.400 5 1.400 7.200L12 18l-6.400 3.600L7 14.400 1.600 9.400l7.300-.9z" fill={C.ink} /></svg>;

const Spin: React.FC<{by: number; ink: string}> = ({by, ink}) => <svg width={40} height={40} viewBox="0 0 40 40" style={{transform: `rotate(${by * 30}deg)`}}><path d="M20 4a16 16 0 1 1-16 16" fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" /></svg>;

/** One customer's phone. `next` 0..1: how far they have pushed this place away for the next one, `then`. `wait` counts the frames since they pressed, while nothing has come back.
 * `see`: the version they have. `old` is the shop as it was, `new` the one that ships, `bad` the new one when paying fails. */
export const Phone: React.FC<{stay: Stay; see: 'old' | 'new' | 'bad'; h: number; tap?: number; lit?: number; ring?: number; next?: number; then?: Stay; wait?: number; style?: React.CSSProperties}> = ({stay: first, see, h, tap = 0, lit = 1, ring = 0, next = 0, then, wait = 0, style}) => {
  const s = h / PH;
  const white = see !== 'old';
  return (
    <div style={{position: 'absolute', width: PW * s, height: h, ...style}}>
      <div style={{position: 'absolute', width: PW, height: PH, transform: `scale(${s})`, transformOrigin: '0 0'}}>
        {ring > 0 && <div style={{...abs(-34 * ring, -34 * ring, PW + 68 * ring, PH + 68 * ring), borderRadius: 64 + 34 * ring, background: C.lane}} />}
        <div style={{...abs(0, 0, PW, PH), borderRadius: 64, background: C.phone, boxShadow: `0 0 0 3px ${C.rim}`}} />
        <div style={{...abs(12, 12, PW - 24, PH - 24), borderRadius: 53, overflow: 'hidden', background: see === 'bad' ? C.red : '#fff', opacity: lit}}>
          {see !== 'bad' && (next > 0 && then ? [first, then] : [first]).map((stay, k) => <div key={k} style={abs(0, 840 * (k - next), 376, 840)}>{see === 'old' ? <>
            <Photo name={stay.photo} w={376} h={430} fy={0.55} />
            <div style={{...abs(26, 458), ...t(30, C.ink, 600)}}>{stay.name}</div>
            <div style={{...abs(26, 500), ...t(21, C.soft, 400)}}>{stay.place}</div>
            <div style={{...abs(26, 540), ...t(20)}}><Star />{stay.rate}</div>
            <div style={{...abs(26, 586, 324, 1), background: C.line}} />
            <div style={{...abs(26, 606), ...t(20, C.soft, 400)}}>12 to 14 March</div>
            <div style={{...abs(26, 606, 324), ...t(20), textAlign: 'right'}}>2 guests</div>
            <div style={{...abs(26, 646), ...t(20, C.soft, 400)}}>Total</div>
            <div style={{...abs(26, 640, 324), ...t(27, C.ink, 600), textAlign: 'right'}}>${stay.price}</div>
            <div style={{...abs(26, 718, 324, 76), borderRadius: 20, background: C.cell, ...t(24), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Continue to payment</div>
          </> : <>
            <Photo name={stay.photo} w={376} h={840} />
            <div style={{...abs(12, 560, 352, 268), borderRadius: 42, background: '#fff'}} />
            <div style={{...abs(36, 588), ...t(30, C.ink, 600)}}>{stay.name}</div>
            <div style={{...abs(36, 630), ...t(20, C.soft, 400)}}>12 to 14 March, 2 guests</div>
            <div style={{...abs(28, 690, 320, 84), transform: `scale(${1 - 0.05 * tap})`, borderRadius: 42, background: C.ink, ...t(27, '#fff', 600), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{wait ? <Spin by={wait} ink="#fff" /> : `Pay $${stay.price}`}</div>
          </>}</div>)}
          {see === 'bad' && <>
            <svg width={132} height={132} viewBox="0 0 132 132" style={abs(122, 236)}><circle cx={66} cy={66} r={66} fill="#fff" /><path d="M44 44l44 44M88 44l-44 44" stroke={C.red} strokeWidth={13} strokeLinecap="round" /></svg>
            <div style={{...abs(0, 408, 376), ...t(44, '#fff', 600), textAlign: 'center'}}>Payment failed</div>
            <div style={{...abs(0, 470, 376), ...t(22, 'rgba(255,255,255,.82)', 400), textAlign: 'center'}}>Your card was not charged.</div>
            <div style={{...abs(28, 690, 320, 84), borderRadius: 42, background: '#fff', transform: `scale(${1 - 0.05 * tap})`, ...t(27, C.red, 600), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{wait ? <Spin by={wait} ink={C.red} /> : 'Try again'}</div>
          </>}
          <div style={{...abs(34, 20), ...t(19, white ? '#fff' : '#fff', 600)}}>9:41</div>
          <svg width={62} height={18} viewBox="0 0 62 18" style={abs(284, 23)}><path d="M0 12h3v5H0zM5 9h3v8H5zM10 5h3v12h-3zM15 1h3v16h-3z" fill="#fff" /><rect x={30} y={2} width={27} height={14} rx={4.500} fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.600} /><rect x={32.500} y={4.500} width={18} height={9} rx={2} fill="#fff" /><rect x={58.500} y={6.500} width={2} height={5} rx={1} fill="#fff" fillOpacity={0.6} /></svg>
        </div>
        <div style={{...abs(142, 28, 116, 34), borderRadius: 17, background: '#0C0C0C'}} />
      </div>
    </div>
  );
};

/** A hundred people: five rows, and the one in the middle stands in the exact middle of the frame. */
export type Seat = {x: number; y: number; d: number; stay: Stay; n: number};
export const SEATS: Seat[] = (() => {
  const out: Omit<Seat, 'n'>[] = [];
  for (let r = 0; r < 5; r++) for (let k = -10; k <= (r % 2 ? 9 : 10); k++) {
    const x = 960 + (k + (r % 2 ? 0.5 : 0)) * 96;
    const y = 540 + (r - 2) * 216;
    const mid = r === 2 && k === 0;
    out.push({x, y, d: Math.hypot(x - 960, (y - 540) * 0.8), stay: STAYS[mid ? 0 : 1 + ((k + 12) * 5 + r * 7) % 17]});
  }
  return out.sort((a, b) => a.d - b.d || a.x - b.x).map((s, n) => ({...s, n}));
})();
/** What somebody in the crowd looks at now. Everybody pushes one place away for the next at a time of their own, so a crowd is never a picture of a crowd. */
export const browse = (n: number, f: number) => {
  const every = 66 + ((n * 29) % 5) * 12;
  const x = f + ((n * 47) % every);
  const k = Math.floor(x / every);
  return {stay: STAYS[1 + ((n * 7 + k * 5) % 17)], then: STAYS[1 + ((n * 7 + k * 5 + 5) % 17)], next: ease.inOut(clamp01((x % every) / 13 - (every - 13) / 13))};
};
