import React from 'react';
import {ease, rand} from '../../src/engine/motion';
import {C, H, Photo, THINGS, W, abs, code, say, type Thing} from './kit';
import {SIZE} from './docs';
import {WHOLE} from './lines';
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
export const DEL = {w: 330, x: W - 330 - 34};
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
/** The file round the line, cut by the frame. */
export const Lines: React.FC<{y: number; from: number; to: number; x?: number; size?: number; row?: number; color?: string; num?: string; skip?: number}> = ({y, from, to, x = 298, size = 40, row = 62, color = '#6A6864', num = '#454340', skip}) => (
  <>{WHOLE.filter(([n]) => n >= from && n <= to && n !== skip).map(([n, year, l]) => {
    const top = y + (n - from) * row;
    return top < -row || top > H ? null : (
      <React.Fragment key={n}>
        <div style={{...abs(0, top, x - 44, row), ...code(size * 0.8, num), display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: size * 0.7}}>{l && <span>{year}</span>}<span>{n}</span></div>
        <div style={{...abs(x + 56, top, 2000, row), ...code(size, color), display: 'flex', alignItems: 'center'}}>{l}</div>
      </React.Fragment>
    );
  })}</>
);

// ------------------------------------------------------------------------ sold in Oslo this morning: a wall of three sizes
export type Sale = {x: number; y: number; w: number; ph: number; thing: Thing; n: number; row: number; d: number};
const G = {w: 212, g: 20, ph: 212, t: 62, r: 298};
export const SALES: Sale[] = (() => {
  const out: Sale[] = [];
  const X = (k: number) => 960 - G.w / 2 + k * (G.w + G.g);
  const Y = (r: number) => 540 - 137 + r * G.r;
  // two columns wide and two rows high, or one: [column, row, how many wide, how many high, the thing]
  const big: [number, number, number, number, number][] = [[-3, -2, 2, 2, 16], [2, -2, 2, 2, 6], [-1, 1, 2, 2, 11], [-4, 1, 1, 2, 7], [3, 1, 2, 2, 8]];
  const taken = new Set<string>();
  const put = (k: number, r: number, cw: number, rh: number, thing: number) => {
    const [x, y, w] = [X(k), Y(r), G.w * cw + G.g * (cw - 1)];
    out.push({x, y, w, ph: G.r * rh - (G.r - G.ph), thing: THINGS[thing], n: 0, row: r, d: Math.hypot(x + w / 2 - 960, (y - 403) * 0.9)});
  };
  for (const [k, r, a, b, t] of big) { put(k, r, a, b, t); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) taken.add(`${k + i},${r + j}`); }
  const one: Record<string, number[]> = {'-2': [9, 0, 0, 15, 3, 5, 0, 0, 14], '-1': [13, 0, 0, 17, 1, 10, 0, 0, 12], '0': [5, 14, 2, 15, 0, 12, 3, 9, 4], '1': [0, 10, 1, 0, 0, 13, 17, 0, 0], '2': [0, 12, 4, 0, 0, 5, 15, 0, 0]};
  for (let r = -2; r <= 2; r++) for (let k = -4; k <= 4; k++) if (!taken.has(`${k},${r}`)) put(k, r, 1, 1, one[r][k + 4]);
  return out.map((s, n) => ({...s, n}));
})();
/** The telephone in the middle: the order that everything is about. */
export const PHONE = SALES.findIndex((s) => s.row === 0 && s.thing.photo === 'g01');
/** People buy all the time: when something is sold, the next thing stands in its place. Never beside another one of the same. */
export const SWAPS: {at: number; thing: Thing}[][] = (() => {
  const out = SALES.map((s) => [{at: -99, thing: s.thing}]);
  // the wall stands, and one small place in it goes on: [column, row], one after another
  const turns = [[1, -1], [-2, 0], [1, 1], [2, 0], [0, -1]];
  const next = SALES.map((s) => { const k = turns.findIndex(([c, r]) => s.row === r && s.w < 300 && Math.abs(s.x - (960 - G.w / 2 + c * (G.w + G.g))) < 2); return k < 0 ? -1 : 4 + k * 22; });
  for (let f = 0; f < 100; f++) SALES.forEach((s, i) => {
    if (i === PHONE || f !== next[i]) return;
    const from = Math.floor(rand(i * 9.1 + f * 2.3) * THINGS.length);
    // the one whose nearest twin on the wall is the farthest away; a large one counts as nearer
    const apart = (thing: Thing) => Math.min(9e3, ...SALES.map((t, j) => (j !== i && out[j][out[j].length - 1].thing === thing ? Math.hypot(t.x + t.w / 2 - s.x - s.w / 2, t.y + t.ph / 2 - s.y - s.ph / 2) - (t.w + s.w) * 0.6 : 9e3)));
    const thing = THINGS.map((_, k) => THINGS[(from + k) % THINGS.length]).filter((t) => t !== THINGS[0] && t !== out[i][out[i].length - 1].thing).sort((a, b) => Math.min(900, apart(b)) - Math.min(900, apart(a)))[0];
    if (thing) out[i].push({at: f, thing});
  });
  return out;
})();
export type State = 'paid' | 'failed' | 'again';
/** `t`: how many frames people have been buying. */
export const Sold: React.FC<{s: Sale; state: State; t?: number}> = ({s, state, t = 0}) => {
  const now = SWAPS[s.n].filter((x) => x.at <= t).at(-1)!;
  const thing = now.thing;
  const age = t - now.at;
  const lit = state !== 'failed';
  const big = s.w > 300;
  const pop = state === 'paid' && age < 6 ? 1.06 - 0.06 * ease.out(age / 6) : 1;
  return (
    <div style={{...abs(s.x, s.y, s.w, s.ph + G.t), transform: pop === 1 ? undefined : `scale(${pop})`, transformOrigin: `50% ${s.ph / 2}px`}}>
      <div style={{...abs(0, 0, s.w, s.ph), borderRadius: 18, overflow: 'hidden', background: C.panel}}>
        <div style={state === 'paid' ? undefined : {filter: lit ? 'brightness(.72)' : 'grayscale(1) brightness(.34)'}}><Photo name={thing.photo} w={s.w} h={s.ph} fx={thing.fx} fy={thing.fy} zoom={s.ph > s.w * 1.500 ? 1 : thing.zoom} /></div>
      </div>
      <div style={{...abs(2, s.ph + 12), ...say(21, lit ? C.ink : '#7E7B76', 500)}}>{thing.name}</div>
      <div style={{...abs(2, s.ph + 37), ...say(20, lit ? C.soft : '#625F5B', 400)}}>{thing.who}{big ? `, Oslo, ${thing.price}` : ', Oslo'}</div>
      <div style={{...abs(0, s.ph + 37, s.w - 2), ...say(20, lit ? C.ink : '#A5A39E', 500), textAlign: 'right'}}>{state === 'paid' ? (age < 5 ? 'Buy' : 'Paid') : state === 'again' ? 'Trying' : 'Failed'}</div>
    </div>
  );
};
/** Somebody tries again: a picture comes back for a moment, and goes out. */
export const trying = (s: Sale, f: number): State => ((f + s.n * 11) % 28 < 6 ? 'again' : 'failed');

// ------------------------------------------------------------------------ ten years of papers, in one row
const GAP = 48;
/** The newest on the right, each as high as there is room over the strip. Three of them are where we stop, and between those lie orders. `s`: how large it is drawn. */
const ROW: {id: string; date?: string; w: number; h: number; s: number}[] = [
  ...([['g15', '11 April 2025'], ['review'], ['g05', '8 July 2023'], ['g13', '2 May 2022'], ['ticket'], ['g03', '3 June 2020'], ['letter'], ['g08', '9 October 2018'], ['g10', '2 December 2017']] as [string, string?][])
    .map(([id, date]) => { const k = date ? 'order' : (id as 'review' | 'ticket' | 'letter'); const [w, h] = SIZE[k]; return {id, date, w, h, s: {order: 1.16, review: 1.32, ticket: 1.16, letter: 0.7}[k]}; }),
];
/** The same with `lat`: how far from the review the middle of each lies, in px of the frame. */
export const PAPERS = (() => {
  let edge = 0;
  const all = ROW.map((p) => { const w = p.w * p.s; const lat = edge - w / 2; edge -= w + GAP; return {...p, lat}; });
  const zero = all.find((p) => p.id === 'review')!.lat;
  return all.map((p) => ({...p, lat: p.lat - zero}));
})();
export const latOf = (id: string) => PAPERS.find((p) => p.id === id)!.lat;
/** Only what is in the middle has all of its light. So each of them is lit once while the row runs through. */
export const lightAt = (x: number) => 0.32 + 0.68 * Math.exp(-(((x - 960) / 340) ** 2));

/** Where the pin of the strip stands, in px. */
export const pinAt = (t: number) => ((t - YEARS.from) / (YEARS.to - YEARS.from)) * W;
/** The control: ten years, a mark for every month, and where in them you are. It lies in front, along the bottom. */
export const Strip: React.FC<{at: number; hits: number[]; h?: number; /** the years are there when all of the strip is in the frame */ years: boolean}> = ({at, hits, h = 236, years}) => {
  const months = Math.floor((YEARS.to - YEARS.from) * 12);
  const px = pinAt(at);
  const mark = (x: number, w: number, tall: number, color: string) => <div key={x} style={{...abs(x - w / 2, h - 76 - tall, w, tall), borderRadius: 4, background: color}} />;
  return (
    <div style={{...abs(0, H - h, W, h), background: '#000', boxShadow: '0 -40px 60px #000'}}>
      {Array.from({length: months}, (_, i) => YEARS.from + (i + 0.5) / 12).filter((t) => !hits.some((q) => q >= at - 0.02 && Math.abs(q - t) < 0.09)).map((t, i) => mark(pinAt(t), 4, 20 + 26 * rand(i * 3.1), t >= at ? '#A5A39E' : '#3A3A3D'))}
      {hits.filter((q) => q >= at - 0.02).map((q) => mark(pinAt(q), 8, 84, C.reason))}
      {years && Array.from({length: 10}, (_, i) => 2017 + i).map((y) => <div key={y} style={{...abs(pinAt(y + 0.5) - 60, h - 58, 120), ...say(32, Math.floor(at) === y ? C.ink : C.dim, 500), textAlign: 'center'}}>{y}</div>)}
      <div style={{...abs(px - 2, 14, 4, 62), background: C.ink}} />
    </div>
  );
};

/** What the code is for: the shop, as its customers see it. */
export const Shop: React.FC<{w: number; h: number; down?: number}> = ({w, h, down = 0}) => (
  <div style={{position: 'relative', width: w, height: h, borderRadius: 28, background: '#F4F3F0', overflow: 'hidden'}}>
    {THINGS.map((t, i) => [t, i] as const).map(([t, i]) => (
      <div key={i} style={abs(40 + (i % 3) * 330, 118 + Math.floor(i / 3) * 420 - down, 310, 400)}>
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
