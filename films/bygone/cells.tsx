// The shop, and the file that lies under it. A thing of the shop is a line of the code, and back.
import React from 'react';
import {clamp01, lerp} from '../../src/engine/motion';
import {flow, flowBox, go, stairs, struck, type Box} from '../../src/engine/flow';
import {ADV, C, Chip, H, Letters, Photo, W, abs, code, lettersIn, say, wordsIn, type Sold} from './kit';
import {ALL, BEHIND, WHOLE} from './lines';
import {L} from './parts';
import {PHONE, SALES, inRounds, ranks} from './scenes';
import {E} from './timing';

export const mid: React.CSSProperties = {display: 'flex', alignItems: 'center'};
/** The shape of a line, at any height. */
export const round = (h: number) => `${h * 0.12}px ${h / 2}px ${h / 2}px ${h * 0.12}px`;
const cx = (b: Box) => b.x + b.w / 2;
const cy = (b: Box) => b.y + b.h / 2;
const move = (b: Box, dx: number, dy: number): Box => ({...b, x: b.x + dx, y: b.y + dy});

// ------------------------------------------------------------------------ the count: 1, 2, 4, 8, 16, 32
const TILE: Box[] = SALES.map((s) => ({x: s.x, y: s.y, w: s.w, h: s.ph}));
/** People buy outwards from the telephone. In the same order it goes dark, and in the same order the reasons come. */
const RANK = ranks(TILE.map((t) => [cx(t), cy(t)] as const));
const boughtAt = (i: number) => inRounds(RANK[i], E.buy);
const failedAt = (i: number) => E.dark + Math.round((RANK[i] / (SALES.length - 1)) * 11);
/** How near the wall is. It begins at one telephone, and each time more is bought it takes a step back: four of one size, and then one four times as large. */
const VIEW = [3.6, 3.03, 2.55, 2.14, 1.8, 1];
const near = (f: number) => Math.exp(stairs(f, VIEW.map((v, i) => [E.buy[i] - 1, Math.log(v)] as const)));

// ------------------------------------------------------------------------ how one of them looks
/** What can be seen of the wall, in the numbers of the wall: left, top, right and bottom. */
type Seen = readonly [number, number, number, number];
const ALL_OF_IT: Seen = [0, 0, W, H];
/** What stands under a thing: its name, its price or who bought it, and the word of the shop. It stands inside what can be seen, whole, or it is not there. */
const Label: React.FC<{i: number; x: number; w: number; seen: Seen; lit: number; said: Sold}> = ({i, x, w, seen, lit, said}) => {
  const q = SALES[i].thing;
  const air = (seen[2] - seen[0]) / 137;
  const [from, to] = [Math.max(2, seen[0] + air - x), Math.min(w - 2, seen[2] - air - x)];
  const room = to - from;
  if (room < 118) return null;
  const slim = room < 180;
  const on = lit > 0.5;
  return (
    <>
      <div style={{...abs(from, 8), ...say(21, on ? C.ink : '#8E8B85', 500)}}>{slim ? q.name.split(',')[0] : q.name}</div>
      {!slim && <div style={{...abs(from, 35), ...say(20, on ? C.soft : '#6E6B66', 400)}}>{said === 'Buy' ? q.price : `${q.who}, Oslo${w > 300 ? `, ${q.price}` : ''}`}</div>}
      <Chip said={said} style={{left: slim ? from : to - 68, top: slim ? 37 : 34}} />
    </>
  );
};
type Look = {
  i: number; b: Box;
  /** 1: it has its light, 0: it is out */ lit: number; said: Sold;
  /** 0: a tile, 1: a bar */ k?: number;
  /** how far its photograph has drawn back to the right. In front of that edge stands what is written on it, in whole words */ s?: number;
  /** the colour of the line, when it is one of the bars */ cover?: string;
  /** what is written on it, up to an edge */ text?: (edge: number) => React.ReactNode;
  /** where its first word ends: the photograph does not draw back before there is room for it */ first?: number;
  /** nothing stands under it */ bare?: boolean;
  seen?: Seen;
  /** what comes out from behind the picture, over the words under it */ behind?: React.ReactNode;
  /** the picture itself is covered: only what came from behind it is left */ covered?: boolean;
};
const Cell: React.FC<Look> = ({i, b, lit, said, k = 0, s: s0 = 0, cover, text, first = 0, bare, seen = ALL_OF_IT, behind, covered}) => {
  if (covered) return <>{behind}</>;
  const [left, top, right, bottom] = seen;
  if (b.y > bottom + 10 || b.y + b.h + 62 < top - 10 || b.x > right + 10 || b.x + b.w < left - 10) return null;
  const open = Math.min(1, s0 * 1.05);
  const s = text && (open >= 1 || open * b.w >= first) ? open : 0;
  const from = b.x + s * b.w;
  const r = [lerp(18, b.h * 0.12, k), lerp(18, b.h / 2, k)];
  const words = s > 0 && text ? text(s >= 1 ? 1e6 : s * b.w) : null;
  return (
    <>
      {cover && s > 0 && <div style={{...abs(b.x, b.y, b.w * s, b.h), background: cover, borderRadius: s >= 1 ? `${r[0]}px ${r[1]}px ${r[1]}px ${r[0]}px` : `${r[0]}px 0 0 ${r[0]}px`}} />}
      {words && <div style={abs(b.x, b.y, 1700, b.h)}>{words}</div>}
      {!bare && s === 0 && b.y + b.h > top - 6 && b.y + b.h + 64 < bottom && <div style={abs(b.x, b.y + b.h, b.w, 62)}><Label i={i} x={b.x} w={b.w} seen={seen} lit={lit} said={said} /></div>}
      {behind}
      {s < 1 && b.w > 0.5 && (
        <div style={{...abs(from, b.y, b.w * (1 - s), b.h), borderRadius: `${s > 0 ? 0 : r[0]}px ${r[1]}px ${r[1]}px ${s > 0 ? 0 : r[0]}px`, overflow: 'hidden', background: C.panel}}>
          <div style={{...abs(b.x - from, 0, b.w, b.h), filter: lit < 0.99 ? `grayscale(${1 - lit}) brightness(${lerp(0.34, 1, lit)})` : undefined}}><Goods i={i} w={b.w} h={b.h} /></div>
        </div>
      )}
    </>
  );
};
const Goods: React.FC<{i: number; w: number; h: number}> = ({i, w, h}) => { const q = SALES[i].thing; return <Photo name={q.photo} w={w} h={h} fx={q.fx} fy={q.fy} zoom={SALES[i].ph > SALES[i].w * 1.5 || w > h * 2 ? 1 : q.zoom} />; };
/** In large. While its bar is not yet as long as the line, the letters are so much smaller that all of them have room. */
const line214 = (b: Box) => () => <div style={{...abs(L.pad, 0, 1600, b.h), ...mid}}><Letters size={Math.min(L.size, (b.w - 1.8 * L.pad) / (17 * ADV))} /></div>;

// ------------------------------------------------------------------------ the file, as it stands
const whole = new Map(WHOLE.map(([n, year, l]) => [n, {year, l}]));
const R = 54; // a line of the file
export const MIDDLE = L.y + L.h / 2; // the height of line 214, small and large, in every part of the film
/** Its place when nothing is chosen, and when 214 is large: pushed up, or down. */
const yFar = (n: number) => MIDDLE - R / 2 + (n - 214) * R;
const yNear = (n: number, below: number) => (n < 214 ? L.y - 8 - (214 - n) * R : below + (n - 215) * R);
const lineBar = (n: number, y: number): Box => ({x: 120, y: y + 9, w: 250 + whole.get(n)!.l.length * 19.2, h: 36});
/** Where the line has its first letter, and the edge of its white bar, while it is a line among others. */
const [LETTER1, EDGE1] = [392.4, 298];
/** Written in whole words, each on its place: `x0` is where the line begins, `a` how wide a letter is. */
const inWords = (l: string, x0: number, a: number, e: number, left: number, style: React.CSSProperties) => [...l.matchAll(/\S+/g)].map((q) => (Math.min(e, W - left) < x0 + (q.index + q[0].length) * a || left + x0 + q.index * a < 0 ? null : <div key={q.index} style={{...abs(x0 + q.index * a, 0, undefined, R), ...style, ...mid}}>{q[0]}</div>));
/** One line of the file, as far as `e`: its year, its number, and its words. */
const lineText = (n: number, h: number, left: number, own?: boolean) => (e: number) => (
  <div style={abs(0, h / 2 - R / 2, 1700, R)}>
    {!own && e >= 134 && left > -4 && <div style={{...abs(0, 0, 134, R), ...code(25.6, '#6A6762'), ...mid, justifyContent: 'flex-end', gap: 22}}><span>{whole.get(n)!.year}</span><span>{n}</span></div>}
    {n === 214 ? wordsIn(e, 32, LETTER1 - 120) > 0 && <div style={{...abs(LETTER1 - 120, 0, 1400, R), ...mid}}><Letters size={32} n={wordsIn(e, 32, LETTER1 - 120)} color="#A5A29C" /></div> : inWords(whole.get(n)!.l, 234, 19.2, e, left, code(32, '#A5A29C'))}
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

/** The white line, the first time: it grows out of its row, and it is deleted from its end to its start. */
export const LineOne = (f: number): Box => flowBox(f, [[0, {x: EDGE1, y: MIDDLE - 29, w: 0, h: 58}], [E.pick, {x: EDGE1, y: MIDDLE - 29, w: 540, h: 58}], [E.near, L], [E.del + 3, {...L, w: 0}]], 0.38);
/** Its letters: how large they are, and how far from the edge the first one stands. */
export const lettersOne = (f: number) => ({size: flow(f, [[0, 32], [E.near, L.size]], 0.396), pad: flow(f, [[0, LETTER1 - EDGE1], [E.near, L.pad]], 0.396)});
/** While it is deleted its end stands this far behind its last letter. */
export const TAIL = 34;
/** When its last letter has gone, what is left of it is the telephone, which opens again. */
export const isPhone = (f: number) => f > E.del && lettersIn(LineOne(f).w - TAIL, L.size, L.pad) === 0;

// ------------------------------------------------------------------------ the telephone and its line
/** From this frame the telephone is drawn with the two bars, in front of the file. */
export const AGAIN = E.back - 6;
/** How far the upper half of the wall goes up to make room for the sentence, and how quick. */
const [LIFT, PART] = [-292, 0.58];
/** Where the telephone is from the moment it was the last of the line until it is the line again. */
export const phoneBox = (f: number): Box => flowBox(f, [[0, {...L, w: LineOne(f).w}], [E.wall, TILE[PHONE]]], 0.56, 0, 1);
export const phoneBack = (f: number): Box => { const b = phoneBox(f); const t = TILE[PHONE]; const q = go(f, E.back, 0.42); return {x: lerp(b.x, L.x, q), y: lerp(b.y + parted(f).up, L.y, q), w: lerp(t.w, L.w, q), h: lerp(t.h, L.h, q)}; };
const parted = (f: number) => { const p = go(f, E.part, PART); return {up: LIFT * p, low: 36 * p}; };
/** Line 214 is the telephone again, and then the telephone is line 214 again: its colour comes back first. */
export const PhoneAgain: React.FC<{f: number}> = ({f}) => {
  if (!isPhone(f)) return null;
  const b = f < AGAIN ? move(phoneBox(f), 0, parted(f).up) : phoneBack(f);
  const k = flow(f, [[0, 1], [E.wall, 0], [E.back, 1]]);
  const lit = f < AGAIN ? 1 - struck(f, failedAt(PHONE) - 1) : struck(f, AGAIN);
  return <Cell i={PHONE} b={b} k={k} s={f >= E.line1 ? 1 : 0} lit={lit} said={f < failedAt(PHONE) ? 'Paid' : 'Failed'} cover={C.ink} text={line214(b)} bare={f < E.wall + 2 || f >= AGAIN} />;
};

// ------------------------------------------------------------------------ the shop is one sheet, and the file lies under it
const REST = SALES.map((_, i) => i).filter((i) => i !== PHONE);
const [ABOVE, BELOW] = [REST.filter((i) => SALES[i].row <= 0), REST.filter((i) => SALES[i].row > 0)];
const EDGE = `0 0 0 2px ${C.hair}, 0 0 90px 30px rgba(0,0,0,.8)`;
/** What the shop is like while people buy, and what it is like when they cannot. */
const buying = (f: number, i: number) => ({lit: struck(f, boughtAt(i) - 1, 1.5), said: f < boughtAt(i) ? 'Buy' : 'Paid'} as const);
const failing = (f: number, i: number) => ({lit: 1 - struck(f, failedAt(i) - 1, 1.5), said: f < failedAt(i) ? 'Paid' : 'Failed'} as const);
const Dark: React.FC<{f: number; list: number[]; seen?: Seen}> = ({f, list, seen}) => <>{list.map((i) => <Cell key={i} i={i} b={TILE[i]} seen={seen} {...failing(f, i)} />)}</>;
/** People buy, the file, one line of it, the shop again, dark, and the file again. */
export const PartOne: React.FC<{f: number}> = ({f}) => {
  if (f < E.near + 4) {
    // the shop is lifted off, and one thing stays: the telephone, which is line 214
    const z = near(f);
    const seen: Seen = [960 - 960 / z, 540 - 540 / z, 960 + 960 / z, 540 + 540 / z];
    const b = flowBox(f, [[0, TILE[PHONE]], [E.file + 2, lineBar(214, yFar(214))]], 0.38, 0, 1);
    const y = -1300 * go(f, E.file, 0.34);
    return (
      <div style={{...abs(0, 0, W, H), transform: z > 1.0005 ? `scale(${z})` : undefined}}>
        {y > -1290 && <div style={{...abs(0, y, W, 1290), background: C.ground, boxShadow: EDGE}}>{REST.map((i) => <Cell key={i} i={i} b={TILE[i]} seen={y < 0 ? ALL_OF_IT : seen} {...buying(f, i)} />)}</div>}
        <Cell i={PHONE} b={b} seen={seen} k={go(f, E.file + 2)} s={go(f, E.file + 8)} first={134} bare={f >= E.file - 5} {...buying(f, PHONE)} text={lineText(214, b.h, b.x, f >= E.pick - 4)} />
      </div>
    );
  }
  if (!isPhone(f) || f > E.back + 22) return null;
  // the telephone opens, and round it the shop: a window that gets as large as the frame
  if (f < E.part - 4) {
    const p = phoneBox(f);
    const w = flowBox(f, [[0, {...L, w: LineOne(f).w, r: 24}], [E.wall + 1, {x: -40, y: -40, w: W + 80, h: H + 80, r: 24}]], 0.56, 0, 1);
    const [dx, dy] = [p.x - TILE[PHONE].x, p.y - TILE[PHONE].y];
    const seen: Seen = [Math.max(w.x, 0) - dx, Math.max(w.y, 0) - dy, Math.min(w.x + w.w, W) - dx, Math.min(w.y + w.h, H) - dy];
    return (
      <>
        <div style={{...abs(w.x, w.y, w.w, w.h), borderRadius: w.r, overflow: 'hidden', background: C.ground, boxShadow: EDGE}}><div style={abs(dx - w.x, dy - w.y)}><Dark f={f} list={REST} seen={seen} /></div></div>
        <PhoneAgain f={f} />
      </>
    );
  }
  // the wall parts: a little for what has to be said, and then all the way
  const {up, low} = parted(f);
  const q = go(f, E.back, 0.4);
  return (
    <>
      <div style={{...abs(0, 611 + lerp(low, 700, q), W, 700), background: C.ground}}><div style={abs(0, -611)}><Dark f={f} list={BELOW} /></div></div>
      <div style={{...abs(0, lerp(up, -1000, q) - 300, W, 990), background: C.ground}}><div style={abs(0, 300)}><Dark f={f} list={ABOVE} /></div></div>
      {f < AGAIN && <PhoneAgain f={f} />}
    </>
  );
};
/** The file. It lies under the shop, whole and still, and makes room for its line in two moves: what is above goes up, what is below goes down. */
export const File: React.FC<{f: number}> = ({f}) => {
  // while the shop is as large as the frame nothing of the file looks out
  const later = f > E.wall + 14;
  if (later && (f < E.back - 7 || f > E.mark + 26)) return null;
  const above = later ? flow(f, [[0, 0], [E.mark - 1, -470]]) : 0;
  const below = later ? 112 * struck(f, E.reason - 1) + 448 * go(f, E.mark - 1) : 0;
  const fade = later ? 0.62 : lerp(1, 0.62, go(f, E.near));
  const aside = flow(f, [[0, 0], [E.near + 1, 790]]);
  return (
    <>
      {[...whole.keys()].filter((n) => n !== 214 && n > 200 && n < 232 && whole.get(n)!.l).map((n) => {
        const y = 9 + (later ? yNear(n, 655) + (n < 214 ? above : below) : flow(f, [[0, yFar(n)], [E.near + 1, yNear(n, 760)], [E.del + 9, n < 214 ? yFar(n) : yFar(n - 1)]]));
        // a line of the file is there or it is not: the frame does not cut it
        return y < -4 || y > H - 32 ? null : <div key={n} style={{...abs(120, y, 1700, 36), opacity: fade}}>{lineText(n, 36, 120)(f < E.near + 12 ? 1130 : 1e6)}</div>;
      })}
      {!later && aside < 640 && BESIDE.map((q) => <div key={q.i} style={{...abs(1330 + aside, 99 + q.i * R, 1700, 36), opacity: fade}}>{besideText(q, 36, 1330 + aside)(1e6)}</div>)}
    </>
  );
};

// ------------------------------------------------------------------------ the shop lights up again
/** What stands under the line when somebody comes to delete it again, and the middle of the button that keeps it. */
export const WARN: Box = {x: L.x, y: L.y + L.h + 14, w: L.w, h: 190};
export const NOTE: Box = {x: L.x, y: WARN.y + WARN.h + 14, w: L.w, h: 168};
export const KEEP = {x: NOTE.x + NOTE.w - 186, y: NOTE.y + 84};
/** From this frame the shop lies over the bars. */
export const HAND = E.lit + 14;
/** The lines over ours, when somebody comes to delete it again. They come down with it. */
export const FileAgain: React.FC<{f: number}> = ({f}) => {
  if (f < E.again - 6 || f > HAND) return null;
  const y0 = flow(f, [[0, -440], [E.again + 2, 0]]);
  return <>{[210, 211, 212].map((n) => { const y = yNear(n, 0) + 9 + y0; return y < -4 ? null : <div key={n} style={{...abs(120, y, 1700, 36), opacity: 0.62}}>{lineText(n, 36, 120)(1e6)}</div>; })}</>;
};
/** The upper edge of the shop, 24 px over its first row. */
const TOP = Math.min(...TILE.map((t) => t.y)) - 24;
/** It comes up from below, dark, and stops where its first row can be seen. When the line is kept it is lit, and goes on until it is the frame. */
export const PartTwo: React.FC<{f: number}> = ({f}) => {
  if (f < E.keep - 6 || f >= E.empty) return null;
  const y = flow(f, [[0, 1420], [E.keep + 2, 912 - TOP], [E.lit, 0]], 0.38);
  const list = SALES.map((_, i) => i);
  // when the reasons come, what stands lower lies farther back: each goes over the thing below it
  const open = f >= E.why[0] - 1;
  if (open) list.sort((a, b) => TILE[b].y + TILE[b].h - TILE[a].y - TILE[a].h);
  return (
    <div style={abs(0, y)}>
      {y > 1 && <div style={{...abs(0, TOP, W, 1600), background: C.ground, boxShadow: EDGE}} />}
      {f < E.fill - 4 && list.map((i) => {
        const T = TILE[i];
        // two waves, both out of the button: the light, and the money
        const on = E.kept + 1 + Math.abs(cx(T) - KEEP.x) / 300;
        const paid = E.paid + Math.floor(Math.hypot(cx(T) - KEEP.x, cy(T) + T.h / 2 - KEEP.y) / 190);
        const a = ANSWERS.find((q) => q.i === i);
        return <Cell key={i} i={i} b={open && a ? move(T, 0, off(a, f)) : T} lit={clamp01(struck(f, on))} said={f < paid ? 'Buy' : 'Paid'}
          behind={open && a ? <Slab a={a} f={f} /> : undefined} covered={open && hidden(i, f)} />;
      })}
      {open && f < E.fill - 4 && ANSWERS.filter((a) => a.i < 0).map((a) => <Slab key={a.i} a={a} f={f} />)}
      {f >= E.fill - 4 && <Fill f={f} />}
    </div>
  );
};

// ------------------------------------------------------------------------ out from behind each thing comes its reason
/** It comes the way "It had a reason." came: down, from behind what it belongs to. It goes on until the thing below it is covered. */
type Answer = {i: number; x: number; w: number; /** the lower edge of its thing */ top: number; end: number; why: string};
const X = (col: number) => 854 + col * 232;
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
/** Ours is first, and then its neighbours, outwards: one, two, four, eight, as people bought. */
const TURN = ranks(ANSWERS.map((a) => [a.x + a.w / 2, a.top - 106] as const));
const outAt = (a: Answer) => inRounds(TURN[ANSWERS.indexOf(a)], E.why);
const out = (a: Answer, f: number) => struck(f, outAt(a) - 1, 0.9);
/** The things of which only the lower edge looks into the frame go up and out while their answers come. */
const off = (a: Answer, f: number) => (a.top < 0 ? -48 * out(a, f) : 0);
/** Nothing of a thing looks out between the answers that have gone over it. */
const hidden = (i: number, f: number) => { const T = TILE[i]; const over = ANSWERS.filter((a) => a.top < T.y + T.h - 4 && a.end > T.y + 4 && a.x < T.x + T.w && a.x + a.w > T.x); return over.length > 0 && over.every((a) => out(a, f) > 0.985); };
const SPACE = 12;
/** At both sides of the frame the words of an answer stay inside it. */
const Words: React.FC<{a: Answer}> = ({a}) => {
  const x = Math.max(14, a.x + (a.w > 300 ? 30 : 18));
  const low = Math.min(a.end, H) - (a.w > 300 ? 28 : 22);
  return <div style={abs(0, 0, W, 0)}><div style={{position: 'absolute', left: x, bottom: -low, width: Math.min(W - 6, a.x + a.w - 6) - x, ...say(a.w > 300 ? 50 : 30, C.black, 600), letterSpacing: '-0.02em', whiteSpace: 'normal'}}>{a.why}</div></div>;
};
/** About how high they are, in whole lines. */
const tall = (a: Answer) => { const z = a.w > 300 ? 50 : 30; return Math.ceil((a.why.length * 0.54 * z) / (a.w - 40)) * z * 1.2 + 24; };
const Slab: React.FC<{a: Answer; f: number}> = ({a, f}) => {
  const p = out(a, f);
  if (p < 0.002) return null;
  const h = a.end - a.top;
  return (
    <div style={{...abs(a.x, a.top, a.w, h), overflow: 'hidden'}}>
      <div style={{...abs(0, (p > 0.998 ? 0 : p - 1) * h), width: a.w, height: h}}>
        <div style={{...abs(0, SPACE, a.w, h - SPACE), background: C.reason, borderRadius: '12px 60px 60px 12px'}} />
        {(p - 1) * h + Math.min(a.end, H) - a.top - tall(a) >= 0 && <div style={abs(-a.x, -a.top)}><Words a={a} /></div>}
      </div>
    </div>
  );
};
/** They grow together until there is nothing else. */
const Fill: React.FC<{f: number}> = ({f}) => {
  const q = go(f, E.fill, 0.536);
  const top = (a: Answer) => lerp(a.top + SPACE, a.top < 100 ? -2 : a.top - 1, q);
  return <>{ANSWERS.map((a) => <div key={a.i} style={{...abs(a.x - 11 * q, top(a), a.w + 22 * q, a.end + 2 * q - top(a)), background: C.reason, borderRadius: `${12 * (1 - q)}px ${60 * (1 - q)}px ${60 * (1 - q)}px ${12 * (1 - q)}px`}} />)}{ANSWERS.map((a) => <Words key={a.i} a={a} />)}</>;
};
