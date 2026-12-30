// The whole film is one picture that never stops being the same picture. What is in it is there from the frame it first comes in until it has become
// something else; where it is, is a function of the frame. `flow` hands the speed on from one move to the next. There are no scenes and no cuts.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, lerp, press, ramp} from '../../src/engine/motion';
import {AGAIN, AnswerWords, HAND, KEEP, LineOne, NOTE, PartOne, PartTwo, PhoneAgain, TAIL, WARN, isPhone, mid, phoneBox, round, spotOf} from './cells';
import {Letter, Review, Ticket, byNo, type Doc} from './docs';
import {flow, flowBox, go, type Box} from '../../src/engine/flow';
import {ADV, C, Cursor, Face, H, Letters, MARK, Photo, Say, Spell, THINGS, W, abs, code, lettersIn, say, useWide, type Wide} from './kit';
import {FILE as NAME, LAST_FIVE, LAST_TIME, NEAR, PAIRS} from './lines';
import {L} from './parts';
import {Asked, CODE, Foot, Head, ROW, Side} from './screen';
import {AT, Keyboard, Shop, Strip, Well, pinAt, ring} from './scenes';
import {E} from './timing';

type D<K> = Extract<Doc, {k: K}>;
type Part = React.FC<{f: number}>;
type Measured = React.FC<{f: number; m: Wide}>;
const on = (b: Box): React.CSSProperties => abs(b.x, b.y, b.w, b.h);

// ------------------------------------------------------------------------ the two bars
// The white one is a line of code, the orange one its reason. They are the same two things from the first line to the mark in the window.
const M = {x: 130, y: 130, h: 820};
const half = (M.h * (1 - MARK.gap)) / 2;
const UP: Box = {x: M.x, y: M.y, w: M.h * MARK.top, h: half};
const LOW: Box = {x: M.x, y: M.y + half + M.h * MARK.gap, w: M.h * MARK.w, h: half};
/** The small mark at the top left of the window. */
const TINY = {x: 94, y: 93, h: 38};
/** When it goes to the window the mark goes as one thing, not as two. */
const small = (f: number) => go(f, E.window - 2, 0.46);
const asMark = (f: number, b: Box): Box => {
  const p = small(f);
  const k = lerp(1, TINY.h / M.h, p);
  return {x: lerp(M.x, TINY.x, p) + (b.x - M.x) * k, y: lerp(M.y, TINY.y, p) + (b.y - M.y) * k, w: b.w * k, h: b.h * k};
};
/** Until this frame the white one is the telephone, which has just become a line. */
const BAR = E.mark - 9;
const white = (f: number): Box => (f < 140 ? LineOne(f) : f < BAR ? phoneBox(f) : asMark(f, flowBox(f, [[0, L], [E.mark, UP]], 0.5)));
const orange = (f: number): Box => asMark(f, flowBox(f, [[0, L], [E.reason, {...L, y: L.y + L.h + 14}], [E.mark + 1, LOW]], 0.5));
/** From this frame the file lies over the rest of the window, and opens over it. */
const OPEN = E.ask - 6;

/** What stands in a half of the mark: lines above, their reasons below. Before that it is only our line. A row is there when all of it has room in the shape. */
const Half: React.FC<{f: number; b: Box; k: 0 | 1; m: Wide}> = ({f, b, k, m}) => {
  const p = go(f, E.mark, 0.46);
  const z = f < E.window - 14 ? 1 : lerp(1, TINY.h / M.h, small(f));
  const [w, h] = [b.w / z, b.h / z];
  const room = (y: number) => (Math.abs(y) > h / 2 - 12 ? 0 : w - h / 2 + Math.sqrt(Math.max(0, (h / 2) ** 2 - y ** 2)));
  return (
    <div style={{...on(b), background: k ? C.reason : C.ink, borderRadius: round(b.h), overflow: 'hidden'}}>
      <div style={{...abs(0, b.h / 2), transform: `scale(${z})`, transformOrigin: '0 0'}}>
        {PAIRS.map((pair, i) => {
          const d = i - 2;
          const x = lerp(L.pad, 46, p);
          const y = d * lerp(230, 76, p);
          const one = k ? m(pair[1], -0.03) : pair[0].length * ADV;
          const size = d ? 44 : Math.min(lerp(118, 44, p), (w - x - 34) / one);
          if (d && (p < 0.3 || room(Math.abs(y) + 0.5 * size) < x + one * size + 8)) return null;
          return <div key={i} style={{...abs(x, y - 95, 1500, 190), opacity: 1 - 0.72 * Math.min(1, Math.abs(d) * 1.5), ...mid}}><div style={{...(k ? say(118, C.black, 600) : code(118, C.black)), transform: `scale(${size / 118})`, transformOrigin: '0 50%'}}>{pair[k]}</div></div>;
        })}
      </div>
    </div>
  );
};
/** The line while a hand is at it: it is chosen letter by letter, and deleted letter by letter from its end. The bar ends where the letters end. */
const Bars: Measured = ({f, m}) => {
  const a = white(f);
  if (f < 140) {
    if (a.w < 1 || isPhone(f)) return null;
    const size = flow(f, [[0, 32], [E.near, L.size]], 0.5);
    const pad = flow(f, [[0, 94.4], [E.near, L.pad]], 0.5);
    const deleting = f > E.del - 3;
    const n = deleting ? lettersIn(a.w - TAIL, size, pad) : f < E.pick + 12 ? lettersIn(a.w, size, pad) : 17;
    if (!n) return null;
    const w = n < 17 && !deleting ? pad + n * ADV * size : a.w;
    return <div style={{...on({...a, w}), background: C.ink, borderRadius: n < 17 && !deleting ? `${a.h * 0.12}px 0 0 ${a.h * 0.12}px` : round(a.h), overflow: 'hidden'}}><div style={{...abs(pad, 0, 1500, a.h), ...mid}}><Letters size={size} n={n} caret={deleting} /></div></div>;
  }
  if (f < AGAIN || f > E.ask + 22) return null;
  const b = orange(f);
  // the orange one lies under the white one until it comes down from there
  const under = f < BAR ? {...b, x: a.x + 2, w: Math.min(b.w, a.w - 4)} : b;
  return <>{f >= E.reason - 5 && <Half f={f} b={under} k={1} m={m} />}{f < BAR ? <PhoneAgain f={f} /> : <Half f={f} b={a} k={0} m={m} />}</>;
};
/** The number of the line, on its left. */
const Num: Part = ({f}) => {
  if (f < E.pick - 4 || (f > E.mark + 14 && f < E.again - 8) || f > E.lit + 16) return null;
  const x = f < 300 ? flow(f, [[0, 0], [E.del + 9, -320], [E.line1, 0], [E.mark, -320]]) : flow(f, [[0, -320], [E.again + 2, 0], [E.lit, -320]]);
  if (x < -136) return null;
  const s = f < 100 ? flow(f, [[0, 25.6 / 66], [E.near, 1]], 0.5) : 1;
  const c = ramp(f, E.pick - 4, E.pick + 2);
  return <div style={{...abs(x, L.y, L.x - 44, L.h), ...code(66, `rgb(${lerp(106, 244, c)},${lerp(103, 243, c)},${lerp(98, 240, c)})`), ...mid, justifyContent: 'flex-end'}}><span style={{transform: `scale(${s})`, transformOrigin: '100% 50%'}}>214</span></div>;
};

// ------------------------------------------------------------------------ round the line: the file's own frame, the keyboard, and what people say
const Tabs: Part = ({f}) => {
  if (f > 90) return null;
  const y = flow(f, [[0, -96], [E.file + 2, 0], [E.near + 1, -110]]);
  const x = flow(f, [[0, 1990], [E.file - 1, 1290], [E.near + 1, 2080]]);
  return (
    <>
      <div style={{...abs(x, 0, 700, H), background: '#0B0B0C', boxShadow: `-2px 0 0 ${C.hair}`}} />
      <div style={{...abs(0, y, W, 70), background: '#131314', boxShadow: `0 2px 0 ${C.hair}`, zIndex: 5}}>
        {y > -18 && <><div style={{...abs(298, 0, 460, 70), ...code(26, C.ink, 500), ...mid}}>{NAME}</div><div style={{...abs(1330, 0, 460, 70), ...code(26, C.soft), ...mid}}>payments/banks.ts</div></>}
      </div>
    </>
  );
};
const Keys: Part = ({f}) => {
  const y = f < 200 ? flow(f, [[0, 1130], [E.near + 5, 736], [E.del + 9, 1130]], 0.52) : flow(f, [[0, 1130], [E.again + 3, 736], [E.keep - 1, 1130]], 0.52);
  return y > 1085 ? null : <Keyboard y={y} down={Math.max(press(f, E.del, 4), press(f, E.del2, 4))} />;
};
/** It is said word by word. The first time it goes the way the line goes: the end of the line takes its words with it. */
const Useless: Part = ({f}) => {
  const second = f > 300;
  const at = second ? E.again + 12 : E.say - 3;
  if (f < at || f > (second ? E.del2 + 18 : E.del + 16)) return null;
  const w = second ? W : white(f).w;
  return <div style={{...abs(L.x + 4, L.y + L.h + 54), ...say(96, C.ink, 500)}}>{['Looks', ' useless.'].map((t, i) => <span key={t} style={{visibility: f >= at + i * 3 && w > [420, 640][i] ? 'visible' : 'hidden'}}>{t}</span>)}</div>;
};
/** The upper half of the wall goes up, and where it has made room somebody says it. It stands there whole until the lines are in their places over it and under it, and goes in one go. */
const Nobody: Part = ({f}) => (f < E.nobody - 1 || f >= E.line1 ? null : (
  <div style={{...abs(0, 472, W), ...say(140, C.ink, 500), textAlign: 'center'}}>
    {['Nobody', 'in', 'Oslo', 'can', 'pay.'].map((w, i) => <span key={w} style={{visibility: f >= E.nobody + i * 2 ? 'visible' : 'hidden'}}>{i ? ' ' : ''}{w}</span>)}
  </div>
));

// ------------------------------------------------------------------------ the name, and the window that opens out of the mark
const Name: Part = ({f}) => {
  if (f < E.name - 4 || f > E.ask + 22) return null;
  // up to the top edge first, and then along it. It is on its place before the window comes up under it
  const k = go(f, E.window - 6, 0.55);
  const s = lerp(1, 30 / 244, k);
  return <div style={{...abs(lerp(930, 138, go(f, E.window + 1, 0.55)), lerp(350, 94, k)), ...say(244, C.ink, 600), letterSpacing: `${lerp(-0.05, -0.02, k)}em`, transform: `scale(${s})`, transformOrigin: '0 0'}}><Spell f={f} at={E.name - 4}>Bygone</Spell></div>;
};
const Knows: Part = ({f}) => (f < E.knows - 2 || f > E.window ? null : <div style={{...abs(944, 652), ...say(62, C.ink, 500)}}><Say f={f} at={E.knows - 1} out={E.window - 14}>Knows why every line is there.</Say></div>);

const WIN = {x: 64, y: 60};
/** One row of the file, in the window and outside it: one size of letters that grows with the row. */
const rowIn = (n: number) => WIN.y + CODE.y + NEAR.findIndex(([k]) => k === n) * ROW + ROW / 2;
const rowOut = (n: number) => (n < 214 ? L.y - 8 - (214 - n) * 54 : L.y + L.h + 14 + (n - 215) * 54) + 27;
/** A row of code is in the frame, or it is not there. */
const inside = (y: number) => y > 12 && y < H - 12;
const Rows: React.FC<{f: number; top?: number}> = ({f, top = 0}) => (
  <>{NEAR.filter(([n, , l]) => n < 221 && l).map(([n, year, l]) => {
    if (n === 214 && f > E.point - 9) return null;
    const d = Math.abs(n - 214) * 0.35;
    const off = Math.max(0, 7 - Math.abs(n - 214)) * 0.5;
    const x = flow(f, [[0, WIN.x + CODE.x + 140], [E.ask + 1 + d, 298]]);
    const y = n === 214 ? rowIn(n) : flow(f, [[0, rowIn(n)], [E.ask - 3 + d, rowOut(n)], [E.dive1 - 3 + off, rowOut(n) + (n < 214 ? -420 : 760)]]);
    const s = flow(f, [[0, 22 / 32], [E.ask + 1 + d, 1]]);
    return !inside(y) || y - 22 < top ? null : (
      <div key={n} style={{...abs(x, y - 27), transform: `scale(${s})`, transformOrigin: '0 50%', height: 54, opacity: lerp(1, 0.5, go(f, E.ask + 4))}}>
        <div style={{...abs(-192, 0, 84, 54), ...code(28, year < 2018 ? '#4E4C49' : C.dim), ...mid}}>{year}</div>
        <div style={{...abs(-96, 0, 84, 54), ...code(28, C.dim), ...mid}}>{n}</div>
        {n === 214 ? <div style={{...abs(38.4, 0, 900, 54), ...mid}}><Letters size={32} color="#C9C7C2" /></div> : <div style={{...code(32, l.trim().startsWith('//') ? C.dim : '#C9C7C2'), height: 54, ...mid}}>{l}</div>}
      </div>
    );
  })}</>
);
const Window: Part = ({f}) => {
  if (f < E.window - 7 || f > E.ask + 22) return null;
  // whole from the first frame: it waits behind the orange half of the mark, small, and gets large when the mark gets small
  const q = go(f, E.window + 3, 0.36);
  const s = lerp(0.36, 1, q);
  const [ox, oy] = [lerp(176, WIN.x, q), lerp(585, WIN.y, q)];
  const shop = flow(f, [[0, 1990], [E.window + 3, 1010]], 0.4);
  return (
    <>
      {shop < 1930 && <div style={{...abs(shop, 170), filter: 'brightness(.86)'}}><Shop w={1100} h={1100} down={0} /></div>}
      <div style={{...abs(0, 0), transform: q > 0.999 ? undefined : `translate(${ox - WIN.x * s}px, ${oy - WIN.y * s}px) scale(${s})`, transformOrigin: '0 0'}}>
        <div style={{...abs(WIN.x, WIN.y, 1540, 960), borderRadius: 28, background: '#0E0E0F', overflow: 'hidden', boxShadow: `inset 0 0 0 2px ${C.hair}, 0 30px 120px 30px rgba(0,0,0,.85)`}}>
          <Side count={ramp(f, E.window - 4, E.window + 28, ease.out)} /><Head /><Asked /><Foot />
        </div>
        {f < OPEN && <Rows f={f} />}
      </div>
    </>
  );
};
/** The file is a sheet of its own in the window. When its line grows the sheet opens over everything beside it, until it is the ground. */
const Sheet: Part = ({f}) => {
  if (f < OPEN || f > E.dive1 + 16) return null;
  const b = flowBox(f, [[0, {x: WIN.x + 278, y: WIN.y + 87, w: 812, h: 711}], [E.ask + 1, {x: -80, y: -80, w: 2080, h: 1240}]], 0.42);
  const d = 1 - ramp(f, E.ask, E.ask + 12);
  return (
    <>
      <div style={{...on(b), background: `rgb(${14 * d},${14 * d},${15 * d})`, boxShadow: b.w > 830 ? '0 0 0 2px #46464B, 0 0 110px 30px rgba(0,0,0,.9)' : undefined}} />
      <Rows f={f} top={b.y} />
    </>
  );
};

// ------------------------------------------------------------------------ the line in the window, its one control, and the way back through ten years
const STOP = {s: 1.32, x: 960 - 380 * 1.32, y: 404 - 260 * 1.32}; // where the first paper lies when we have stopped at it
const chosen = (f: number): Box => flowBox(f, [[0, {x: 490, y: rowIn(214) - 23.5, w: 0, h: 47}], [E.point, {x: 490, y: rowIn(214) - 23.5, w: 534, h: 47}], [E.ask + 1, {x: 242, y: L.y, w: 1234, h: L.h}], [E.dive1 + 1, {x: STOP.x, y: STOP.y + 212 * STOP.s, w: 760 * STOP.s, h: 41 * STOP.s}]]);
/** In to the letter, and at last so near that it is the ground. */
export const eyeAt = (f: number) => flow(f, [[0, 1.96], [E.dive3, AT.letter.dep], [E.read - 5, AT.letter.dep + 1.4766, 0.4]], 0.42);
/** How quickly the hand pulls the year. The documents and the year go exactly with it. */
const PULL = 0.27;
/** To the side: along to 2021 while the year is pulled, and on to the letter, so that what we leave goes out on the other side. */
export const swing = (f: number) => flow(f, [[0, AT.review.lat], [E.dive2, AT.ticket.lat, PULL], [E.dive3 - 1, AT.letter.lat]], 0.42);
/** The papers come in from outside while the question is still open, so that they stand behind the line when it closes. */
export const wideAt = (f: number) => 1 + 6 * (1 - go(f, E.choose - 6, 0.34));
const [Y1, Y2, Y3] = [2024.45, 2021.2, 2019.86];
const yearAt = (f: number) => flow(f, [[0, 2026.9], [E.dive1 + 3, Y1], [E.dive2, Y2, PULL], [E.dive3, Y3]], 0.44);
const HITS = [2026.1, Y1, 2022.66, Y2, Y3];
const ASK = ['Why is it here?', 'Who wrote it?', 'What breaks without it?'];
const MENU: Box = {x: 1000, y: 504, w: 852, h: 462, r: 48};
const Past: Part = ({f}) => {
  if (f < E.press + 6 || f >= E.answer - 8) return null;
  return <Well eye={eyeAt(f)} cx={swing(f)} wide={wideAt(f)} lit={lerp(0.5, 1, go(f, E.dive1 + 2, 0.4))} stops={f < E.dive2 - 10 ? [] : [
    {...AT.ticket, w: 620, h: 640, s: 1.04, node: <Ticket d={{...(byNo('2093') as D<'ticket'>), state: f < E.dive2 + 26 ? 'Open' : 'Fixed'}} />},
    {...AT.letter, w: 820, h: 1060, s: 0.96, top: 185, dy: flow(f, [[0, 16], [E.read - 5, 36 - 404, 0.4]]), node: <Letter mark={go(f, E.mark1, 0.42) + go(f, E.read2, 0.42)} />},
  ]} />;
};
/** The question that is chosen, as a row of the menu. */
const ROW1: Box = {x: MENU.x + 24, y: MENU.y + 24, w: 804, h: 128, r: 32};
const Menu: Part = ({f}) => {
  if (f < E.press - 4 || f >= HOT) return null;
  // it comes out from behind the button with its three questions in it, as large as there is room for. When one is chosen it draws together to that one
  const list = flowBox(f, [[0, {x: 1484, y: L.y + 8, w: 330, h: 174, r: 80}], [E.press + 2, MENU], [E.choose + 4, ROW1]], 0.48);
  const k = f < E.press + 14 ? Math.min(list.w / MENU.w, list.h / MENU.h) : 1;
  const [dx, dy] = f < E.press + 14 ? [(list.w - MENU.w * k) / 2, (list.h - MENU.h * k) / 2] : [MENU.x - list.x, MENU.y - list.y];
  const hot = go(f, E.choose - 6, 0.55);
  const c = ramp(f, E.choose + 2, HOT);
  return (
    <div style={{...on(list), borderRadius: list.r, background: `rgb(${lerp(28, 56, c)},${lerp(28, 56, c)},${lerp(30, 61, c)})`, boxShadow: `inset 0 0 0 2px rgba(58,58,62,${1 - c})`, overflow: 'hidden'}}>
      <div style={{...abs(dx, dy), transform: k < 1 ? `scale(${k})` : undefined, transformOrigin: '0 0'}}>
        {hot > 0.01 && <div style={{...abs(24, 24, 804, 128), borderRadius: 32, background: '#38383D', opacity: hot}} />}
        {ASK.map((t, i) => (i && f > E.press + 14 && MENU.y + 24 + i * 138 + 104 > list.y + list.h ? null : <div key={t} style={{...abs(64, 24 + i * 138, 764, 128), ...say(66, i ? '#A5A39E' : C.ink, 500), ...mid}}>{t}</div>))}
      </div>
    </div>
  );
};
const Picked: Part = ({f}) => {
  if (f < E.point - 9 || f > E.dive2 + 24) return null;
  let b = chosen(f);
  const lie = go(f, E.dive1 + 1);
  // from here it lies on the paper, and goes where the paper goes
  const at = ring(AT.review, eyeAt(f), swing(f));
  const m = go(f, E.dive1 + 3);
  const [s, x] = [lerp(1, at.s, m), lerp(960, at.x, m)];
  if (x > 2600) return null;
  b = {x: x + (b.x - 960) * s, y: 404 + (b.y - 404) * s, w: b.w * s, h: b.h * s};
  // its one control stands behind the end of the line, whole, and comes out from there; at the end it goes back
  const out = flow(f, [[0, 0], [E.point + 3, 1, 0.6], [E.dive1 - 1, 0]]);
  const pw = flow(f, [[0, 108], [E.ask + 2, 376]]);
  const pill: Box = {x: b.x + b.w - b.h / 2 - pw * (1 - out), y: b.y, w: b.h / 2 + pw, h: b.h};
  const paper = go(f, E.dive1 + 4, 0.46);
  const size = flow(f, [[0, 22], [E.ask + 1, L.size], [E.dive1 + 1, 23 * STOP.s]]) * s;
  const pad = flow(f, [[0, 40.4], [E.ask + 1, L.pad], [E.dive1 + 1, 34 * STOP.s + 27]]) * s;
  // the first paper stands behind the line, whole and small, and gets as large as it is where the line lies on it
  const k = lerp(0.3, b.w / 760, paper);
  const px = lerp(b.x + b.w / 2 - 380 * k, b.x, paper);
  // it is chosen letter by letter
  const n = f < E.point + 10 ? lettersIn(b.w, size, pad) : 17;
  const w = n < 17 ? pad + n * ADV * size : b.w;
  const flat = 1 - lie;
  return (
    <>
      {out > 0.004 && (
        <div style={{...on(pill), background: C.reason, borderRadius: `0 ${b.h / 2}px ${b.h / 2}px 0`, overflow: 'hidden'}}>
          <div style={{...abs(b.h / 2, 0, pw, b.h), ...mid, justifyContent: 'center'}}><div style={{...say(100, C.black, 600), transform: `scale(${Math.min(b.h / 190, (pw - 40) / 259) * (1 - 0.06 * press(f, E.press))})`}}>Why?</div></div>
        </div>
      )}
      {f > E.dive1 - 5 && <div style={{...abs(px, b.y + b.h / 2 - 232.5 * k, 760, 520), transform: `scale(${k})`, transformOrigin: '0 0'}}><Review d={byNo('4471') as D<'review'>} typed={24 + Math.floor(ramp(f, E.dive1 + 14, E.dive1 + 30, ease.linear) * 30)} /></div>}
      {f < E.point + 10 && <div style={{...abs(b.x + pad, b.y, 900, b.h), ...mid}}><Letters size={size} color="#C9C7C2" /></div>}
      {n > 0 && (
        <div style={{...on({...b, w}), background: C.ink, overflow: 'hidden', borderRadius: lie > 0.996 ? 0 : `${b.h * 0.12 * flat}px ${n < 17 ? 0 : (b.h / 2) * flat}px ${n < 17 ? 0 : (b.h / 2) * flat}px ${b.h * 0.12 * flat}px`}}>
          <div style={{...abs(pad, 0, 1400, b.h), ...mid}}><Letters size={size} n={n} /></div>
        </div>
      )}
      <Num2 f={f} />
    </>
  );
};
const Num2: Part = ({f}) => {
  if (f > E.dive1 + 14) return null;
  const right = flow(f, [[0, 474], [E.ask + 1, 198], [E.dive1, -240]]);
  if (right < 116) return null;
  const y = flow(f, [[0, rowIn(214)], [E.ask + 1, L.y + L.h / 2]]);
  return <div style={{...abs(right - 300, y - 60, 300, 120), ...code(66, C.ink), ...mid, justifyContent: 'flex-end'}}><span style={{transform: `scale(${flow(f, [[0, 20 / 66], [E.ask + 1, 1]])})`, transformOrigin: '100% 50%'}}>214</span></div>;
};
function strip(f: number) { return flow(f, [[0, 340], [E.dive1 + 1, 0], [E.read - 5, 360]], 0.42); }
const mix = (p: Box, q: Box, t: number): Box => ({x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t), w: lerp(p.w, q.w, t), h: lerp(p.h, q.h, t), r: lerp(p.r ?? 0, q.r ?? 0, t)});
/** From this frame the chosen question lies on the strip's side: it goes there, gets small, and is the label with the year. */
const HOT = E.dive1 - 1;
const toYear = (f: number) => go(f, E.dive1 + 4, 0.45);
const yearRow = (f: number): Box => mix(ROW1, {x: Math.max(30, Math.min(W - 226, pinAt(yearAt(f)) - 98)), y: H - 280 + strip(f), w: 196, h: 76, r: 38}, toYear(f));
const Years: Measured = ({f, m}) => {
  const y = strip(f);
  if (f < E.dive1 - 6 || y > 330 && f > E.read) return null;
  const t = yearAt(f);
  const b = yearRow(f);
  const q = toYear(f);
  const c = ramp(f, HOT, E.dive1 + 7, ease.linear);
  const asks = m(ASK[0], -0.03);
  const size = Math.min(66, (b.w - 72) / asks);
  return (
    <>
      {y < 330 && <div style={{...abs(0, y, W, H)}}><Strip at={t} hits={HITS} years={y < 12} /></div>}
      {f >= HOT && (f < E.read || y < 270) && (
        <div style={{...on(b), borderRadius: b.r, background: `rgb(${lerp(56, 244, c)},${lerp(56, 243, c)},${lerp(61, 240, c)})`, overflow: 'hidden'}}>
          {q < 0.6
            ? <div style={{...abs(lerp(40, (b.w - asks * size) / 2, q / 0.6), 0, undefined, b.h), ...say(size, c < 0.42 ? C.ink : C.black, 500), letterSpacing: '-0.03em', ...mid}}>{ASK[0]}</div>
            : <div style={{...abs(0, 0, b.w, b.h), ...say(48, C.black, 600), letterSpacing: '-0.02em', ...mid, justifyContent: 'center'}}>{Math.floor(t)}</div>}
        </div>
      )}
    </>
  );
};

// ------------------------------------------------------------------------ the answer comes out of the letter
const Z = 2.345; // the letter, so near that it is the ground
const CARD = {x: 76, step: 356, y: 470, w: 340, h: 700};
const NAMED = [E.card1, E.card2, E.card3, E.card4, E.card5];
/** The names stand over the cards, and between them and the titles is a lane as high as the hand: it goes along there under the names, and lies on no word. */
const NAMES = 372;
const LANE = 415;
/** Where it points at each name from below. */
const TIP = [112, 604, 936, 1264, 1580];
/** `on`: how much light it has. Before the hand comes to it, it stands there whole and dim. `top`: where the letter that flies into it begins; a line of the title is there when the letter is not over it. */
const Card: React.FC<{i: number; dy: number; v: string[]; on: number; top?: number; children?: React.ReactNode}> = ({i, dy, v, on, top = 1e6, children}) => (
  <div style={{...abs(CARD.x + i * CARD.step, CARD.y + dy, CARD.w, CARD.h), borderRadius: 28, background: '#131315', boxShadow: 'inset 0 0 0 2px #2E2E32', overflow: 'hidden'}}>
    <div style={{opacity: lerp(0.21, 1, on)}}>
      <div style={{opacity: lerp(0.7, 1, on), ...abs(26, 20), ...say(48, C.ink, 500), lineHeight: 1.12}}>{v.map((t, n) => <div key={t} style={{visibility: 24 + (n + 1) * 54 <= top ? 'visible' : 'hidden'}}>{t}</div>)}</div>
      {children}
    </div>
  </div>
);
/** The letter, whole all the time: it is the ground, and then it is what the second card holds. */
const [PX, PY] = [960 - 410 * Z, 540 - 560 * Z];
const PAGE = {x: CARD.x + CARD.step, y: CARD.y + 146, k: CARD.w / 820};
const Answer: Part = ({f}) => {
  if (f < E.answer - 8 || f > E.again + 24) return null;
  const drop = (i: number) => flow(f, [[0, 0], [E.again - 4 + i * 1.7, 790]], 0.4);
  // all five lie under the page already, and stand there dimly when it gets small. Each is lit when the hand comes to its name, and rises a little
  const rise = (i: number) => 26 * (1 - go(f, NAMED[i], 0.55));
  const up = (i: number) => drop(i) + rise(i);
  const on = (i: number) => ramp(f, NAMED[i] - 4, NAMED[i] + 1);
  const q = go(f, E.answer, 0.42);
  const k = lerp(Z, PAGE.k, q);
  const [lx, ly] = [lerp(PX, PAGE.x, q), lerp(PY, PAGE.y + rise(1), q) + drop(1)];
  const chat = (who: string, what: string, y: number) => <div style={abs(26, y, 312, 64)}><Face who={who} s={60} /><div style={{...abs(74, 7), ...say(40, C.ink, 400)}}>{what}</div></div>;
  const asked = f >= E.asked + 4;
  const talk = go(f, E.asked + 2, 0.9);
  return (
    <>
      {/* the names are there when the answer has left their place */}
      {(f > E.card1 || answer(f).y + answer(f).h < NAMES + 5) && NAMED.map((at, i) => <div key={at} style={{...abs(CARD.x + i * CARD.step + 4, NAMES + drop(i)), ...say(40, `rgb(${[92, 90, 86].map((v, j) => Math.round(lerp(v, [244, 243, 240][j], ramp(f, at - 4, at + 1)))).join(',')})`, 500)}}>{['Bug', 'Customer', 'Decision', 'Person', 'Link'][i]}</div>)}
      <Card i={4} dy={up(4)} on={on(4)} v={['3f9a21c,', '8 Nov 2019']}>
        <div style={{...abs(22, 146, 296, 560), borderRadius: 6, background: '#F4F3F0', overflow: 'hidden'}}>
          <div style={{...abs(22, 16), ...say(40, '#161514', 600)}}>Attic</div>
          <div style={{...abs(22, 78, 252, 210), borderRadius: 6, overflow: 'hidden'}}><Photo name="g01" w={252} h={210} /></div>
          <div style={{...abs(22, 306), ...say(40, '#77746E', 400)}}>Paid</div>
          <div style={{...abs(22, 354), ...say(40, '#161514', 600)}}>kr 1 450</div>
          <svg width={252} height={44} style={abs(22, 412)}>{Array.from({length: 38}, (_, i) => <rect key={i} x={i * 6.700} y={0} width={((i * 7 + 52 * (i % 5)) % 4) + 1.500} height={44} fill="#161514" />)}</svg>
        </div>
      </Card>
      <Card i={3} dy={up(3)} on={on(3)} v={['Ingrid Moe,', 'still here']}>
        <Face who="Ingrid Moe" s={236} style={abs(52, 150)} />
        {/* the button becomes what she says */}
        <div style={{...abs(20, 418, 300, lerp(100, 146, talk)), borderRadius: 50, background: asked ? C.ink : '#2A2A2D', ...say(44, asked ? C.black : C.ink, 500), lineHeight: 1.16, ...mid, justifyContent: 'center', textAlign: 'center', transform: `scale(${1 - 0.05 * press(f, E.asked)})`}}>{asked ? <>“Yes, still<br />needed.”</> : 'Ask her'}</div>
      </Card>
      <Card i={2} dy={up(2)} on={on(2)} v={['Wait, then', 'ask again']}>
        <div style={{...abs(0, 146, 340, 200), background: '#0A0A0B', boxShadow: 'inset 0 2px 0 #2E2E32, inset 0 -2px 0 #2E2E32'}}>
          {['capture()', 'sleep(2000)', 'status()'].map((l, i) => <div key={l} style={{...abs(0, 13 + i * 58, 340, 58), background: i === 1 ? C.ink : undefined, ...code(35, i === 1 ? C.black : '#8A8883', i === 1 ? 500 : 400), ...mid, paddingLeft: 26, boxSizing: 'border-box'}}>{l}</div>)}
        </div>
        {chat('Tomas Rey', 'Is it ugly?', 384)}{chat('Ingrid Moe', 'It works.', 474)}
      </Card>
      <Card i={0} dy={up(0)} on={on(0)} v={['Paid, but', 'no order']}>
        <div style={{...abs(0, 146, 340, 300), overflow: 'hidden'}}><Photo name="g01" w={340} h={300} /></div>
        <div style={{...abs(26, 470), ...say(40, C.ink, 400), lineHeight: 1.2}}>“The telephone<br />never came.”</div>
      </Card>
      {/* the letter flies into its slot, under the title */}
      <Card i={1} dy={up(1)} on={on(1)} v={['Bjørvik', 'Bank']} top={ly - CARD.y - up(1)} />
      <WhiteAgain f={f} under />
      <div style={{...abs(lx, ly, 820, 1060), transform: `scale(${k})`, transformOrigin: '0 0'}}><Letter mark={2} /></div>
    </>
  );
};
/** The second marked line of the letter, then the answer, then the warning. */
const answer = (f: number): Box => flowBox(f, [[0, {x: 960 - 360 * Z, y: 540 + 14 * Z, w: 1361, h: 60 * Z}], [E.answer - 1, {x: 76, y: 186, w: 1764, h: 174}], [E.again + 1, {x: 312, y: 298, w: 1270, h: 174}], [E.del2 + 5, WARN]], 0.46);
const WhiteAgain: React.FC<{f: number; under: boolean}> = ({f, under}) => {
  if (f < E.answer - 2 || f >= HAND || under !== f < E.again - 7) return null;
  const o = answer(f);
  const p = go(f, E.answer + 9);
  const b = flowBox(f, [[0, {x: 76, y: 56, w: 860, h: 120}], [E.again, L]]);
  // it begins to go, letter by letter, and it is held
  const w = b.w - 420 * (go(f, E.del2 + 2, 0.9) - go(f, E.del2 + 9, 0.65));
  const size = flow(f, [[0, 72], [E.again, L.size]]);
  const pad = flow(f, [[0, 36], [E.again, L.pad]]);
  const deleting = f > E.del2 - 3 && f < E.del2 + 24;
  return (
    <div style={{...abs(lerp(o.x + 10, b.x, p), lerp(o.y + 20, b.y, p), w, b.h), background: C.ink, borderRadius: round(b.h), overflow: 'hidden'}}>
      <div style={{...abs(pad, 0, 1500, b.h), ...mid}}><Letters size={size} n={deleting ? lettersIn(w - TAIL, size, pad) : 17} caret={deleting && f % 16 < 12} /></div>
    </div>
  );
};
/** What the bank wrote becomes what we say. "two seconds" is in both: it only moves to its new place, and round it the other words are changed, each in one go. */
const SAID: {at: number; before: string[]; after: string[]}[] = [
  {at: 0, before: ['and', 'it', 'can', 'take'], after: ['.']},
  {at: E.answer + 5, before: ['Bjørvik', 'Bank', 'needs'], after: ['.']},
  {at: E.answer + 7, before: ['Bjørvik', 'Bank', 'needs'], after: ['to', 'answer.']},
];
const Sentence: Measured = ({f, m}) => {
  const p = go(f, E.answer - 1, 0.46);
  const b = answer(f);
  const [size, tr] = [Math.min(lerp(41 * Z, 83, p), f > E.again - 8 ? (b.w - 72) / 19.66 : 1e3), lerp(-0.018, -0.03, p)];
  const wide = (t: string) => m(t, tr) * size;
  const gap = wide(' ');
  const long = (list: string[]) => list.reduce((n, t) => n + wide(t) + gap, 0);
  const pad = lerp(14 * Z, 36, p);
  const now = SAID.reduce((k, q, i) => (f >= q.at ? i : k), 0);
  // room is made before the longer words come
  const two = pad + flow(f, [[0, long(SAID[0].before)], [SAID[1].at - 7, long(SAID[1].before)]], 0.9);
  const out: [string, number][] = [['two', two], ['seconds', two + wide('two') + gap]];
  let x = now ? pad : two - long(SAID[0].before);
  SAID[now].before.forEach((t) => { out.push([t, x]); x += wide(t) + gap; });
  x = two + wide('two') + gap + wide('seconds');
  SAID[now].after.forEach((t) => { if (t !== '.') x += gap; out.push([t, x]); x += wide(t); });
  return <>{out.map(([t, at]) => <div key={t} style={{...abs(at, 0, undefined, b.h), ...say(size, C.black, 600), letterSpacing: `${tr}em`, ...mid}}>{t}</div>)}</>;
};
const OrangeAgain: Measured = ({f, m}) => {
  if (f < E.answer - 8 || f >= HAND) return null;
  const b = answer(f);
  // lifted off the letter it throws a shadow on it
  const lift = ramp(f, E.answer - 7, E.answer - 2) * (1 - ramp(f, E.answer + 8, E.answer + 20));
  return <div style={{...on(b), background: C.reason, borderRadius: round(b.h), overflow: 'hidden', boxShadow: lift > 0 ? `0 12px 46px rgba(0,0,0,${0.62 * lift}), 0 0 0 2px rgba(10,10,10,${0.4 * lift})` : undefined}}>{f < E.again + 16 ? <div style={{opacity: 1 - ramp(f, E.again - 4, E.again)}}><Sentence f={f} m={m} /></div> : <div style={{...abs(L.pad, 0, 1764, b.h), ...say(Math.min(92, (b.w - L.pad - 64) / 14.06), C.black, 600), ...mid}}>{LAST_TIME}</div>}</div>;
};
/** `edge`: how far it is not yet covered; a line of it is there whole, or not. */
const NoteText: React.FC<{f: number; edge?: number}> = ({f, edge = 1e6}) => (
  <div style={{...abs(0, 0, NOTE.w, NOTE.h), boxShadow: edge > 1e5 ? 'inset 0 0 0 2px #3A3A3E' : undefined, borderRadius: 40}}>
    <Face who="Jonas Vik" s={96} style={abs(38, 36)} />
    {edge > 700 && <div style={{...abs(164, 36), ...say(38, C.ink, 500)}}>Jonas Vik deleted it{edge > 860 && ' on 14 March 2021'}</div>}
    {edge > 700 && <div style={{...abs(164, 88), ...say(34, C.soft, 400)}}>Oslo could not pay for 3 hours</div>}
    {edge > NOTE.w - 40 && <div style={{...abs(NOTE.w - 336, 32, 300, 104), borderRadius: 52, background: C.ink, ...say(46, C.black, 600), ...mid, justifyContent: 'center', transform: `scale(${1 - 0.05 * press(f, E.kept)})`}}>Keep it</div>}
  </div>
);
/** Who did it last time: it comes from under the warning. */
const Note: Part = ({f}) => {
  if (f < E.keep - 2 || f >= HAND) return null;
  const y = lerp(answer(f).y + 14, NOTE.y, go(f, E.keep, 0.55));
  return <div style={{...abs(NOTE.x, y, NOTE.w, NOTE.h), borderRadius: 40, background: '#1C1C1E', overflow: 'hidden'}}><NoteText f={f} /></div>;
};

// ------------------------------------------------------------------------ the end
// The wall of reasons closes into the lower half of the mark, and what stood behind it, the shop, into the upper half. Both go on in there:
// a thing, and under it why. The last one is ours.
const B = {x: 60, y: 40, h: 1000};
const HALF = (B.h * (1 - MARK.gap)) / 2;
const DOWN = B.y + HALF + B.h * MARK.gap;
/** What stands in the lower half at the end. It stands still; the second and then the third are chosen, each with its thing over it. */
const LAST = LAST_FIVE.map((q) => q.join(' '));
const SHOWN = ['g05', 'g01'];
const PITCH = 88;
/** While the ground closes the other words go, and these five go from their places on the wall into the list: each block first to the height of its line, in its own
 *  column; there it opens out into one line and is drawn to the left. So nothing crosses anything, and no word is over another one. */
const FiveLines: React.FC<{f: number; m: Wide; w: number; h: number; row: number}> = ({f, m, w, h, row}) => {
  const [toRow, open, flat, left, grow] = [go(f, E.end - 2.4, 0.9), go(f, E.end - 0.3, 1.5), go(f, E.end + 2, 1.5), go(f, E.end + 0.8, 0.7), go(f, E.end + 0.4, 1)];
  const u = w / W;
  const k = w / (B.h * MARK.w);
  const size = lerp(30 * u, 39 * k, grow);
  return (
    <>{LAST_FIVE.map((part, j) => {
      const at = spotOf(LAST[j]);
      const y = lerp((at.low - 18 * part.length) * u, h / 2 + (j - 2) * PITCH * k, toRow);
      let along = 0;
      return part.map((t, n) => {
        const x = lerp(at.x * u, 38 * k, left) + along * size * open;
        along += m(t, -0.018) + m(' ', -0.018);
        return <div key={t} style={{...abs(x, y + ((n - (part.length - 1) / 2) * (1 - flat) - 0.5) * 1.2 * size), ...say(size, C.black, 600), letterSpacing: `${lerp(-0.02, -0.018, left)}em`, opacity: 1 - 0.66 * left * Math.min(1, Math.abs(j - row))}}>{t}</div>;
      });
    })}</>
  );
};
/** The same photographs, cut for a wide window. */
const WIDE: Record<string, {fy?: number; zoom?: number}> = {g05: {fy: 0.62, zoom: 1.35}};
const End: Measured = ({f, m}) => {
  if (f < E.close) return null;
  const p = go(f, E.end, 0.34);
  const at = (a: number, b: number) => lerp(a, b, p);
  const row = flow(f, [[0, 1], [E.turn, 2]], 0.38); // which one is chosen
  const above = go(f, E.turn, 0.5);
  const r = go(f, E.end + 4, 0.5);
  const shape = `${HALF * 0.12 * r}px ${(HALF / 2) * r}px ${(HALF / 2) * r}px ${HALF * 0.12 * r}px`;
  const up = {x: at(0, B.x), y: at(0, B.y), w: at(W, B.h * MARK.top), h: at(H, HALF)};
  const low = {x: at(0, B.x), y: at(0, DOWN), w: at(W, B.h * MARK.w), h: at(H, HALF)};
  return (
    <>
      <div style={{...abs(980, 330), ...say(262, C.ink, 600), letterSpacing: '-0.05em'}}><Spell f={f} at={E.line - 3}>Bygone</Spell></div>
      <div style={{...abs(996, 660), ...say(79, C.ink, 500)}}><Say f={f} at={E.line + 3}>Every line has a reason.</Say></div>
      <div style={{...abs(up.x, up.y, up.w, up.h), borderRadius: shape, overflow: 'hidden', background: C.panel}}>
        {SHOWN.map((id, j) => {
          // the next picture goes over the one before, which stands still under it
          if (j ? above <= 0 : above > 0.999) return null;
          const t = THINGS.find((q) => q.photo === id)!;
          return <div key={id} style={{...abs(0, j ? (1 - above) * up.h : 0, up.w, up.h), overflow: 'hidden', boxShadow: j ? '0 0 60px 10px rgba(0,0,0,.45)' : undefined}}><Photo name={id} w={up.w} h={up.h} fx={t.fx} {...(WIDE[id] ?? {fy: t.fy})} /></div>;
        })}
      </div>
      <div style={{...abs(low.x, low.y, low.w, low.h), borderRadius: shape, overflow: 'hidden', background: C.reason}}>
        {/* the words get small with their ground: none of them is cut */}
        {f < E.close + 5 && <div style={{...abs(0, 0, W, H), transform: `scale(${low.w / W}, ${low.w / W})`, transformOrigin: '0 0', opacity: 1 - ramp(f, E.close, E.close + 5, ease.linear)}}><AnswerWords not={LAST} /></div>}
        <FiveLines f={f} m={m} w={low.w} h={low.h} row={row} />
      </div>
    </>
  );
};

// ------------------------------------------------------------------------ one hand for the whole film
/** It rides to the strip with the row it has chosen, pulls the year from 2024 to 2021, points at the mark of 2019, and comes back to go through the five cards. */
const held = (f: number): [number, number] => {
  const t = Math.min(f, E.dive2 + 24);
  const q = toYear(t);
  const pin = pinAt(flow(t, [[0, 2026.9], [E.dive1 + 3, Y1], [E.dive2, Y2, PULL]], 0.44));
  const b = mix(ROW1, {x: Math.max(30, Math.min(W - 226, pin - 98)), y: H - 280 + strip(t), w: 196, h: 76}, q);
  return [b.x + b.w - lerp(328, 26, Math.min(1, q * 2.2)) - 1500, b.y + lerp(76, 50, q) - 604];
};
const [DX, DY] = held(1e4);
const PATH: [at: number, x: number, y: number, w?: number][] = [
  [0, 1330, 1240], [E.pick - 8, 800, 402], [E.near + 5, 1500, 1260], [E.point - 9, 1096, 580], [E.ask + 4, 1700, 420], [E.press + 10, 1500, 604],
  // from here it rides on the row it has chosen: to the strip, and with the year that it pulls
  ...([[E.dive3 - 12, pinAt(Y3) + 6, 956], [E.read - 5, 700, 1260],
  // in from the left, along the lane, and down between the fourth and the fifth to the button
  [E.answer - 19, -90, 1260, 0.6], [E.answer - 9, -90, LANE, 0.6], ...NAMED.map((at, i): [number, number, number, number] => [at - (i ? 4 : 6), TIP[i], LANE, 0.46]),
  [E.asked - 10, 1440, LANE, 0.6], [E.asked - 6.5, 1440, CARD.y + 494, 0.6], [E.again - 6, 1440, 1260], [E.again + 14, 1700, 1260], [E.kept - 9, KEEP.x + 60, KEEP.y + 22], [E.lit + 3, 2080, 1240]] as [number, number, number, number?][]).map(([a, x, y, w]): [number, number, number, number?] => [a, x - DX, y - DY, w]),
];
const Hand: Part = ({f}) => {
  const [hx, hy] = held(f);
  const x = hx + flow(f, PATH.map(([a, v, , w]) => [a, v, w] as const), 0.36);
  const y = hy + flow(f, PATH.map(([a, , v, w]) => [a, v, w] as const), 0.36, 1.5);
  if (x > 1950 || y > 1110) return null;
  const down = Math.max(...[E.pick, E.press, E.choose, E.dive3 - 4, E.asked, E.kept].map((a) => press(f, a)), ramp(f, E.dive2 - 11, E.dive2 - 8) - ramp(f, E.dive2 + 16, E.dive2 + 20));
  return <Cursor x={x} y={y} s={1.15 * (1 - 0.09 * down)} />;
};

export const Stage: React.FC = () => {
  const f = useCurrentFrame();
  const m = useWide();
  if (!m) return <AbsoluteFill style={{background: C.ground}} />;
  return (
    <AbsoluteFill style={{background: C.ground, overflow: 'hidden'}}>
      <Nobody f={f} />
      <Tabs f={f} />
      <PartOne f={f} />
      <Knows f={f} />
      <Window f={f} />
      <Name f={f} />
      {f >= OPEN && f < E.ask + 30 && <Bars f={f} m={m} />}
      <Sheet f={f} />
      <Num f={f} />
      <Past f={f} />
      <Menu f={f} />
      <Years f={f} m={m} />
      <Useless f={f} />
      <PartTwo f={f} m={m} note={(edge) => <NoteText f={f} edge={edge} />} />
      <Answer f={f} />
      <Keys f={f} />
      <Note f={f} />
      {(f < OPEN || f >= E.ask + 30) && <Bars f={f} m={m} />}
      <Picked f={f} />
      <OrangeAgain f={f} m={m} />
      <WhiteAgain f={f} under={false} />
      <End f={f} m={m} />
      <Hand f={f} />
    </AbsoluteFill>
  );
};
