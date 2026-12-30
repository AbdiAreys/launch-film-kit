import React from 'react';
import {ease, rand} from '../../src/engine/motion';
import {C, H, Photo, THINGS, W, abs, code, say, type Thing} from './kit';
import {DOCS, Paper, SIZE, type Doc} from './docs';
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

// ------------------------------------------------------------------------ the well: one ring of papers for every year, the newest in front
const PER = 7;
const DEEP = 0.4; // how fast a year gets smaller with its distance
const receipt = (year: number, i: number): Doc => { const t = (year * 5 + i * 7) % 18; return {k: 'receipt', t: year, date: `${3 + ((i * 11 + year) % 24)} ${['May', 'June', 'March', 'July'][(year + i) % 4]} ${year}`, who: THINGS[(t + 5) % 18].who, photo: THINGS[t].photo, no: `A ${String(year - 2015).padStart(2, '0')}${i} ${100 + ((year * 37 + i * 211) % 890)}`}; };
/** A group of papers round one point of the way. `lat`: how far beside the first year it lies, `dep`: how far in. The way goes in to 2024, along to the left to 2021, and in again to the letter of 2019. */
type Ring = {lat: number; dep: number; docs: Doc[]};
const of = (year: number, more = 0): Doc[] => {
  const out = DOCS.filter((d) => Math.floor(d.t) === year && !('no' in d && ['4471', '2093'].includes(d.no)));
  for (let i = 0; out.length < PER + 3; i++) out.splice((1 + i * 3) % (out.length + 1), 0, receipt(year, i + more));
  return out;
};
const only = (year: number): Doc[] => Array.from({length: PER}, (_, i) => receipt(year, i + 12));
/** Where the three documents lie that we stop at. */
export const AT = {review: {lat: 0, dep: 2}, ticket: {lat: -2000, dep: 2}, letter: {lat: -2800, dep: 4}};
const RINGS: Ring[] = [
  {lat: -100, dep: 0, docs: of(2026)}, {lat: -200, dep: 1, docs: of(2025)}, {lat: -300, dep: 2, docs: of(2024)},
  // what lies behind it
  {lat: -500, dep: 3, docs: only(2023)}, {lat: -600, dep: 4, docs: only(2022)}, {lat: -500, dep: 5, docs: only(2021)}, {lat: -1500, dep: 4.4, docs: only(2024)},
  // to the left of it, and in from there
  {lat: -2300, dep: 2, docs: of(2021)}, {lat: -2550, dep: 3, docs: of(2020)}, {lat: -2800, dep: 4, docs: of(2019)}, {lat: -2800, dep: 5, docs: of(2018)}, {lat: -2800, dep: 6, docs: of(2017)}, {lat: -2800, dep: 7, docs: of(2016)},
];
/** What was written between those two: it lies beside the way to the left and runs past when the year is pulled. */
const BY: {lat: number; y: number; d: Doc}[] = (() => {
  const [b, c] = [of(2023, 30), of(2022, 30)];
  const chat = c.find((d) => d.k === 'chat')!;
  const rest = [...b.slice(0, 5), ...c.filter((d) => d !== chat).slice(0, 4)];
  const place: [number, number][] = [[-560, 60], [-620, 800], [-930, 420], [-900, -60], [-1010, 860], [-1240, 30], [-1330, 820], [-1590, 0], [-1640, 850]];
  return [...place.map(([lat, y], i) => ({lat, y, d: rest[i]})), {lat: -1290, y: 430, d: chat}];
})();
/** Nearer than this a paper is behind us. */
const NEAREST = -2.1;
export type Stop = {lat: number; dep: number; w: number; h: number; s: number; dy?: number; /** how far below its place it lies, in its own px */ top?: number; node: React.ReactNode};
/** Where something stands when we have come in as far as `eye` and to the side as far as `cx`. */
export const ring = ({lat, dep}: {lat: number; dep: number}, eye: number, cx: number) => { const s = 1 / (1 + DEEP * (dep - eye)); return {s, x: 960 + (lat - cx) * s}; };
type Lying = {j: number; i: number; z: number; x: number; y: number; k: number; w: number; h: number; d: Doc; light: number};
/** Where every paper lies on the screen. */
export const papers = (eye: number, cx: number, wide: number, cy = 404): Lying[] => [
  ...RINGS.flatMap((r, j) => {
    const z = r.dep - eye;
    // the first ones are behind us before we go to the side
    if (z < NEAREST || z > 4.7 || (j === 0 && cx < -40)) return [];
    const {s, x: mx} = ring(r, eye, cx);
    const light = Math.max(0.16, 0.5 - Math.max(0, z) * 0.08) * Math.min(1, (4.7 - z) / 0.8);
    return Array.from({length: PER}, (_, i) => {
      const d = r.docs[i % r.docs.length];
      const [w, h] = SIZE[d.k];
      const a = ((i + (j % 2) * 0.5 + 0.18 * (rand(j * 9 + i) - 0.5)) / PER) * Math.PI * 2 - 0.35;
      const far = wide * (1 + 0.1 * (rand(j * 13 + i * 3) - 0.5));
      return {j, i, z, x: mx + Math.cos(a) * 1180 * far * s, y: cy + Math.sin(a) * 700 * far * s, k: 1.05 * s, w, h, d, light};
    });
  }),
  ...BY.flatMap(({lat, y, d}, i) => {
    const z = AT.ticket.dep - eye;
    if (z < NEAREST) return [];
    const {s, x: there} = ring({lat, dep: AT.ticket.dep}, eye, cx);
    // they come in from the left, with the others
    const x = there - (wide - 1) * 520;
    const [w, h] = SIZE[d.k];
    // it is lit while it runs through the middle
    return [{j: 90, i, z: z - 0.004, x, y: cy + (y - 404) * s, k: 1.05 * s, w, h, d, light: 0.5 + 0.42 * Math.exp(-(((x - 960) / 460) ** 2))}];
  }),
].filter(({x, y, k, w, h}) => x + (w * k) / 2 >= 0 && x - (w * k) / 2 <= W && y + (h * k) / 2 >= 0 && y - (h * k) / 2 <= H);
/** Ten years of papers. At a stop one paper stands in the middle, and only that one is lit. `lit`: how light all of it is. */
export const Well: React.FC<{eye: number; cx: number; wide: number; lit: number; stops: Stop[]; cy?: number}> = ({eye, cx, wide, lit, stops, cy = 404}) => {
  const far: {z: number; el: React.ReactNode}[] = papers(eye, cx, wide, cy).map(({j, i, z, x, y, k, w, h, d, light}) => ({z, el: (
    <div key={`${j}-${i}`} style={{...abs(x - (w * k) / 2, y - (h * k) / 2, w, h), transform: `scale(${k})`, transformOrigin: '0 0'}}><Paper d={d} /><div style={{...abs(-1, -1, w + 2, h + 2), borderRadius: d.k === 'receipt' ? 4 : d.k === 'letter' ? 6 : d.k === 'ticket' ? 10 : 24, background: '#000', opacity: 1 - light * lit}} /></div>
  )}));
  stops.forEach(({lat, dep, w, h, s: size, dy = 0, top = 0, node}) => {
    const z = dep - eye;
    if (z < NEAREST || z > 4.7) return;
    const {s, x} = ring({lat, dep}, eye, cx);
    const k = size * s;
    if (x + (w * k) / 2 < -80 || x - (w * k) / 2 > W + 80) return;
    const dark = 0.62 * Math.min(1, Math.max(0, (z - 0.25) / 1.2)); // it gets light when we come to it
    far.push({z: z - 0.01, el: <div key={`s${lat}`} style={{...abs(x - (w * k) / 2, cy + dy - (h * k) / 2 + top * k, w, h), transform: `scale(${k})`, transformOrigin: '0 0'}}><div style={{...abs(-60, -60, w + 120, h + 120), borderRadius: 80, background: '#000', opacity: 0.5, filter: 'blur(30px)'}} />{node}{dark > 0.004 && <div style={{...abs(-1, -1, w + 2, h + 2), borderRadius: 10, background: '#000', opacity: dark}} />}</div>});
  });
  return <>{far.sort((a, b) => b.z - a.z).map((p) => p.el)}</>;
};

/** The control: ten years of everything they wrote, and where in it you are. It lies in front, along the bottom. */
/** Where the pin of the strip stands, in px. */
export const pinAt = (t: number) => ((t - YEARS.from) / (YEARS.to - YEARS.from)) * W;
export const Strip: React.FC<{at: number; hits: number[]; h?: number; /** the years are there when all of the strip is in the frame */ years: boolean}> = ({at, hits, h = 236, years}) => {
  const gap = 12;
  const n = Math.floor(W / gap) + 1;
  const X = (t: number) => ((t - YEARS.from) / (YEARS.to - YEARS.from)) * W;
  const on = hits.map((t) => Math.round(X(t) / gap));
  const pin = Math.round(X(at) / gap);
  const px = X(at);
  return (
    <div style={{...abs(0, H - h, W, h), background: '#000', boxShadow: '0 -1px 0 #2A2A2D, 0 -50px 90px rgba(0,0,0,.85)'}}>
      {Array.from({length: n}, (_, i) => {
        const hit = on.includes(i) && i >= pin;
        const tall = hit ? 104 : 24 + 38 * rand(i * 3.1) + 26 * rand(i * 7.7);
        return <div key={i} style={{...abs(i * gap, h - 66 - tall, hit ? 7 : 4, tall), borderRadius: 4, background: hit ? C.reason : i >= pin ? '#A5A39E' : '#3A3A3D'}} />;
      })}
      {years && Array.from({length: 10}, (_, i) => 2017 + i).map((y) => <div key={y} style={{...abs(X(y + 0.5) - 60, h - 52, 120), ...say(28, Math.floor(at) === y ? C.ink : C.dim, 500), textAlign: 'center'}}>{y}</div>)}
      <div style={{...abs(px - 2, 14, 5, h - 80 - 104 + 14), background: C.ink}} />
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
