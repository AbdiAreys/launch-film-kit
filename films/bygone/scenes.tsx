import React from 'react';
import {rand} from '../../src/engine/motion';
import {C, H, Photo, THINGS, W, abs, say, type Thing} from './kit';
import {YEARS} from './parts';

// ------------------------------------------------------------------------ the keyboard, cut by the frame on three sides
const KEYS: string[][] = [['4', '5', '6', '7', '8', '9', '0', '-', '='], ['r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'], ['g', 'h', 'j', 'k', 'l', ';', "'"]];
const K = 178, KG = 14;
const Key: React.FC<{x: number; y: number; w?: number; down?: number; lit?: boolean; children: React.ReactNode}> = ({x, y, w = K, down = 0, lit, children}) => (
  <div style={abs(x, y, w, K)}>
    <div style={{...abs(0, 6, w, K - 4), borderRadius: 26, background: '#050506'}} />
    <div style={{...abs(0, 9 * down, w, K - 10), borderRadius: 26, background: lit ? '#3A3A3F' : '#19191B', boxShadow: `inset 0 2px 0 ${lit ? '#5A5A60' : '#333338'}, inset 0 0 0 2px ${lit ? '#4A4A50' : '#28282B'}`, transform: `scale(${1 - 0.025 * down})`, ...say(54, lit ? C.ink : '#8B8984', 500), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
  </div>
);
const DEL = {w: 330, x: W - 330 - 34};
export const Keyboard: React.FC<{y: number; down?: number}> = ({y, down = 0}) => (
  <div style={{...abs(-60, y, W + 120, 700), background: '#0B0B0C', boxShadow: 'inset 0 2px 0 #2A2A2D'}}>
    <div style={abs(60, 26)}>
      {KEYS[0].map((k, i) => <Key key={k} x={DEL.x - (9 - i) * (K + KG)} y={0}>{k}</Key>)}
      <Key x={DEL.x} y={0} w={DEL.w} down={down} lit>
        <span style={{marginRight: 22}}>delete</span>
        <svg width={56} height={44} viewBox="0 0 52 40" fill="none" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round"><path d="M17 4h28a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H17L3 20z" /><path d="M26 14l12 12M38 14L26 26" /></svg>
      </Key>
      {KEYS[1].map((k, i) => <Key key={k} x={DEL.x + 56 - (9 - i) * (K + KG)} y={K + KG} w={i === 9 ? DEL.w - 56 : K}>{k}</Key>)}
    </div>
  </div>
);

// ------------------------------------------------------------------------ the shop: a wall of three sizes, 32 things, one of them in the middle
export type Sale = {x: number; y: number; w: number; ph: number; thing: Thing; row: number};
const G = {w: 212, g: 20, ph: 212, r: 298};
export const SALES: Sale[] = (() => {
  const out: Sale[] = [];
  const X = (k: number) => 960 - G.w / 2 + k * (G.w + G.g);
  const Y = (r: number) => 540 - 137 + r * G.r;
  // two columns wide and two rows high, or one: [column, row, how many wide, how many high, the thing]
  const big: [number, number, number, number, number][] = [[-3, -2, 2, 2, 16], [2, -2, 2, 2, 6], [-1, 1, 2, 2, 11], [-4, 1, 1, 2, 7], [3, 1, 2, 2, 8]];
  const taken = new Set<string>();
  const put = (k: number, r: number, cw: number, rh: number, thing: number) => out.push({x: X(k), y: Y(r), w: G.w * cw + G.g * (cw - 1), ph: G.r * rh - (G.r - G.ph), thing: THINGS[thing], row: r});
  for (const [k, r, a, b, t] of big) { put(k, r, a, b, t); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) taken.add(`${k + i},${r + j}`); }
  const one: Record<string, number[]> = {'-2': [9, 0, 0, 15, 3, 5, 0, 0, 14], '-1': [13, 0, 0, 17, 1, 10, 0, 0, 12], '0': [5, 14, 2, 15, 0, 12, 3, 9, 4], '1': [0, 10, 1, 0, 0, 13, 17, 0, 0], '2': [0, 12, 4, 0, 0, 5, 15, 0, 0]};
  for (let r = -2; r <= 2; r++) for (let k = -4; k <= 4; k++) if (!taken.has(`${k},${r}`)) put(k, r, 1, 1, one[r][k + 4]);
  return out;
})();
/** The telephone in the middle: the order that everything is about. */
export const PHONE = SALES.findIndex((s) => s.row === 0 && s.thing.photo === 'g01');
const MIDDLE = SALES[PHONE];
/** How far each of some places lies from the telephone, as a rank: 0 is the telephone itself. */
export const ranks = (at: readonly (readonly [number, number])[]) => { const far = at.map(([x, y]) => Math.hypot(x - MIDDLE.x - MIDDLE.w / 2, y - MIDDLE.y - MIDDLE.ph / 2)); const order = far.map((_, i) => i).sort((a, b) => far[a] - far[b] || a - b); return at.map((_, i) => order.indexOf(i)); };
/** One, and then as many again each time: 1, 2, 4, 8, 16, 32. `at` has the frame of each round, and what belongs to one round comes within three frames. */
export const inRounds = (rank: number, at: readonly number[]) => { if (!rank) return at[0]; const r = Math.floor(Math.log2(rank)) + 1; const first = 2 ** (r - 1); return at[r] + Math.floor(((rank - first) / first) * Math.min(3, r)); };

// ------------------------------------------------------------------------ the strip under the papers
/** It goes a little over today, so that the label of today stands in it. */
const SPAN = [2016, 2027.6];
/** Where the pin of the strip stands, in px. */
export const pinAt = (t: number) => ((t - SPAN[0]) / (SPAN[1] - SPAN[0])) * W;
/** Ten years, a mark for every month, and where in them you are. It lies in front, along the bottom. `hits`: the days at which something is read, each there once the row has reached it. */
export const Strip: React.FC<{at: number; hits: number[]; h?: number}> = ({at, hits, h = 236}) => {
  const months = Math.floor((YEARS.to - YEARS.from) * 12);
  const mark = (x: number, w: number, tall: number, color: string) => <div key={x} style={{...abs(x - w / 2, h - 76 - tall, w, tall), borderRadius: 4, background: color}} />;
  const reached = hits.filter((q) => q >= at - 0.02);
  return (
    <div style={{...abs(0, H - h, W, h), background: '#000'}}>
      {Array.from({length: months}, (_, i) => YEARS.from + (i + 0.5) / 12).map((t, i) => (reached.some((q) => Math.abs(q - t) < 0.09) ? null : mark(pinAt(t), 4, 20 + 26 * rand(i * 3.1), t >= at ? '#A5A39E' : '#3A3A3D')))}
      {reached.map((q) => mark(pinAt(q), 8, 84, C.reason))}
      {Array.from({length: 10}, (_, i) => 2017 + i).map((y) => <div key={y} style={{...abs(pinAt(y + 0.5) - 60, h - 58, 120), ...say(32, Math.floor(at) === y ? C.ink : C.dim, 500), textAlign: 'center'}}>{y}</div>)}
      <div style={{...abs(pinAt(at) - 2, 14, 4, 62), background: C.ink}} />
    </div>
  );
};

/** What the code is for: the shop, as its customers see it. */
export const Shop: React.FC<{w: number; h: number}> = ({w, h}) => (
  <div style={{position: 'relative', width: w, height: h, borderRadius: 28, background: '#F4F3F0', overflow: 'hidden'}}>
    {THINGS.map((t, i) => (
      <div key={i} style={abs(40 + (i % 3) * 330, 118 + Math.floor(i / 3) * 420, 310, 400)}>
        <div style={{...abs(0, 0, 310, 320), borderRadius: 14, overflow: 'hidden'}}><Photo name={t.photo} w={310} h={320} fx={t.fx} fy={t.fy} zoom={t.zoom} /></div>
        <div style={{...abs(0, 332), ...say(25, C.black, 500)}}>{t.name}</div>
        <div style={{...abs(0, 364), ...say(24, '#77746E', 400)}}>{t.price}</div>
      </div>
    ))}
    <div style={{...abs(0, 0, w, 104), background: '#F4F3F0'}} />
    <div style={{...abs(40, 30), ...say(44, C.black, 600)}}>Attic</div>
    <div style={{...abs(180, 42), ...say(26, '#77746E', 500), display: 'flex', gap: 34}}>{['Phones', 'Lamps', 'Chairs', 'Radios'].map((t) => <span key={t}>{t}</span>)}</div>
  </div>
);
