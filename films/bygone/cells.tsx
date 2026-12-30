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
  const k = j ? go(t - list[j].at, 5, 0.368) : 1;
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

// ------------------------------------------------------------------------ how the telephone gets to its line, and back
type Step = readonly [at: number, to: Box];
const place = (f: number, keys: readonly Step[], w = 0.38): Box => flowBox(f, keys, w, 0, 1);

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

/** The white line, the first time: it grows out of its row, and it is deleted from its end to its start. */
export const LineOne = (f: number): Box => flowBox(f, [[0, {x: L.x, y: 356, w: 0, h: 58}], [E.pick, {x: L.x, y: 356, w: 540, h: 58}], [E.near, L], [E.del + 3, {...L, w: 0}]], 0.38);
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

/** While nobody can pay, one of them tries again, and then another one: its colour comes back for a moment. */
const tries = (f: number, i: number) => { const u = (f + 192 - ((i * 11) % 32) * 6) % 192; return u < 3 ? u / 3 : u < 9 ? 1 : clamp01(1 - (u - 9) / 6); };
/** From this frame the telephone is drawn with the two bars, in front of the file. */
export const AGAIN = E.back - 6;
/** When the upper half of the wall makes room for the sentence, and how far it goes. */
const [ROOM, LIFT] = [E.nobody - 5, -292];
/** Where the telephone is from the moment it was the last of the line until it is the line again. */
export const phoneBox = (f: number): Box => place(f, [[0, {...L, w: LineOne(f).w}], [E.wall + 1, TILE[PHONE]], [ROOM, move(TILE[PHONE], 0, LIFT)], [E.back, L]]);
/** Line 214 is the telephone again, and then the telephone is line 214 again. */
export const PhoneAgain: React.FC<{f: number}> = ({f}) => {
  if (!isPhone(f)) return null;
  const T = TILE[PHONE];
  const out = E.dark - 3 + after(cx(T), cy(T), 380, 385, 180, 11);
  const dim = ramp(f, out, out + 4);
  const b = phoneBox(f);
  return <Cell n={PHONE} b={b} k={flow(f, [[0, 1], [E.wall, 0], [E.back, 1]])} s={f > E.line1 + 1 ? 1 : 0} turn={f === E.line1 + 1 ? 0.62 : 0} glow={go(f, E.back - 5)} cover={C.ink} text={line214(b.h)}
    cap={flow(f, [[0, 0], [E.wall + 6, 1], [E.back - 5, 0]])} dim={dim} lit={dim < 1 ? 0 : tries(f, PHONE)} t={people(f, out, PHONE)} />;
};

// ------------------------------------------------------------------------ the shop is one sheet, and the file lies under it
/** Everything that belongs to a sheet goes with it, at the same time and at the same speed. So a hundred things are one move. */
const REST = SALES.map((_, i) => i).filter((i) => i !== PHONE);
const [ABOVE, BELOW] = [REST.filter((i) => SALES[i].row <= 0), REST.filter((i) => SALES[i].row > 0)];
const EDGE = `0 0 0 2px ${C.hair}, 0 0 90px 30px rgba(0,0,0,.8)`;
const Tiles: React.FC<{f: number; list: number[]}> = ({f, list}) => <>{list.map((i) => {
  const T = TILE[i];
  const out = E.dark - 3 + after(cx(T), cy(T), 380, 385, 180, 11);
  const dim = f < 80 ? 0 : ramp(f, out, out + 4);
  return <Cell key={i} n={i} b={T} k={0} cap={1} dim={dim} lit={dim < 1 ? 0 : tries(f, i)} t={people(f, out, i)} />;
})}</>;
/** Shop, file, one line, shop, dark, and the file again: frames 0 to 200. */
export const PartOne: React.FC<{f: number}> = ({f}) => {
  // the shop goes up, and one thing stays: the telephone, which is line 214
  if (f < E.near + 4) {
    const b = place(f, [[0, TILE[PHONE]], [E.file + 2, lineBar(214, yFar(214))]]);
    const y = -1300 * go(f, E.file, 0.34);
    return (
      <>
        {y > -1290 && <div style={{...abs(0, y, W, 1290), background: C.ground, boxShadow: EDGE}}><Tiles f={f} list={REST} /></div>}
        <Cell n={PHONE} b={b} k={go(f, E.file + 2)} s={go(f, E.file + 8)} first={134} cap={1 - go(f, E.file - 5)} t={people(f, 1e6, PHONE)} text={lineText(214, b.h, b.x, f >= E.pick - 4)} />
      </>
    );
  }
  if (!isPhone(f) || f > E.back + 22) return null;
  // the telephone opens, and round it the shop: a window that gets as large as the frame
  if (f < ROOM - 6) {
    const p = phoneBox(f);
    const w = flowBox(f, [[0, {...L, w: LineOne(f).w, r: 24}], [E.wall + 3, {x: -40, y: -40, w: W + 80, h: H + 80, r: 24}]], 0.38, 0, 1);
    return (
      <>
        <div style={{...abs(w.x, w.y, w.w, w.h), borderRadius: w.r, overflow: 'hidden', background: C.ground, boxShadow: EDGE}}><div style={abs(p.x - TILE[PHONE].x - w.x, p.y - TILE[PHONE].y - w.y)}><Tiles f={f} list={REST} /></div></div>
        <PhoneAgain f={f} />
      </>
    );
  }
  // the wall parts: a little for what somebody says, and then all the way
  const up = flow(f, [[0, 0], [ROOM, LIFT], [E.back, -1000]]), low = flow(f, [[0, 0], [ROOM, 36], [E.back, 700]]);
  return (
    <>
      <div style={{...abs(0, 611 + low, W, 700), background: C.ground}}><div style={abs(0, -611)}><Tiles f={f} list={BELOW} /></div></div>
      <div style={{...abs(0, up - 300, W, 990), background: C.ground}}><div style={abs(0, 300)}><Tiles f={f} list={ABOVE} /></div></div>
      {f < AGAIN && <PhoneAgain f={f} />}
    </>
  );
};
/** The file. It lies under the shop, whole and still, and makes room for its line in two moves: what is above goes up, what is below goes down. */
export const File: React.FC<{f: number}> = ({f}) => {
  if (f > E.wall + 24 && f < E.back - 7 || f > E.mark + 26) return null;
  const later = f > E.wall + 24;
  const above = later ? flow(f, [[0, 0], [E.mark - 1, -470]]) : 0;
  const below = later ? flow(f, [[0, 0], [E.reason + 1, 50], [E.mark - 1, 530]]) : 0;
  const fade = later ? 0.62 : lerp(1, 0.62, go(f, E.near));
  const aside = flow(f, [[0, 0], [E.near + 1, 790]]);
  return (
    <>
      {[...whole.keys()].filter((n) => n !== 214 && n > 200 && n < 232 && whole.get(n)!.l).map((n) => {
        const y = 9 + (later ? yNear(n, 652) + (n < 214 ? above : below) : flow(f, [[0, yFar(n)], [E.near + 1, yNear(n, 742)], [E.del + 9, n < 214 ? yFar(n) : yFar(n - 1)]]));
        // a line of the file is there or it is not: the frame does not cut it
        return y < -4 || y > H - 32 ? null : <div key={n} style={{...abs(120, y, 1700, 36), opacity: fade}}>{lineText(n, 36, 120)(f < E.near + 12 ? 1130 : 1e6)}</div>;
      })}
      {!later && aside < 640 && BESIDE.map((q) => <div key={q.i} style={{...abs(1330 + aside, 99 + q.i * R, 1700, 36), opacity: fade}}>{besideText(q, 36, 1330 + aside)(1e6)}</div>)}
    </>
  );
};

// ------------------------------------------------------------------------ the shop lights up again, and it stands
/** The button that does it. */
export const KEEP = {x: 1578, y: 788};
export const WARN: Box = {x: L.x, y: L.y + L.h + 14, w: 1466, h: L.h};
export const NOTE: Box = {x: L.x, y: 704, w: 1466, h: 168};
/** The things of which only the lower edge looks into the frame go up and out while their answers come. */
const off = (i: number, f: number) => { const a = ANSWERS.find((q) => q.i === i); return a && a.top < 0 ? -48 * go(f, outAt(a) + 1) : 0; };
const X = (col: number) => 854 + col * 232;
/** From this frame the shop lies over the bars. */
export const HAND = E.lit + 16;
/** The lines over ours, when somebody comes to delete it again. They come down with it. */
export const FileAgain: React.FC<{f: number}> = ({f}) => {
  if (f < E.again - 4 || f > HAND) return null;
  const y0 = flow(f, [[0, -440], [E.again + 2, 0]]);
  return <>{[208, 210, 211, 212].map((n) => { const y = yNear(n, 0) + 9 + y0; return y < -4 ? null : <div key={n} style={{...abs(120, y, 1700, 36), opacity: 0.62}}>{lineText(n, 36, 120)(1e6)}</div>; })}</>;
};
/** The upper edge of the shop, 24 px over its first row. */
const TOP = Math.min(...TILE.map((t) => t.y)) - 24;
/** The shop comes up from below, dark, and stops where its first row can be seen. When the line is kept it is lit, and goes on until it is the frame. Frames 610 to the end of the wall. */
export const PartTwo: React.FC<{f: number}> = ({f}) => {
  if (f < E.keep - 6 || f >= E.close) return null;
  const y = flow(f, [[0, 1420], [E.keep, 895 - TOP], [E.lit, 0]], 0.36);
  const list = SALES.map((_, i) => i);
  // when the answers come, what stands lower lies farther back: each answer goes over the thing below it
  if (f >= E.all - 10) list.sort((a, b) => TILE[b].y + TILE[b].h - TILE[a].y - TILE[a].h);
  return (
    <div style={abs(0, y)}>
      {y > 1 && <div style={{...abs(0, TOP, W, 1600), background: C.ground, boxShadow: EDGE}} />}
      {f < E.fill - 4 && list.map((i) => {
        const T = TILE[i];
        // two waves, both out of the button: the light, and the money
        const at = E.lit - 5 + Math.abs(cx(T) - KEEP.x) / 330;
        const paid = go(f, E.paid + Math.hypot(cx(T) - KEEP.x, cy(T) + T.h / 2 - KEEP.y) / 105, 0.5);
        return <Cell key={i} n={i} t={130} paid={paid} k={0} cap={1} b={f < E.all - 6 ? T : move(T, 0, off(i, f))} dim={1 - ramp(f, at - 3, at + 3)}
          behind={f < E.all - 6 ? undefined : <Slab a={ANSWERS.find((q) => q.i === i)} f={f} />} covered={f >= E.all && hidden(i, f)} />;
      })}
      {f >= E.all - 6 && f < E.fill - 4 && ANSWERS.filter((a) => a.i < 0).map((a) => <Slab key={a.i} a={a} f={f} />)}
      {f >= E.fill - 4 && <Fill f={f} />}
    </div>
  );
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
const hidden = (i: number, f: number) => { const T = TILE[i]; const over = ANSWERS.filter((a) => a.top < T.y + T.h - 4 && a.end > T.y + 4 && a.x < T.x + T.w && a.x + a.w > T.x); return over.length > 0 && over.every((a) => go(f, outAt(a), 0.396) > 0.985); };
const GAP = 12;
/** Ours is first, and then its neighbours, outwards. */
const outAt = (a: Answer) => E.all + Math.hypot(a.x + a.w / 2 - 960, a.top - 615) / 62;
/** At both sides of the frame the words of an answer stay inside it. */
const Words: React.FC<{a: Answer}> = ({a}) => {
  const x = Math.max(14, a.x + (a.w > 300 ? 30 : 18));
  const low = Math.min(a.end, H) - (a.w > 300 ? 28 : 22);
  return <div style={abs(0, 0, W, 0)}><div style={{position: 'absolute', left: x, bottom: -low, width: Math.min(W - 6, a.x + a.w - 6) - x, ...say(a.w > 300 ? 50 : 30, C.black, 600), letterSpacing: '-0.02em', whiteSpace: 'normal'}}>{a.why}</div></div>;
};
/** About how high they are, in whole lines. */
const tall = (a: Answer) => { const z = a.w > 300 ? 50 : 30; return Math.ceil((a.why.length * 0.54 * z) / (a.w - 40)) * z * 1.2 + 24; };
const Slab: React.FC<{a?: Answer; f: number}> = ({a, f}) => {
  const p = a ? go(f, outAt(a), 0.396) : 0;
  if (!a || p < 0.002) return null;
  const h = a.end - a.top;
  return (
    <div style={{...abs(a.x, a.top, a.w, h), overflow: 'hidden'}}>
      <div style={{...abs(0, (p > 0.998 ? 0 : p - 1) * h), width: a.w, height: h}}>
        <div style={{...abs(0, GAP, a.w, h - GAP), background: C.reason, borderRadius: '12px 60px 60px 12px'}} />
        {(p - 1) * h + Math.min(a.end, H) - a.top - tall(a) >= 0 && <div style={abs(-a.x, -a.top)}><Words a={a} /></div>}
      </div>
    </div>
  );
};
/** All the words, on their places in the full frame: the last picture begins with them. */
export const AnswerWords: React.FC = () => <>{ANSWERS.map((a) => <Words key={a.i} a={a} />)}</>;
/** They grow together until there is nothing else. */
const Fill: React.FC<{f: number}> = ({f}) => {
  const q = go(f, E.fill, 0.536);
  const top = (a: Answer) => lerp(a.top + GAP, a.top < 100 ? -2 : a.top - 1, q);
  return <>{ANSWERS.map((a) => <div key={a.i} style={{...abs(a.x - 11 * q, top(a), a.w + 22 * q, a.end + 2 * q - top(a)), background: C.reason, borderRadius: `${12 * (1 - q)}px ${60 * (1 - q)}px ${60 * (1 - q)}px ${12 * (1 - q)}px`}} />)}<AnswerWords /></>;
};
