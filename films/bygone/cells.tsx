// A tile of the shop is a line of the code, and back. Each of the 32 is one thing for the whole film: it is told where to be and when, and what covers it.
import React from 'react';
import {clamp01, lerp, ramp} from '../../src/engine/motion';
import {after, flow, flowBox, go, type Box} from '../../src/engine/flow';
import {ADV, C, H, Letters, Photo, W, abs, bar, code, lettersIn, say, wordsIn, type Thing, type Wide} from './kit';
import {ALL, BEHIND, LAST_TIME, WHOLE} from './lines';
import {L} from './parts';
import {PHONE, SALES, SWAPS} from './scenes';
import {E} from './timing';

export const mid: React.CSSProperties = {display: 'flex', alignItems: 'center'};
/** The shape of a line, at any height. */
export const round = (h: number) => `${h * 0.12}px ${h / 2}px ${h / 2}px ${h * 0.12}px`;
const cx = (b: Box) => b.x + b.w / 2;
const cy = (b: Box) => b.y + b.h / 2;
const move = (b: Box, dx: number, dy: number): Box => ({...b, x: b.x + dx, y: b.y + dy});

// ------------------------------------------------------------------------ how one of them looks
/** What is on sale here now. When it is sold the next one pushes it out of its place. */
const Goods: React.FC<{n: number; t: number; w: number; h: number; tall: boolean}> = ({n, t, w, h, tall}) => {
  const list = SWAPS[n];
  const j = list.reduce((k, x, i) => (x.at <= t ? i : k), 0);
  const k = j ? go(t - list[j].at, 5, 0.42) : 1;
  const side = n % 3 === 1;
  const pic = (q: Thing, d: number) => <div style={{...abs(side ? d * w : 0, side ? 0 : d * h, w, h), overflow: 'hidden'}}><Photo name={q.photo} w={w} h={h} fx={q.fx} fy={q.fy} zoom={tall || w > h * 2 ? 1 : q.zoom} /></div>;
  return <>{k < 0.996 && pic(list[j - 1].thing, -k)}{pic(list[j].thing, 1 - k)}</>;
};
/** Who bought it. The words are changed in one go; at both sides of the frame they stand inside it. */
const Label: React.FC<{n: number; t: number; x: number; w: number; dim: number; lit: number; paid?: number}> = ({n, t, x, w, dim, lit, paid}) => {
  const list = SWAPS[n];
  const now = list.reduce((k, q, i) => (q.at + 6 <= t ? i : k), 0);
  const q = list[now].thing;
  const on = dim < 0.5 || lit > 0.4;
  const [from, to] = [Math.max(2, 14 - x), Math.min(w - 2, W - 14 - x)];
  const slim = to - from < 180;
  const state = dim > 0.5 ? (lit > 0.4 ? 'Trying' : 'Failed') : paid !== undefined ? (paid < 0.05 ? 'Trying' : '') : now && t < list[now].at + 13 ? 'Buy' : 'Paid';
  return (
    <>
      <div style={{...abs(from, 12), ...say(21, on ? C.ink : '#7E7B76', 500)}}>{slim ? q.name.split(',')[0] : q.name}</div>
      {!slim && <div style={{...abs(from, 37), ...say(20, on ? C.soft : '#625F5B', 400)}}>{q.who}{w > 300 ? `, Oslo, ${q.price}` : ', Oslo'}</div>}
      <div style={{...abs(from, 37, slim ? undefined : to - from), ...say(20, on && paid === undefined ? C.ink : '#A5A39E', 500), textAlign: slim ? 'left' : 'right'}}>{state}</div>
      {paid !== undefined && paid >= 0.05 && <div style={{...abs(slim ? from : to - 66, 32, 68), ...bar(32, C.ink), ...say(20, C.black, 600), ...mid, justifyContent: 'center', transform: `scale(${0.6 + 0.4 * paid})`, transformOrigin: slim ? '0 50%' : '100% 50%'}}>Paid</div>}
    </>
  );
};
type Look = {
  n: number; b: Box;
  /** 0: a tile, 1: a bar */ k: number;
  /** how far its photograph has drawn back to the right. In front of that edge stands what is written on it, in whole words */ s?: number;
  /** the colour of the line, when it is one of the bars */ cover?: string;
  /** what is written on it, up to an edge */ text?: (edge: number) => React.ReactNode;
  /** where its first word ends: the photograph does not draw back before there is room for it */ first?: number;
  /** how much of the words under the tile is out: they are there from a half on */ cap?: number;
  /** 0: lit, 1: out */ dim?: number; lit?: number;
  t: number; fade?: number;
  /** how large its mark "Paid" is; without it the words say what they say */ paid?: number;
  /** what comes out from behind the picture, over the words under it */ behind?: React.ReactNode;
  /** the picture itself is covered: only what came from behind it is left */ covered?: boolean;
  /** 0 to 1: the whole of it turns into its line at once, with all its words */ turn?: number;
  /** 0 to 1: how much more light it has while it is out */ glow?: number;
  /** a bar that has the corners of a card */ corner?: number;
};
/** An edge that comes to its end in time, and does not creep over the last ten pixels. */
export const edge = (v: number) => Math.min(1, v * 1.05);
const Cell: React.FC<Look> = ({n, b, k, s: s0 = 0, cover, text, first = 0, cap = 0, dim = 0, lit = 0, t, fade = 1, paid, behind, covered, turn = 0, glow = 0, corner}) => {
  if (covered) return <>{behind}</>;
  if (b.y > 1090 || b.y + b.h + 62 < -10 || b.x > 1930 || b.x + b.w < -10) return null;
  const open = edge(s0);
  const s = text && (open >= 1 || open * b.w >= first) ? open : 0;
  const from = b.x + s * b.w;
  const r = [lerp(18, corner ?? b.h * 0.12, k), lerp(18, corner ?? b.h / 2, k)];
  const light = dim * (1 - lit);
  const words = s > 0 && text ? text(s >= 1 ? 1e6 : s * b.w) : null;
  return (
    <>
      {cover && s > 0 && <div style={{...abs(b.x, b.y, b.w * s, b.h), background: cover, borderRadius: s >= 1 ? `${r[0]}px ${r[1]}px ${r[1]}px ${r[0]}px` : `${r[0]}px 0 0 ${r[0]}px`}} />}
      {words && <div style={{...abs(b.x, b.y, 1700, b.h), opacity: cover ? 1 : fade}}>{words}</div>}
      {cap > 0.5 && s === 0 && b.y + b.h > -6 && b.y + b.h + 62 < H && <div style={abs(b.x, b.y + b.h, b.w, 62)}><Label n={n} t={t} x={b.x} w={SALES[n].w} dim={dim} lit={lit} paid={paid} /></div>}
      {behind}
      {s < 1 && b.w > 0.5 && (
        <div style={{...abs(from, b.y, b.w * (1 - s), b.h), borderRadius: `${s > 0 ? 0 : r[0]}px ${r[1]}px ${r[1]}px ${s > 0 ? 0 : r[0]}px`, overflow: 'hidden', background: C.panel}}>
          <div style={{...abs(b.x - from, 0, b.w, b.h), filter: dim > 0.01 ? `grayscale(${light}) brightness(${lerp(1, lerp(lerp(0.34, 0.7, glow), 0.44, lit), dim)})` : undefined}}><Goods n={n} t={t} w={b.w} h={b.h} tall={SALES[n].ph > SALES[n].w * 1.5} /></div>
        </div>
      )}
      {turn > 0 && s === 0 && <div style={{...abs(b.x, b.y, b.w, b.h), background: cover, opacity: turn, borderRadius: `${r[0]}px ${r[1]}px ${r[1]}px ${r[0]}px`}} />}
      {turn > 0 && s === 0 && text && <div style={abs(b.x, b.y, 1700, b.h)}>{text(1e6)}</div>}
    </>
  );
};
/** What is written on the white bar when it is one of the things of the wall. */
/** In large it goes letter by letter, as in an editor: so the bar is never white and empty. */
const line214 = (h: number) => (e: number) => <div style={{...abs(L.pad, 0, 1300, h), ...mid}}><Letters size={L.size} n={lettersIn(e, L.size, L.pad)} /></div>;
const FIRST = L.pad + 5 * ADV * L.size + 20;

// ------------------------------------------------------------------------ how a tile gets to its line, and back
/** Up and down is one move, to the sides is the next. A tile gets flat in its own column, at the height of its line; only then does it go along that line. Nothing crosses anything. */
type Step = readonly [atX: number, atY: number, to: Box];
const place = (f: number, keys: readonly Step[], w = 0.5): Box => {
  const across = flowBox(f, keys.map(([a, , q]) => [a, {x: q.x, y: 0, w: q.w, h: 0}] as const), w * 1.2);
  const y = flow(f, keys.map(([, a, q]) => [a, q.y] as const), w);
  return {x: across.x, w: across.w, y, h: Math.max(1, flow(f, keys.map(([, a, q]) => [a, q.y + q.h] as const), w) - y)};
};
type Slot = {key: number; x: number; y: number; /** what it costs to leave it without a tile */ free?: number};
/** Every tile gets the line that is nearest to it. Of two tiles that stand over each other the upper one always gets the upper line. */
const assign = (boxes: Box[], tiles: number[], slots: Slot[], fixed?: [number, number]): Map<number, number> => {
  const at: number[] = slots.map(() => -1);
  tiles.slice().sort((a, b) => cy(boxes[a]) - cy(boxes[b]) || cx(boxes[a]) - cx(boxes[b])).forEach((t, k) => { at[Math.floor((k * slots.length) / tiles.length)] = t; });
  const over = boxes.map((a) => boxes.map((b) => a.x < b.x + b.w + 8 && b.x < a.x + a.w + 8 && a.y + a.h <= b.y));
  const cost = () => {
    let c = 0;
    for (let i = 0; i < at.length; i++) {
      const t = at[i];
      if (t < 0) { c += slots[i].free ?? 0; continue; }
      c += Math.abs(cy(boxes[t]) - slots[i].y) + 0.3 * Math.abs(cx(boxes[t]) - slots[i].x);
      if (fixed) { if (over[t][fixed[0]] && slots[i].y > fixed[1]) c += 5e3; if (over[fixed[0]][t] && slots[i].y < fixed[1]) c += 5e3; }
      for (let j = 0; j < at.length; j++) if (at[j] >= 0 && over[t][at[j]] && slots[i].y >= slots[j].y) c += 5e3;
    }
    return c;
  };
  let best = cost();
  for (let pass = 0, better = true; better && pass < 40; pass++) {
    better = false;
    for (let a = 0; a < at.length; a++) for (let b = a + 1; b < at.length; b++) {
      if (at[a] < 0 && at[b] < 0) continue;
      [at[a], at[b]] = [at[b], at[a]];
      const c = cost();
      if (c < best - 1e-6) { best = c; better = true; } else [at[a], at[b]] = [at[b], at[a]];
    }
  }
  return new Map(at.flatMap((t, i) => (t < 0 ? [] : [[t, slots[i].key] as const])));
};

// ------------------------------------------------------------------------ the file, as it stands
const TILE: Box[] = SALES.map((s) => ({x: s.x, y: s.y, w: s.w, h: s.ph}));
const whole = new Map(WHOLE.map(([n, year, l]) => [n, {year, l}]));
const R = 54; // a line of the file
const Y0 = L.y + L.h / 2 - R / 2; // where 214 stands in it
/** Its place when nothing is chosen, and when 214 is large: pushed up, or down. */
const yFar = (n: number) => Y0 + (n - 214) * R;
const yNear = (n: number, below: number) => (n < 214 ? L.y - 8 - (214 - n) * R : below + (n - 215) * R);
const lineBar = (n: number, y: number): Box => ({x: 120, y: y + 9, w: 250 + whole.get(n)!.l.length * 19.2, h: 36});
/** Written in whole words, each on its place: `x0` is where the line begins, `a` how wide a letter is. */
const inWords = (l: string, x0: number, a: number, e: number, left: number, style: React.CSSProperties) => [...l.matchAll(/\S+/g)].map((q) => (Math.min(e, W - left) < x0 + (q.index + q[0].length) * a || left + x0 + q.index * a < 0 ? null : <div key={q.index} style={{...abs(x0 + q.index * a, 0, undefined, R), ...style, ...mid}}>{q[0]}</div>));
/** One line of the file, as far as `e`: its year, its number, and its words. */
const lineText = (n: number, h: number, left: number, own?: boolean) => (e: number) => (
  <div style={abs(0, h / 2 - R / 2, 1700, R)}>
    {!own && e >= 134 && left > -4 && <div style={{...abs(0, 0, 134, R), ...code(25.6, '#6A6762'), ...mid, justifyContent: 'flex-end', gap: 22}}><span>{whole.get(n)!.year}</span><span>{n}</span></div>}
    {n === 214 ? wordsIn(e, 32, 272.4) > 0 && <div style={{...abs(272.4, 0, 1400, R), ...mid}}><Letters size={32} n={wordsIn(e, 32, 272.4)} color="#A5A29C" /></div> : inWords(whole.get(n)!.l, 234, 19.2, e, left, code(32, '#A5A29C'))}
  </div>
);
const besideText = (q: {year: number; l: string}, h: number, left: number) => (e: number) => (
  <div style={abs(0, h / 2 - R / 2, 1700, R)}>
    {e >= 70 && left + 70 < W && <div style={{...abs(0, 0, 80, R), ...code(24, '#454340'), ...mid}}>{q.year}</div>}
    {inWords(q.l, 84, 16.8, e, left, code(28, '#6A6864'))}
  </div>
);
/** The file beside it. */
const BESIDE = ALL.filter(([, l]) => l.length <= 28 && !l.startsWith('await sleep')).slice(0, 19).map(([year, l], i) => ({i, year, l})).filter(({i}) => ![5, 11, 16].includes(i));
const besideBar = ({i, l}: {i: number; l: string}): Box => ({x: 1330, y: 90 + i * R + 9, w: 100 + l.length * 16.8, h: 36});

type Plan = {left?: number; beside?: number; again: number};
const PLAN: Plan[] = (() => {
  const rest = SALES.map((_, i) => i).filter((i) => i !== PHONE);
  const first = assign(TILE, rest, [
    ...[208, 210, 211, 212, 215, 216, 218, 219, 220, 221, 223, 224, 225, 226, 227].map((n) => ({key: n, x: 480, y: yFar(n) + R / 2})),
    ...BESIDE.map((q, k) => ({key: 1000 + k, x: 1560, y: 90 + q.i * R + R / 2})),
  ], [PHONE, yFar(214) + R / 2]);
  // the second time the upper ones are the lines above 214, and the lower ones those below it
  const lines = (up: boolean) => Array.from({length: 60}, (_, k) => (up ? 212 - k : 215 + k)).filter((n) => whole.get(n)?.l);
  const then = (up: boolean) => {
    const own = rest.filter((i) => SALES[i].row <= 0 === up);
    return assign(TILE, own, lines(up).slice(0, own.length).map((n) => ({key: n, x: 480, y: yNear(n, 494) + R / 2})));
  };
  const again = new Map([...then(true), ...then(false)]);
  return SALES.map((_, i) => ({left: (first.get(i) ?? 2000) < 1000 ? first.get(i) : undefined, beside: (first.get(i) ?? 0) >= 1000 ? first.get(i)! - 1000 : undefined, again: again.get(i) ?? 214}));
})();

/** The white line, the first time: it grows out of its row, and it is deleted from its end to its start. */
export const LineOne = (f: number): Box => flowBox(f, [[0, {x: L.x, y: 356, w: 0, h: 58}], [E.pick, {x: L.x, y: 356, w: 540, h: 58}], [E.near, L], [E.del + 3, {...L, w: 0}]], f > E.del - 6 ? 0.38 : 0.5);
/** While it is deleted its end stands this far behind its last letter. */
export const TAIL = 34;
/** When its last letter has gone, what is left of it is the telephone, which opens again. */
export const isPhone = (f: number) => f > E.del && lettersIn(LineOne(f).w - TAIL, L.size, L.pad) === 0;

const people = (f: number, out: number, i: number) => {
  if (f < 70) return f + 12;
  const stop = out - E.wall + 61;
  // what would be half sold when the light goes out is not sold at all
  const late = SWAPS[i].find((q) => q.at > stop - 16 && q.at <= stop);
  return Math.min(f - E.wall + 61, stop, late ? late.at - 1 : 1e6);
};

type Put = Look & {z: number};
/** While nobody can pay, one of them tries again, and then another one: its colour comes back for a moment. */
const tries = (f: number, i: number) => { const u = (f + 192 - ((i * 11) % 32) * 6) % 192; return u < 3 ? u / 3 : u < 9 ? 1 : clamp01(1 - (u - 9) / 6); };
/** From this frame the telephone is drawn with the two bars, in front of the file. */
export const AGAIN = E.back - 6;
/** Line 214 is the telephone again, and then the telephone is line 214 again. */
export const phoneOne = (f: number): Put[] => {
  if (!isPhone(f)) return [];
  const T = TILE[PHONE];
  const out = E.dark - 3 + after(cx(T), cy(T), 380, 385, 180, 11);
  const dim = ramp(f, out, out + 4);
  const b = phoneBox(f);
  return [{z: 3, n: PHONE, b, k: flow(f, [[0, 1], [E.wall + 3, 0], [E.back, 1]]), s: f > E.line1 + 1 ? 1 : 0, turn: f === E.line1 + 1 ? 0.62 : 0, glow: go(f, E.back - 5, 0.6), cover: C.ink, text: line214(b.h), cap: flow(f, [[0, 0], [E.wall + 12, 1], [E.back - 5, 0, 0.7]]), dim, lit: dim < 1 ? 0 : tries(f, PHONE), t: people(f, out, PHONE)}];
};
/** Where it is meanwhile. */
export const phoneBox = (f: number): Box => place(f, [[0, 0, {...L, w: LineOne(f).w}], [E.wall + 1, E.wall + 4, TILE[PHONE]], [E.nobody - 6, E.nobody - 6, move(TILE[PHONE], 0, -292)], [E.back + 1, E.back - 1, L]]);
/** Shop, file, one line, shop, dark, and the file again: frames 0 to 250. */
export const partOne = (f: number): Put[] => {
  if (f > E.mark + 26) return [];
  return SALES.flatMap((s, i): Put[] => {
    const T = TILE[i];
    const p = PLAN[i];
    const up = s.row <= 0;
    // four waves, each from another place
    const d1 = Math.max(0, cx(T)) / 330 + Math.max(0, cy(T)) / 1400;
    const d3 = Math.abs(cx(T) - 380) / 240;
    const dn = Math.abs(cx(T) - 960) / 260;
    const d5 = Math.abs(cx(T) - 298) / 260;
    const out = E.dark - 3 + after(cx(T), cy(T), 380, 385, 180, 11);
    const T2 = move(T, 0, up ? -292 : 36);
    const dim = f < 80 ? 0 : ramp(f, out, out + 4);
    const lit = dim < 1 ? 0 : tries(f, i);
    const t = people(f, out, i);
    if (i === PHONE) {
      // it is line 214 itself
      if (f < E.near + 4) {
        const b = place(f, [[0, 0, T], [E.file + 3 + d1, E.file - 3 + d1, lineBar(214, yFar(214))]]);
        return [{z: 2, n: i, b, k: go(f, E.file + 2, 0.5, d1), s: go(f, E.file + 8 + d1, 0.5), first: 134, cap: 1 - go(f, E.file - 5 + d1, 0.7), t, text: lineText(214, b.h, b.x, f >= E.pick - 4)}];
      }
      return f >= AGAIN ? [] : phoneOne(f);
    }
    const n = p.left;
    const q = p.beside === undefined ? undefined : BESIDE[p.beside];
    const far1 = n === undefined ? 0 : Math.abs(n - 214);
    const far2 = Math.abs(p.again - 214);
    const above = p.again < 214;
    const bar1 = n === undefined ? besideBar(q!) : lineBar(n, yFar(n));
    const near = n === undefined ? move(bar1, 780, 0) : lineBar(n, yNear(n, 742));
    const shut = n === undefined ? near : lineBar(n, n < 214 ? yFar(n) : yFar(n - 1));
    // those below it stop under the sentence, which still stands there
    const back = lineBar(p.again, yNear(p.again, 652));
    const reason = above ? back : lineBar(p.again, yNear(p.again, 702));
    const push = E.near + 1 + (q ? cy(bar1) / 260 : far1 * 0.35);
    const close = E.del + 9 + far1 * 0.3;
    const aside = E.reason + 1 + far2 * 0.35;
    const leave = E.mark - 1 + Math.max(0, 6 - far2) * 0.5;
    const b = place(f, [
      [0, 0, T], [E.file + 3 + d1, E.file - 3 + d1, bar1], [push, push, near], [close, close, shut], [E.wall - 3 + d3, E.wall + 5 + d3, T],
      [E.nobody - 6 + dn, E.nobody - 6 + dn, T2], [E.back + 3 + d5, E.back - 3 + d5, back], [aside, aside, reason], [leave, leave, move(reason, 0, above ? -470 : 480)],
    ]);
    const k = flow(f, [[0, 0], [E.file + 2 + d1, 1], [E.wall + 2 + d3, 0], [E.back + 2 + d5, 1]], 0.5);
    const later = f > E.wall + 24;
    return [{z: up ? 1 : 0, n: i, b, k, t, dim: f > E.back + 26 ? 0 : dim, lit: f > E.back - 6 ? 0 : lit,
      s: flow(f, [[0, 0], [E.file + 8 + d1, 1], [E.wall - 6 + d3, 0], [E.back + 8 + d5, 1]], 0.5), first: q && !later ? 80 : 134,
      cap: flow(f, [[0, 1], [E.file - 5 + d1, 0], [E.wall + 13 + d3, 1], [E.back - 6 + d5, 0]], 0.7),
      fade: later ? 0.62 : lerp(1, 0.62, go(f, E.near)),
      // the shop is still down, but what moves is seen
      glow: go(f, E.back - 6 + d5 * 0.6, 0.6),
      // a line of the file is there or it is not: the frame does not cut it either
      text: b.y < -4 || b.y + b.h > H + 4 ? () => null : later || n !== undefined ? lineText(later ? p.again : n!, b.h, b.x) : besideText(q!, b.h, b.x)}];
  }).sort((a, b) => a.z - b.z);
};
export const PartOne: React.FC<{f: number}> = ({f}) => <>{partOne(f).map(({z, ...c}) => <Cell key={c.n} {...c} />)}</>;
export const PhoneAgain: React.FC<{f: number}> = ({f}) => <>{phoneOne(f).map(({z, ...c}) => <Cell key={c.n} {...c} />)}</>;

// ------------------------------------------------------------------------ the shop lights up again, and it stands
/** The button that does it. */
export const KEEP = {x: 1578, y: 788};
export const WARN: Box = {x: L.x, y: L.y + L.h + 14, w: 1466, h: L.h};
export const NOTE: Box = {x: L.x, y: 704, w: 1466, h: 168};
/** The things of which only the lower edge looks into the frame go up and out while their answers come. */
const off = (i: number, f: number) => { const a = ANSWERS.find((q) => q.i === i); return a && a.top < 0 ? -48 * go(f, outAt(a) + 1, 0.6) : 0; };
const X = (col: number) => 854 + col * 232;
const spot = (col: number, row: number) => SALES.findIndex((s) => s.row === row && Math.abs(s.x - X(col)) < 2);
/** The bars and the note take their places: the line is the alarm clock, its reason the orange telephone. */
const CLOCK = spot(-1, 0), SLIP = spot(1, 1);
const FOUR: [number, number][] = [[spot(-1, -1), 208], [spot(-4, -1), 210], [spot(0, -1), 211], [spot(1, -1), 212]];
/** The bars give their places over to the tiles on this frame. */
export const HAND = E.lit - 6;
/** On this frame each of the three is its photograph: first the one with the button, and on the beat the line itself. The frame before it is half of both, and whole. */
const turned = (i: number) => (i === SLIP ? E.lit - 4 : i === PHONE ? E.lit - 2 : E.lit);
/** The warning, word by word. */
const lastTime = (m: Wide, h: number) => {
  let x = L.pad;
  const list = LAST_TIME.split(' ').map((w) => { const q = {w, x, end: x + m(w, -0.03) * 92}; x = q.end + m(' ', -0.03) * 92; return q; });
  return {first: list[1].end + 20, text: (e: number) => <>{list.map(({w, x: at, end}) => (e < end ? null : <div key={w} style={{...abs(at, 0, undefined, h), ...say(92, C.black, 600), ...mid}}>{w}</div>))}</>};
};
/** Frames 572 to the end of the wall. `note`: what is written on the third of the things that become tiles. */
export const partTwo = (f: number, m: Wide, note: (edge: number) => React.ReactNode): Put[] => {
  if (f < E.again - 4 || f >= E.close) return [];
  return SALES.flatMap((s, i): Put[] => {
    const T = TILE[i];
    const four = FOUR.find(([t]) => t === i)?.[1];
    // two waves, both out of the button: the light, and the money
    const d = Math.abs(cx(T) - KEEP.x) / 330;
    const paid = go(f, E.paid + Math.hypot(cx(T) - KEEP.x, cy(T) + T.h / 2 - KEEP.y) / 105, 0.8);
    const wide = i === PHONE || i === CLOCK || i === SLIP;
    // it changes its shape only when it is a photograph
    const at = wide ? turned(i) + 4.4 : E.lit + d;
    let first: Step[];
    let shown = at - 5;
    if (wide) { first = [[0, 0, i === PHONE ? WARN : i === CLOCK ? L : NOTE]]; shown = HAND; }
    else if (four) { const c = E.again + 3 + (214 - four) * 0.35; const y = yNear(four, 0); first = [[0, 0, lineBar(four, y - 440)], [c, c, lineBar(four, y)]]; shown = 0; }
    else if (s.row > 0) { const c = E.keep + Math.abs(cx(T) - 960) / 500; first = [[0, 0, move(T, 0, 800)], [c, c, move(T, 0, 204)]]; shown = E.keep - 6; }
    else if (s.row < 0) first = [[0, 0, move(T, 0, -580)]];
    else if (T.x < 300) first = [[0, 0, move(T, -520, 0)]];
    else if (T.x > 1770) first = [[0, 0, move(T, 440, 0)]];
    else { first = [[0, 0, {x: T.x, y: 532, w: T.w, h: 108}]]; shown = Math.max(shown, turned(PHONE) + 1); } // they wait behind the orange one until it gets smaller
    if (f < shown) return [];
    const bars = wide || !!four;
    const under = s.row > 0 && i !== SLIP;
    const b = place(f, [...first, [at - 1, at + 5, T]]);
    const written = i === PHONE ? lastTime(m, b.h) : i === CLOCK ? {first: FIRST, text: line214(b.h)} : i === SLIP ? {first: 700, text: note} : four ? {first: 134, text: b.y < -4 ? () => null : lineText(four, b.h, b.x)} : {};
    return [{
      // when the answers come, what stands lower lies farther back: each answer goes over the thing below it
      z: f >= E.all - 10 ? -T.y - T.h : i === PHONE ? 3 : wide ? 2 : bars ? 1 : 0, n: i, t: 130, fade: 0.62, paid,
      b: f < E.all - 6 ? b : move(b, 0, off(i, f)), ...written,
      k: flow(f, [[0, bars ? 1 : 0], [at + 2, 0]], 0.5),
      dim: under ? 1 - ramp(f, at - 3, at + 2) : 0,
      s: wide ? (f < turned(i) - 1 ? 1 : 0) : flow(f, [[0, bars ? 1 : 0], [at - 4, 0]], 0.6),
      turn: wide && f === turned(i) - 1 ? (i === CLOCK ? 0.62 : 0.8) : 0, corner: i === SLIP ? 40 : undefined,
      cap: flow(f, [[0, under ? 1 : 0], [at + 12, 1]], 0.7),
      cover: i === PHONE ? C.reason : i === CLOCK ? C.ink : i === SLIP ? '#1C1C1E' : undefined,
      behind: f < E.all - 6 || f >= E.fill - 4 ? undefined : <Slab a={ANSWERS.find((q) => q.i === i)} f={f} />,
      covered: f >= E.all && hidden(i, f),
    }];
  }).sort((a, b) => a.z - b.z);
};

// ------------------------------------------------------------------------ out from behind each thing comes its reason
/** It comes the way "It had a reason." came: down, from behind what it belongs to. It goes on until the thing below it is covered. */
type Answer = {i: number; x: number; w: number; /** the lower edge of its thing */ top: number; end: number; why: string};
const ANSWERS: Answer[] = [
  ...SALES.map((_, i): Answer => {
    const T = TILE[i];
    const edge = T.y + T.h;
    // where only the lower edge of a thing looks into the frame, its answer goes on to the top of the frame
    const top = edge < 40 ? -12 : edge;
    const below = TILE.filter((q) => q.y >= edge && q.x < T.x + T.w && q.x + q.w > T.x).map((q) => q.y + q.h);
    return {i, x: T.x, w: T.w, top, end: Math.min(1092, ...below), why: BEHIND[i]};
  }).filter((a) => a.top < 1080),
  // the two large ones at the top have nothing over them in the frame: theirs come from the thing above it
  {i: -1, x: X(-3), w: 444, top: -12, end: 317, why: BEHIND[SALES.length]},
  {i: -2, x: X(2), w: 444, top: -12, end: 317, why: BEHIND[SALES.length + 1]},
];
/** Nothing of a thing looks out between the answers that have gone over it. */
const hidden = (i: number, f: number) => { const T = TILE[i]; const over = ANSWERS.filter((a) => a.top < T.y + T.h - 4 && a.end > T.y + 4 && a.x < T.x + T.w && a.x + a.w > T.x); return over.length > 0 && over.every((a) => go(f, outAt(a), 0.5) > 0.985); };
const GAP = 12;
/** Ours is first, and then its neighbours, outwards. */
const outAt = (a: Answer) => E.all + Math.hypot(a.x + a.w / 2 - 960, a.top - 615) / 62;
/** At both sides of the frame the words of an answer stay inside it. */
const Words: React.FC<{a: Answer}> = ({a}) => {
  const x = Math.max(14, a.x + (a.w > 300 ? 30 : 18));
  const low = Math.min(a.end, H) - (a.w > 300 ? 28 : 22);
  return <div style={abs(0, 0, W, 0)}><div style={{position: 'absolute', left: x, bottom: -low, width: Math.min(W - 6, a.x + a.w - 6) - x, ...say(a.w > 300 ? 50 : 30, C.black, 600), letterSpacing: '-0.02em', whiteSpace: 'normal'}}>{a.why}</div></div>;
};
const Slab: React.FC<{a?: Answer; f: number}> = ({a, f}) => {
  const p = a ? go(f, outAt(a), 0.5) : 0;
  if (!a || p < 0.002) return null;
  const h = a.end - a.top;
  return (
    <div style={{...abs(a.x, a.top, a.w, h), overflow: 'hidden'}}>
      <div style={{...abs(0, (p > 0.998 ? 0 : p - 1) * h), width: a.w, height: h}}>
        <div style={{...abs(0, GAP, a.w, h - GAP), background: C.reason, borderRadius: '12px 60px 60px 12px'}} />
        <div style={abs(-a.x, -a.top)}><Words a={a} /></div>
      </div>
    </div>
  );
};
/** All the words, on their places in the full frame: the last picture begins with them. `not`: without these. */
export const AnswerWords: React.FC<{not?: string[]}> = ({not = []}) => <>{ANSWERS.filter((a) => !not.includes(a.why)).map((a) => <Words key={a.i} a={a} />)}</>;
/** Where one of the narrow answers stands on the wall: its left side, and its lower edge. */
export const spotOf = (why: string) => { const a = ANSWERS.find((q) => q.why === why)!; return {x: Math.max(14, a.x + 18), low: Math.min(a.end, H) - 22}; };
/** They grow together until there is nothing else. */
const Fill: React.FC<{f: number}> = ({f}) => {
  const q = go(f, E.fill, 0.9);
  const top = (a: Answer) => lerp(a.top + GAP, a.top < 100 ? -2 : a.top - 1, q);
  return <>{ANSWERS.map((a) => <div key={a.i} style={{...abs(a.x - 11 * q, top(a), a.w + 22 * q, a.end + 2 * q - top(a)), background: C.reason, borderRadius: `${12 * (1 - q)}px ${60 * (1 - q)}px ${60 * (1 - q)}px ${12 * (1 - q)}px`}} />)}<AnswerWords /></>;
};
export const PartTwo: React.FC<{f: number; m: Wide; note: (edge: number) => React.ReactNode}> = ({f, m, note}) => (
  <>
    {partTwo(f, m, note).map(({z, ...c}) => <Cell key={c.n} {...c} />)}
    {f >= E.all - 6 && f < E.fill - 4 && ANSWERS.filter((a) => a.i < 0).map((a) => <Slab key={a.i} a={a} f={f} />)}
    {f >= E.fill - 4 && f < E.close && <Fill f={f} />}
  </>
);
