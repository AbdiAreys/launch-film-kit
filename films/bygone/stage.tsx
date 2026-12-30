// The whole film is one picture that never stops being the same picture. What is in it is there from the frame it first comes in until it has become
// something else; where it is, is a function of the frame. `flow` hands the speed on from one move to the next. There are no scenes and no cuts.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, lerp, press, ramp} from '../../src/engine/motion';
import {AGAIN, AnswerWords, HAND, KEEP, LineOne, NOTE, File, FileAgain, PartOne, PartTwo, PhoneAgain, TAIL, WARN, isPhone, mid, phoneBox, round} from './cells';
import {ASLEEP, Letter, Order, Review, Ticket} from './docs';
import {flow, flowBox, go, type Box} from '../../src/engine/flow';
import {ADV, C, Cursor, Face, H, Letters, MARK, Photo, Say, Spell, THINGS, W, abs, code, lettersIn, say, useWide, type Wide} from './kit';
import {FILE as NAME, LAST_FIVE, LAST_TIME, NEAR, PAIRS} from './lines';
import {L} from './parts';
import {FOOT, Foot, HEAD, Head, WIN} from './screen';
import {Keyboard, PAPERS, Shop, Strip, latOf, lightAt, pinAt} from './scenes';
import {E} from './timing';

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
const TINY = {x: 106, y: 69, h: 46};
/** When it goes to the window the mark goes as one thing, not as two. */
const small = (f: number) => go(f, E.window - 2, 0.382);
const asMark = (f: number, b: Box): Box => {
  const p = small(f);
  const k = lerp(1, TINY.h / M.h, p);
  return {x: lerp(M.x, TINY.x, p) + (b.x - M.x) * k, y: lerp(M.y, TINY.y, p) + (b.y - M.y) * k + frame(f).y - WIN.y, w: b.w * k, h: b.h * k};
};
/** The window. When its line grows it grows too, until its edges are outside and the file is the ground. */
const frame = (f: number) => flowBox(f, [[0, WIN], [E.ask + 1, {x: -90, y: -130, w: 2120, h: 1390}]], 0.368);
/** Until this frame the white one is the telephone, which has just become a line. */
const BAR = E.mark - 9;
const white = (f: number): Box => (f < 140 ? LineOne(f) : f < BAR ? phoneBox(f) : asMark(f, flowBox(f, [[0, L], [E.mark, UP]], 0.396)));
const orange = (f: number): Box => asMark(f, flowBox(f, [[0, L], [E.reason, {...L, y: L.y + L.h + 14}], [E.mark + 1, LOW]], 0.396));

/** What stands in a half of the mark: lines above, their reasons below. Before that it is only our line. A row is there when all of it has room in the shape. */
const Half: React.FC<{f: number; b: Box; k: 0 | 1; m: Wide}> = ({f, b, k, m}) => {
  const p = go(f, E.mark, 0.382);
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
    const size = flow(f, [[0, 32], [E.near, L.size]], 0.396);
    const pad = flow(f, [[0, 94.4], [E.near, L.pad]], 0.396);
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
  const s = f < 100 ? flow(f, [[0, 25.6 / 66], [E.near, 1]], 0.396) : 1;
  const c = ramp(f, E.pick - 4, E.pick + 2);
  return <div style={{...abs(x, L.y, L.x - 44, L.h), ...code(66, `rgb(${lerp(106, 244, c)},${lerp(103, 243, c)},${lerp(98, 240, c)})`), ...mid, justifyContent: 'flex-end'}}><span style={{transform: `scale(${s})`, transformOrigin: '100% 50%'}}>214</span></div>;
};

// ------------------------------------------------------------------------ round the line: the file's own frame, the keyboard, and what people say
const Tabs: Part = ({f}) => {
  if (f > 90) return <File f={f} />;
  const y = flow(f, [[0, 0], [E.near + 1, -110]]);
  const x = flow(f, [[0, 1290], [E.near + 1, 2080]]);
  return (
    <>
      <div style={{...abs(x, 0, 700, H), background: '#0B0B0C', boxShadow: `-2px 0 0 ${C.hair}`}} />
      <File f={f} />
      <div style={{...abs(0, y, W, 70), background: '#131314', boxShadow: `0 2px 0 ${C.hair}`}}>
        {y > -18 && <><div style={{...abs(298, 0, 460, 70), ...code(26, C.ink, 500), ...mid}}>{NAME}</div><div style={{...abs(1330, 0, 460, 70), ...code(26, C.soft), ...mid}}>payments/banks.ts</div></>}
      </div>
    </>
  );
};
const Keys: Part = ({f}) => {
  const y = f < 200 ? flow(f, [[0, 1130], [E.near + 5, 736], [E.del + 9, 1130]], 0.403) : flow(f, [[0, 1130], [E.again + 3, 736], [E.keep - 1, 1130]], 0.403);
  return y > 1085 ? null : <Keyboard y={y} down={Math.max(press(f, E.del, 4), press(f, E.del2, 4))} />;
};
/** It is said word by word. The first time it goes the way the line goes: the end of the line takes its words with it. */
const Useless: Part = ({f}) => {
  const second = f > 300;
  const at = second ? E.again + 12 : E.say - 3;
  if (f < at || f > (second ? E.del2 : E.del + 16)) return null;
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
  const k = go(f, E.window - 6, 0.414);
  const s = lerp(1, 36 / 244, k);
  return <div style={{...abs(lerp(930, 160, go(f, E.window + 1, 0.414)), lerp(350, 70, k) + frame(f).y - WIN.y), ...say(244, C.ink, 600), letterSpacing: `${lerp(-0.05, -0.02, k)}em`, transform: `scale(${s})`, transformOrigin: '0 0'}}><Spell f={f} at={E.name - 4}>Bygone</Spell></div>;
};
const Knows: Part = ({f}) => (f < E.knows - 2 || f > E.window ? null : <div style={{...abs(944, 652), ...say(62, C.ink, 500)}}><Say f={f} at={E.knows - 1} out={E.window - 9} quit={0}>Knows why every line is there.</Say></div>);

/** The window waits behind the orange half of the mark, small, and gets large when the mark gets small. Everything in it goes with this. */
const near = (f: number) => {
  const q = go(f, E.window + 2, 0.368);
  const s = lerp(0.36, 1, q);
  const [x, y] = [lerp(176, WIN.x, q) - WIN.x * s, lerp(585, WIN.y, q) - WIN.y * s];
  return {s, x, y, box: (b: Box): Box => ({x: x + b.x * s, y: y + b.y * s, w: b.w * s, h: b.h * s})};
};
/** A row of the file. In the window our line is on the height on which it is large later, so that it only has to grow; and the others only make room for it. */
const MIDDLE = L.y + L.h / 2;
const rowIn = (n: number) => MIDDLE + (n - 214) * 54;
const rowOut = (n: number) => (n < 214 ? L.y - 8 - (214 - n) * 54 : L.y + L.h + 14 + (n - 215) * 54) + 27;
/** It is there when all of it has room under the head of the window and over its foot, or it is not there. */
const Rows: Part = ({f}) => {
  const b = frame(f);
  return <>{NEAR.filter(([n, , l]) => n < 222 && l).map(([n, year, l]) => {
    if (n === 214 && f > E.point - 9) return null;
    const y = n === 214 ? rowIn(n) : flow(f, [[0, rowIn(n)], [E.ask + 1, rowOut(n)], [E.dive1 - 3 + Math.max(0, 7 - Math.abs(n - 214)) * 0.5, rowOut(n) + (n < 214 ? -420 : 760)]]);
    return y - 27 < Math.max(b.y + HEAD, -15) || y + 27 > Math.min(b.y + b.h - FOOT, H + 15) ? null : (
      <div key={n} style={{...abs(L.x, y - 27), height: 54, opacity: lerp(1, 0.5, go(f, E.ask + 4))}}>
        <div style={{...abs(-192, 0, 84, 54), ...code(28, year < 2018 ? '#4E4C49' : C.dim), ...mid}}>{year}</div>
        <div style={{...abs(-96, 0, 84, 54), ...code(28, C.dim), ...mid}}>{n}</div>
        {n === 214 ? <div style={{...abs(38.4, 0, 900, 54), ...mid}}><Letters size={32} color="#C9C7C2" /></div> : <div style={{...code(32, l.trim().startsWith('//') ? C.dim : '#C9C7C2'), height: 54, ...mid}}>{l}</div>}
      </div>
    );
  })}</>;
};
const Window: Part = ({f}) => {
  if (f < E.window - 7 || f > E.dive1 + 16) return null;
  const {s, x, y} = near(f);
  const b = frame(f);
  const shop = flow(f, [[0, 1990], [E.window + 3, 1010]], 0.361);
  const d = 14 * (1 - ramp(f, E.ask, E.ask + 12));
  const over = f < E.ask + 22;
  return (
    <>
      {over && shop < 1930 && <div style={{...abs(shop, 170), filter: 'brightness(.86)'}}><Shop w={1100} h={1100} down={0} /></div>}
      <div style={{...abs(x, y), transform: s > 0.9998 ? undefined : `scale(${s})`, transformOrigin: '0 0'}}>
        {over && (
          <div style={{...on(b), borderRadius: 28, background: `rgb(${d},${d},${d})`, overflow: 'hidden', boxShadow: `inset 0 0 0 2px ${C.hair}, 0 30px 120px 30px rgba(0,0,0,.85)`}}>
            <div style={abs(WIN.x - b.x, 0)}><Head /></div>
            <div style={abs(WIN.x - b.x, b.h - FOOT)}><Foot /></div>
          </div>
        )}
        <Rows f={f} />
      </div>
    </>
  );
};

// ------------------------------------------------------------------------ the line in the window, its one control, and the way back through ten years
const STOP = {s: 1.32, x: 960 - 380 * 1.32, y: 404 - 260 * 1.32}; // where the first paper lies when we have stopped at it
const chosen = (f: number): Box => flowBox(f, [[0, {x: 282, y: MIDDLE - 29, w: 0, h: 58}], [E.point, {x: 282, y: MIDDLE - 29, w: 424, h: 58}], [E.ask + 1, {x: 242, y: L.y, w: 1234, h: L.h}], [E.dive1 + 1, {x: STOP.x, y: STOP.y + ASLEEP.y * STOP.s, w: 760 * STOP.s, h: ASLEEP.h * STOP.s}]]);
/** The letter comes so near that it is the ground: 0 to 1. */
const nearer = (f: number) => go(f, E.read - 5, 0.4);
/** How quickly the hand pulls the year. The papers and the year go exactly with it. */
const PULL = 0.27;
/** How far the row of papers has been pulled: to the ticket of 2021, and on to the letter of 2019. */
const pulled = (f: number) => flow(f, [[0, 0], [E.dive2, latOf('ticket'), PULL], [E.dive3 - 1, latOf('letter')]], 0.368);
const [Y1, Y2, Y3] = [2024.45, 2021.2, 2019.86];
const yearAt = (f: number) => flow(f, [[0, 2026.9], [E.dive1 + 3, Y1], [E.dive2, Y2, PULL], [E.dive3, Y3]], 0.375);
const HITS = [Y1, Y2, Y3];
const ASK = ['Why is it here?', 'Who wrote it?', 'What breaks without it?'];
const MENU: Box = {x: 1000, y: 504, w: 852, h: 462, r: 48};
/** Black, and on it one row of papers. What is in the middle is lit, and what lies beside it waits. The review is not here: the line lies on it (Picked). */
const Past: Part = ({f}) => {
  if (f < E.dive1 - 6 || f >= E.answer - 8) return null;
  const q = nearer(f);
  const z = NEAR_LETTER ** q;
  // the neighbours of the first one come in from both sides when the line lies down on it
  const away = 900 * (1 - go(f, E.dive1 + 3, 0.34));
  return <>{PAPERS.map((p) => {
    const k = p.s * z;
    const x = 960 + (p.lat - pulled(f)) * z + Math.sign(p.lat) * away;
    if (p.id === 'review' || Math.abs(x - 960) > 960 + (p.w * k) / 2) return null;
    const y = p.id === 'letter' ? 404 - 368 * q - lerp(530, 345, q) * k : 404 - (p.h / 2) * k;
    return (
      <div key={p.id} style={{...abs(x - (p.w * k) / 2, y, p.w, p.h), transform: `scale(${k})`, transformOrigin: '0 0'}}>
        {p.id === 'ticket' ? <Ticket state={f < E.dive2 + 26 ? 'Open' : 'Fixed'} /> : p.id === 'letter' ? <Letter mark={go(f, E.mark1, 0.368) + go(f, E.read2, 0.368)} /> : <Order photo={p.id} date={p.date!} />}
        <div style={{...abs(-1, -1, p.w + 2, p.h + 2), borderRadius: 11, background: '#000', opacity: 1 - lightAt(x)}} />
      </div>
    );
  })}</>;
};
/** The question that is chosen, as a row of the menu. */
const ROW1: Box = {x: MENU.x + 24, y: MENU.y + 24, w: 804, h: 128, r: 32};
const Menu: Part = ({f}) => {
  if (f < E.press - 4 || f >= HOT) return null;
  // it comes out from behind the button with its three questions in it, as large as there is room for. When one is chosen it draws together to that one
  const list = flowBox(f, [[0, {x: 1484, y: L.y + 8, w: 330, h: 174, r: 80}], [E.press + 2, MENU], [E.choose + 4, ROW1]], 0.389);
  const k = f < E.press + 14 ? Math.min(list.w / MENU.w, list.h / MENU.h) : 1;
  const [dx, dy] = f < E.press + 14 ? [(list.w - MENU.w * k) / 2, (list.h - MENU.h * k) / 2] : [MENU.x - list.x, MENU.y - list.y];
  const hot = go(f, E.choose - 6, 0.414);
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
  const win = near(f);
  let b = win.box(chosen(f));
  const lie = go(f, E.dive1 + 1);
  // from here it lies on the paper, and goes where the paper goes
  const x = 960 - pulled(f);
  if (x > 2600) return null;
  b = {...b, x: b.x + x - 960};
  // its one control stands behind the end of the line, whole, and comes out from there; at the end it goes back
  const out = flow(f, [[0, 0], [E.point + 3, 1, 0.431], [E.dive1 - 1, 0]]);
  const pw = flow(f, [[0, 134], [E.ask + 2, 376]]) * win.s;
  const pill: Box = {x: b.x + b.w - b.h / 2 - pw * (1 - out), y: b.y, w: b.h / 2 + pw, h: b.h};
  const paper = go(f, E.dive1 + 4, 0.382);
  const size = win.s * flow(f, [[0, 32], [E.ask + 1, L.size], [E.dive1 + 1, ASLEEP.size * STOP.s]]);
  const pad = win.s * flow(f, [[0, 54.4], [E.ask + 1, L.pad], [E.dive1 + 1, ASLEEP.pad * STOP.s]]);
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
      {f > E.dive1 - 5 && <div style={{...abs(px, b.y + b.h / 2 - (ASLEEP.y + ASLEEP.h / 2) * k, 760, 520), transform: `scale(${k})`, transformOrigin: '0 0'}}><Review f={f} reply={E.dive1 + 14} /></div>}
      {f < E.point + 10 && <div style={{...abs(b.x + pad, b.y, 900, b.h), ...mid}}><Letters size={size} color="#C9C7C2" /></div>}
      {n > 0 && (
        <div style={{...on({...b, w}), background: C.ink, overflow: 'hidden', borderRadius: lie > 0.996 ? 0 : `${b.h * 0.12 * flat}px ${n < 17 ? 0 : (b.h / 2) * flat}px ${n < 17 ? 0 : (b.h / 2) * flat}px ${b.h * 0.12 * flat}px`}}>
          <div style={{...abs(pad, 0, 1400, b.h), ...mid}}><Letters size={size} n={n} /></div>
        </div>
      )}
      {f > E.dive2 - 12 && <div style={{...abs(px - 2, b.y + b.h / 2 - (ASLEEP.y + ASLEEP.h / 2) * k - 2, 760 * k + 4, 520 * k + 4), borderRadius: 34, background: '#000', opacity: 1 - lightAt(x)}} />}
      <Num2 f={f} />
    </>
  );
};
const Num2: Part = ({f}) => {
  if (f > E.dive1 + 14) return null;
  const right = flow(f, [[0, 253], [E.ask + 1, 198], [E.dive1, -240]]);
  if (right < 116) return null;
  const at = near(f).box({x: right, y: MIDDLE, w: 0, h: 0});
  return <div style={{...abs(at.x - 300, at.y - 60, 300, 120), ...code(66, C.ink), ...mid, justifyContent: 'flex-end'}}><span style={{transform: `scale(${near(f).s * flow(f, [[0, 28 / 66], [E.ask + 1, 1]])})`, transformOrigin: '100% 50%'}}>214</span></div>;
};
function strip(f: number) { return flow(f, [[0, 340], [E.dive1 + 1, 0], [E.read - 5, 360]], 0.368); }
const mix = (p: Box, q: Box, t: number): Box => ({x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t), w: lerp(p.w, q.w, t), h: lerp(p.h, q.h, t), r: lerp(p.r ?? 0, q.r ?? 0, t)});
/** From this frame the chosen question lies on the strip's side: it goes there, gets small, and is the label with the year. */
const HOT = E.dive1 - 1;
const toYear = (f: number) => go(f, E.dive1 + 4, 0.379);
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
const NEAR_LETTER = Z / 0.7;
const [PX, PY] = [960 - 410 * Z, 540 - 560 * Z];
/** Under the answer stand three things in one row: what broke, the letter that says it, and who to ask. */
const [ROWY, TALL] = [410, 614];
const PAGE = {k: TALL / 1060, w: (820 * TALL) / 1060, y: ROWY};
const SIDE = (1764 - PAGE.w - 72) / 2;
const Beside: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => <div style={{...abs(x, y, SIDE, TALL), borderRadius: 28, background: '#131315', overflow: 'hidden'}}>{children}</div>;
/** The letter, whole all the time: it is the ground, and then it stands in the middle, and the other two come out from behind it. */
const Answer: Part = ({f}) => {
  if (f < E.answer - 8 || f > E.again + 24) return null;
  const drop = (i: number) => flow(f, [[0, 0], [E.again - 4 + i * 2, 790]], 0.361);
  const q = go(f, E.answer, 0.368);
  const k = lerp(Z, PAGE.k, q);
  const [lx, ly] = [lerp(PX, 960 - PAGE.w / 2, q), lerp(PY, PAGE.y, q) + drop(1)];
  const out = go(f, E.beside, 0.414);
  const asked = f >= E.asked + 4;
  return (
    <>
      {f > E.beside - 6 && (
        <>
          <Beside x={lerp(960 - SIDE / 2, 76, out)} y={ROWY + drop(0)}>
            <div style={{...abs(0, 0, SIDE, 484), overflow: 'hidden'}}><Photo name="g01" w={SIDE} h={484} /></div>
            <div style={{...abs(38, 484, SIDE, TALL - 484), ...say(46, C.ink, 500), ...mid}}>Paid, but it never came.</div>
          </Beside>
          <Beside x={lerp(960 - SIDE / 2, 1840 - SIDE, out)} y={ROWY + drop(2)}>
            <Face who="Ingrid Moe" s={190} style={abs(44, 44)} />
            <div style={{...abs(44, 262), ...say(66, C.ink, 500)}}>Ingrid Moe</div>
            <div style={{...abs(44, 346), ...say(42, C.soft, 400)}}>Still works here</div>
            {/* the button becomes what she says */}
            <div style={{...abs(44, 450, SIDE - 88, 120), borderRadius: 60, background: asked ? C.ink : '#2E2E32', ...say(54, asked ? C.black : C.ink, 500), ...mid, justifyContent: 'center', transform: `scale(${1 - 0.05 * press(f, E.asked)})`}}>{asked ? '“Yes, still needed.”' : 'Ask her'}</div>
          </Beside>
        </>
      )}
      <WhiteAgain f={f} under />
      <div style={{...abs(lx, ly, 820, 1060), transform: `scale(${k})`, transformOrigin: '0 0'}}><Letter mark={2} /></div>
    </>
  );
};
/** The second marked line of the letter, then the answer, then the warning. */
const answer = (f: number): Box => flowBox(f, [[0, {x: 960 - 360 * Z, y: 540 + 14 * Z, w: 1361, h: 60 * Z}], [E.answer - 1, {x: 76, y: 186, w: 1764, h: 174}], [E.again + 1, {x: 312, y: 298, w: 1270, h: 174}], [E.del2 + 5, WARN]], 0.382);
const WhiteAgain: React.FC<{f: number; under: boolean}> = ({f, under}) => {
  if (f < E.answer - 2 || f >= HAND || under !== f < E.again - 7) return null;
  // it comes in from above, whole: behind the answer half of its words would be covered
  const p = go(f, E.answer + 8, 0.396);
  const b = flowBox(f, [[0, {x: 76, y: 56, w: 860, h: 120}], [E.again, L]]);
  // it begins to go, letter by letter, and it is held
  const w = b.w - 420 * (go(f, E.del2 + 2, 0.536) - go(f, E.del2 + 9, 0.449));
  const size = flow(f, [[0, 72], [E.again, L.size]]);
  const pad = flow(f, [[0, 36], [E.again, L.pad]]);
  const deleting = f > E.del2 - 3 && f < E.del2 + 24;
  return (
    <div style={{...abs(b.x, b.y - 190 * (1 - p), w, b.h), background: C.ink, borderRadius: round(b.h), overflow: 'hidden'}}>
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
  const p = go(f, E.answer - 1, 0.382);
  const b = answer(f);
  const [size, tr] = [Math.min(lerp(41 * Z, 83, p), f > E.again - 8 ? (b.w - 72) / 19.66 : 1e3), lerp(-0.018, -0.03, p)];
  const wide = (t: string) => m(t, tr) * size;
  const gap = wide(' ');
  const long = (list: string[]) => list.reduce((n, t) => n + wide(t) + gap, 0);
  const pad = lerp(14 * Z, 36, p);
  const now = SAID.reduce((k, q, i) => (f >= q.at ? i : k), 0);
  // room is made before the longer words come
  const two = pad + flow(f, [[0, long(SAID[0].before)], [SAID[1].at - 9, long(SAID[1].before)]], 0.536);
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
  const y = lerp(answer(f).y + 14, NOTE.y, go(f, E.keep, 0.414));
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
/** When the words of the wall have gone, the list is there, line after line, each of them whole and on its place. It gets small with its ground, as one thing. */
const FiveLines: React.FC<{f: number; w: number; h: number; row: number}> = ({f, w, h, row}) => {
  const k = w / (B.h * MARK.w);
  const left = go(f, E.line - 4, 0.42);
  return <>{LAST.map((t, j) => (f < E.close + 5 + j ? null : <div key={t} style={{...abs(38 * k, h / 2 + ((j - 2) * PITCH - 24) * k), ...say(39 * k, C.black, 600), letterSpacing: '-0.018em', opacity: 1 - 0.66 * left * Math.min(1, Math.abs(j - row))}}>{t}</div>))}</>;
};
/** The same photographs, cut for a wide window. */
const WIDE: Record<string, {fy?: number; zoom?: number}> = {g05: {fy: 0.62, zoom: 1.35}};
const End: Part = ({f}) => {
  if (f < E.close) return null;
  const p = go(f, E.end, 0.34);
  const at = (a: number, b: number) => lerp(a, b, p);
  const row = flow(f, [[0, 1], [E.turn, 2]], 0.354); // which one is chosen
  const above = go(f, E.turn, 0.396);
  const r = go(f, E.end + 4, 0.396);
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
        {f < E.close + 5 && <div style={{...abs(0, 0, W, H), transform: `scale(${low.w / W}, ${low.w / W})`, transformOrigin: '0 0', opacity: 1 - ramp(f, E.close, E.close + 5, ease.linear)}}><AnswerWords /></div>}
        <FiveLines f={f} w={low.w} h={low.h} row={row} />
      </div>
    </>
  );
};

// ------------------------------------------------------------------------ one hand for the whole film
/** It rides to the strip with the row it has chosen, pulls the year from 2024 to 2021, points at the mark of 2019, and comes back to ask the person. */
const held = (f: number): [number, number] => {
  const t = Math.min(f, E.dive2 + 24);
  const q = toYear(t);
  const pin = pinAt(flow(t, [[0, 2026.9], [E.dive1 + 3, Y1], [E.dive2, Y2, PULL]], 0.375));
  const b = mix(ROW1, {x: Math.max(30, Math.min(W - 226, pin - 98)), y: H - 280 + strip(t), w: 196, h: 76}, q);
  return [b.x + b.w - lerp(328, 26, Math.min(1, q * 2.2)) - 1500, b.y + lerp(76, 50, q) - 604];
};
const [DX, DY] = held(1e4);
const PATH: [at: number, x: number, y: number, w?: number][] = [
  [0, 1330, 1240], [E.pick - 8, 800, 402], [E.near + 5, 1500, 1260], [E.point - 9, 1096, 580], [E.ask + 4, 1700, 420], [E.press + 10, 1500, 604],
  // from here it rides on the row it has chosen: to the strip, and with the year that it pulls
  ...([[E.dive3 - 12, pinAt(Y3) + 6, 956], [E.read - 5, 700, 1260],
  // up from below to the button of the person, and out again
  [E.answer, 1300, 1260], [E.asked - 16, 1716, 952, 0.36], [E.asked + 12, 1800, 1260], [E.again + 14, 1700, 1260], [E.kept - 9, KEEP.x + 60, KEEP.y + 22], [E.lit + 3, 2080, 1240]] as [number, number, number, number?][]).map(([a, x, y, w]): [number, number, number, number?] => [a, x - DX, y - DY, w]),
];
const Hand: Part = ({f}) => {
  const [hx, hy] = held(f);
  const x = hx + flow(f, PATH.map(([a, v, , w]) => [a, v, w] as const), 0.347);
  const y = hy + flow(f, PATH.map(([a, , v, w]) => [a, v, w] as const), 0.347, 1.5);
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
      <Num f={f} />
      {f < E.dive3 && <Past f={f} />}
      <Menu f={f} />
      <Years f={f} m={m} />
      {/* the letter comes near in front of the strip */}
      {f >= E.dive3 && <Past f={f} />}
      <Useless f={f} />
      <FileAgain f={f} />
      <Answer f={f} />
      <Keys f={f} />
      <Note f={f} />
      <Bars f={f} m={m} />
      <Picked f={f} />
      <OrangeAgain f={f} m={m} />
      <WhiteAgain f={f} under={false} />
      <PartTwo f={f} />
      <End f={f} />
      <Hand f={f} />
    </AbsoluteFill>
  );
};
