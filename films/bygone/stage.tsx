// The whole film is one picture. What is in it is there from the frame it first comes in until it has become something else; where it is, is a function of the frame.
// `flow` hands the speed on from one move to the next, and `struck` is what a press or a beat sets off. There are no scenes, and one cut: from the fullest frame to the emptiest.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp01, lerp, press, ramp} from '../../src/engine/motion';
import {AGAIN, File, FileAgain, HAND, KEEP, LineOne, MIDDLE, NOTE, PartOne, PartTwo, PhoneAgain, TAIL, WARN, isPhone, lettersOne, mid, phoneBack, round} from './cells';
import {Sheets} from './docs';
import {flow, flowBox, go, struck, type Box} from '../../src/engine/flow';
import {ADV, C, Cursor, Face, H, Letters, MARK, Photo, THINGS, W, abs, code, lettersIn, say, useWide, wholeAt, type Wide} from './kit';
import {FILE as NAME, LAST_FIVE, LAST_TIME, NEAR, PAIRS} from './lines';
import {L} from './parts';
import {PAPERS, pulled, speedAt, yearAt} from './past';
import {FOOT, Foot, HEAD, Head, WIN} from './screen';
import {Keyboard, Shop, Strip, pinAt} from './scenes';
import {E} from './timing';

type Part = React.FC<{f: number}>;
type Measured = React.FC<{f: number; m: Wide}>;
const on = (b: Box): React.CSSProperties => abs(b.x, b.y, b.w, b.h);
const mix = (p: Box, q: Box, t: number): Box => ({x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t), w: lerp(p.w, q.w, t), h: lerp(p.h, q.h, t)});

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
const BAR = E.mark - 7;
/** Between these two the first line has been deleted and the second has not come. */
const TURNED = E.dark;
const white = (f: number): Box => (f < TURNED ? LineOne(f) : f < BAR ? phoneBack(f) : asMark(f, flowBox(f, [[0, L], [E.mark, UP]], 0.66)));
/** On the beat it is out from behind the white one, and its words with it. */
const orange = (f: number): Box => asMark(f, flowBox(f, [[0, {...L, y: L.y + (L.h + 14) * struck(f, E.reason - 1)}], [E.mark + 1, LOW]], 0.66));

/** What stands in a half of the mark: lines above, their reasons below. Before that it is only our line. A row is there when all of it has room in the shape. */
const Half: React.FC<{f: number; b: Box; k: 0 | 1; m: Wide}> = ({f, b, k, m}) => {
  const p = go(f, E.mark, 0.66);
  const z = f < E.window - 14 ? 1 : lerp(1, TINY.h / M.h, small(f));
  const [w, h] = [b.w / z, b.h / z];
  const room = (y: number) => (Math.abs(y) > h / 2 - 12 ? 0 : w - h / 2 + Math.sqrt(Math.max(0, (h / 2) ** 2 - y ** 2)));
  return (
    <div style={{...on(b), background: k ? C.reason : C.ink, borderRadius: round(b.h), overflow: 'hidden'}}>
      <div style={{...abs(0, b.h / 2), transform: `scale(${z})`, transformOrigin: '0 0'}}>
        {PAIRS.map((pair, i) => {
          const d = i - 2;
          const x = lerp(L.pad, 46, p);
          const y = d * lerp(270, 76, p);
          const one = k ? m(pair[1], -0.03) : pair[0].length * ADV;
          const size = d ? 44 : Math.min(lerp(L.size, 44, p), (w - x - 34) / one);
          if (d && (p < 0.3 || room(Math.abs(y) + 0.5 * size) < x + one * size + 8)) return null;
          return <div key={i} style={{...abs(x, y - 95, 1600, 190), opacity: 1 - 0.72 * Math.min(1, Math.abs(d) * 1.5), ...mid}}><div style={{...(k ? say(118, C.black, 600) : code(118, C.black)), transform: `scale(${size / 118})`, transformOrigin: '0 50%'}}>{pair[k]}</div></div>;
        })}
      </div>
    </div>
  );
};
/** The line while a hand is at it: it is chosen letter by letter, and deleted letter by letter from its end. The bar ends where the letters end. */
const Bars: Measured = ({f, m}) => {
  const a = white(f);
  if (f < TURNED) {
    if (a.w < 1 || isPhone(f)) return null;
    const {size, pad} = lettersOne(f);
    const deleting = f > E.del - 3;
    const n = deleting ? lettersIn(a.w - TAIL, size, pad) : f < E.pick + 12 ? lettersIn(a.w, size, pad) : 17;
    if (!n) return null;
    const w = n < 17 && !deleting ? pad + n * ADV * size : a.w;
    return <div style={{...on({...a, w}), background: C.ink, borderRadius: n < 17 && !deleting ? `${a.h * 0.12}px 0 0 ${a.h * 0.12}px` : round(a.h), overflow: 'hidden'}}><div style={{...abs(pad, 0, 1600, a.h), ...mid}}><Letters size={size} n={n} caret={deleting} /></div></div>;
  }
  if (f < AGAIN || f > E.ask + 22) return null;
  const b = orange(f);
  return <>{f >= E.reason && <Half f={f} b={f < BAR ? {...b, x: a.x + 2, w: a.w - 4} : b} k={1} m={m} />}{f < BAR ? <PhoneAgain f={f} /> : <Half f={f} b={a} k={0} m={m} />}</>;
};
/** The number of the line, on its left. In the file it stands where the other numbers stand. */
const Num: Part = ({f}) => {
  if (f < E.pick - 4 || (f > E.mark + 14 && f < E.again - 8) || f > E.lit + 16) return null;
  const x = f < E.window ? flow(f, [[0, 0], [E.del + 9, -320], [E.line1 + 1, 0], [E.mark, -320]]) : flow(f, [[0, -320], [E.again + 2, 0], [E.lit, -320]]);
  const s = f < E.del ? go(f, E.near, 0.396) : 1;
  // it is there or it is not: the frame does not cut it
  if (x < -56) return null;
  const c = ramp(f, E.pick - 4, E.pick + 2);
  return <div style={{...abs(x - 300, L.y, lerp(554, L.x + 256, s), L.h), ...code(84, `rgb(${lerp(106, 244, c)},${lerp(103, 243, c)},${lerp(98, 240, c)})`), ...mid, justifyContent: 'flex-end'}}><span style={{transform: `scale(${lerp(25.6 / 84, 1, s)})`, transformOrigin: '100% 50%'}}>214</span></div>;
};

// ------------------------------------------------------------------------ round the line: the file's own frame, the keyboard, and what people say
const Tabs: Part = ({f}) => {
  if (f > E.near + 30) return <File f={f} />;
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
  const y = f < E.back ? flow(f, [[0, 1130], [E.near + 5, 736], [E.del + 9, 1130]], 0.403) : flow(f, [[0, 1130], [E.again + 5, 736], [E.keep - 3, 1130]], 0.5);
  return y > 1085 ? null : <Keyboard y={y} down={Math.max(press(f, E.del, 4), press(f, E.del2, 3))} />;
};
/** It is there whole, and when the end of the line has come back to the end of it, it is gone whole. */
const Useless: Part = ({f}) => {
  if (f < E.say || f > E.del + 16) return null;
  return white(f).w < 740 ? null : <div style={{...abs(L.x + 4, L.y + L.h + 40), ...say(112, C.ink, 500)}}>Looks useless.</div>;
};
/** Where the wall has parted stands what it means. It goes when the line is back. */
const Nobody: Part = ({f}) => (f < E.nobody || f >= E.line1 ? null : <div style={{...abs(0, 472, W), ...say(140, C.ink, 500), textAlign: 'center'}}>Nobody in Oslo can pay.</div>);

// ------------------------------------------------------------------------ the name, and the window that opens out of the mark
const Name: Part = ({f}) => {
  if (f < E.name || f > E.ask + 22) return null;
  // up to the top edge first, and then along it. It is on its place before the window comes up under it
  const k = go(f, E.window - 6, 0.414);
  const s = lerp(1, 36 / 244, k) * wholeAt(f, E.name);
  return <div style={{...abs(lerp(930, 160, go(f, E.window + 1, 0.414)), lerp(350, 70, k) + frame(f).y - WIN.y), ...say(244, C.ink, 600), letterSpacing: `${lerp(-0.05, -0.02, k)}em`, transform: `scale(${s})`, transformOrigin: '0 0'}}>Bygone</div>;
};
const Knows: Part = ({f}) => (f < E.knows || f >= E.window - 8 ? null : <div style={{...abs(944, 652), ...say(62, C.ink, 500)}}>Knows why every line is there.</div>);

/** The window waits behind the orange half of the mark, small, and gets large when the mark gets small. Everything in it goes with this. */
const near = (f: number) => {
  const q = go(f, E.window + 2, 0.368);
  const s = lerp(0.36, 1, q);
  const [x, y] = [lerp(176, WIN.x, q) - WIN.x * s, lerp(585, WIN.y, q) - WIN.y * s];
  return {s, x, y, box: (b: Box): Box => ({x: x + b.x * s, y: y + b.y * s, w: b.w * s, h: b.h * s})};
};
/** The line with its one control, when the file is the ground. In the window it is on the same height, so that it only has to grow; and the others only make room for it. */
const ASK = {x: 242, y: MIDDLE - 95, w: 1234, h: 190, size: 118, pad: 56, pill: 376};
const ROWX = 298;
const rowIn = (n: number) => MIDDLE + (n - 214) * 54;
const rowOut = (n: number) => (n < 214 ? ASK.y - 8 - (214 - n) * 54 : ASK.y + ASK.h + 14 + (n - 215) * 54) + 27;
/** It is there when all of it has room under the head of the window and over its foot, or it is not there. */
const Rows: Part = ({f}) => {
  const b = frame(f);
  return <>{NEAR.filter(([n, , l]) => n < 222 && l).map(([n, year, l]) => {
    if (n === 214 && f >= E.point) return null;
    const y = n === 214 ? rowIn(n) : flow(f, [[0, rowIn(n)], [E.ask + 1, rowOut(n)], ]) + (n < 214 ? -460 : 800) * struck(f, E.press, 0.5);
    return y - 27 < Math.max(b.y + HEAD, -15) || y + 27 > Math.min(b.y + b.h - FOOT, H + 15) ? null : (
      <div key={n} style={{...abs(ROWX, y - 27), height: 54, opacity: lerp(1, 0.5, go(f, E.ask + 4))}}>
        <div style={{...abs(-192, 0, 84, 54), ...code(28, year < 2018 ? '#4E4C49' : C.dim), ...mid}}>{year}</div>
        <div style={{...abs(-96, 0, 84, 54), ...code(28, C.dim), ...mid}}>{n}</div>
        {n === 214 ? <div style={{...abs(38.4, 0, 900, 54), ...mid}}><Letters size={32} color="#C9C7C2" /></div> : <div style={{...code(32, l.trim().startsWith('//') ? C.dim : '#C9C7C2'), height: 54, ...mid}}>{l}</div>}
      </div>
    );
  })}</>;
};
const Window: Part = ({f}) => {
  if (f < E.window - 7 || f > E.rush + 12) return null;
  const {s, x, y} = near(f);
  const b = frame(f);
  const shop = flow(f, [[0, 1990], [E.window + 3, 1010]], 0.361);
  const d = 14 * (1 - ramp(f, E.ask, E.ask + 12));
  const over = f < E.ask + 22;
  return (
    <>
      {over && shop < 1930 && <div style={{...abs(shop, 170), filter: 'brightness(.86)'}}><Shop w={1100} h={1100} /></div>}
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
/** What the press sets off: the white line gets small, goes down to the strip, and is the label with the year. */
const toYear = (f: number) => struck(f, E.press, 0.6);
const strip = (f: number) => 360 * (1 - struck(f, E.press + 1, 0.6)) + 520 * go(f, E.letter + 3, 0.42);
const label = (f: number): Box => ({x: pinAt(yearAt(pulled(f))) - 98, y: H - 280 + strip(f), w: 196, h: 76});
const inWindow = (f: number): Box => flowBox(f, [[0, {x: 282, y: MIDDLE - 29, w: 424, h: 58}], [E.ask + 1, ASK]], 0.368);
const Picked: Part = ({f}) => {
  if (f < E.point || f > E.letter + 12) return null;
  const win = near(f);
  const q = toYear(f);
  const b = mix(win.box(inWindow(f)), label(f), q);
  // its one control stands behind the end of the line, whole, and comes out from there; when it is pressed it goes back
  const out = struck(f, E.point + 4, 1.6) - struck(f, E.press, 1.6);
  const pw = lerp(flow(f, [[0, 134], [E.ask + 2, ASK.pill]], 0.38) * win.s, 40, q);
  const pill: Box = {x: b.x + b.w - b.h / 2 - pw * (1 - out), y: b.y, w: b.h / 2 + pw, h: b.h};
  const size0 = win.s * flow(f, [[0, 32], [E.ask + 1, ASK.size]]);
  const pad0 = win.s * flow(f, [[0, 54.4], [E.ask + 1, ASK.pad]]);
  const pad = lerp(pad0, 22, q);
  const size = q > 0 ? Math.min(size0, (b.w - 2 * pad) / (17 * ADV)) : size0;
  return (
    <>
      {out > 0.004 && (
        <div style={{...on(pill), background: C.reason, borderRadius: `0 ${b.h / 2}px ${b.h / 2}px 0`, overflow: 'hidden'}}>
          <div style={{...abs(b.h / 2, 0, pw, b.h), ...mid, justifyContent: 'center'}}><div style={{...say(100, C.black, 600), transform: `scale(${Math.min(b.h / 190, (pw - 40) / 259) * (1 - 0.06 * press(f, E.press))})`}}>{f <= E.press && 'Why?'}</div></div>
        </div>
      )}
      <div style={{...on(b), background: C.ink, overflow: 'hidden', borderRadius: round(b.h)}}>
        {q < 0.84 ? <div style={{...abs(pad, 0, 1400, b.h), ...mid}}><Letters size={size} /></div> : <div style={{...abs(0, 0, b.w, b.h), ...say(48, C.black, 600), letterSpacing: '-0.02em', ...mid, justifyContent: 'center'}}>{Math.floor(yearAt(pulled(f)))}</div>}
      </div>
      <Num2 f={f} />
    </>
  );
};
const Num2: Part = ({f}) => {
  if (f > E.rush) return null;
  const right = flow(f, [[0, 253], [E.ask + 1, 198]]) - 440 * struck(f, E.press, 0.6);
  if (right < 116) return null;
  const at = near(f).box({x: right, y: MIDDLE, w: 0, h: 0});
  return <div style={{...abs(at.x - 300, at.y - 60, 300, 120), ...code(66, C.ink), ...mid, justifyContent: 'flex-end'}}><span style={{transform: `scale(${near(f).s * flow(f, [[0, 28 / 66], [E.ask + 1, 1]])})`, transformOrigin: '100% 50%'}}>214</span></div>;
};
const Z = 2.345; // the letter, so near that it is the ground
const NEAR_LETTER = Z / 0.7;
/** The letter comes so near that it is the ground: 0 to 1. */
const nearer = (f: number) => go(f, E.letter + 3, 0.4);
const ROW = 404; // the middle of the row
/** One row of papers, and ten years of them go past. While it runs all of them have their light; where it stops only the one in the middle keeps it. */
const Past: Part = ({f}) => {
  if (f <= E.press || f >= E.answer - 8) return null;
  const q = nearer(f);
  const z = NEAR_LETTER ** q;
  const way = pulled(f);
  const calm = clamp01(1 - speedAt(f) / 240);
  return <>{PAPERS.map((p) => {
    const k = p.s * z;
    const x = 960 + (way - p.lat) * z;
    if (Math.abs(x - 960) > 960 + (p.w * k) / 2) return null;
    const y = p.id === 'born' ? ROW - 368 * q - lerp(530, 345, q) * k : ROW - (p.h / 2) * k;
    const dim = 0.72 * calm * clamp01(Math.abs(x - 960) / 400);
    return (
      <div key={p.id} style={{...abs(x - (p.w * k) / 2, y, p.w, p.h), transform: `scale(${k})`, transformOrigin: '0 0'}}>
        <Sheets p={p} mark={go(f, E.mark1, 0.368) + go(f, E.mark2, 0.368)} />
        {dim > 0.004 && <div style={{...abs(-1, -1, p.w + 2, p.h + 2), borderRadius: p.kind === 'review' ? 25 : 11, background: '#000', opacity: dim}} />}
      </div>
    );
  })}</>;
};
const HITS = [yearAt(pulled(E.brake + 4)), yearAt(pulled(E.letter + 6))];
const Years: Part = ({f}) => { const y = strip(f); return y > 330 || f < E.press ? null : <div style={abs(0, y, W, H)}><Strip at={yearAt(pulled(f))} hits={HITS} /></div>; };

// ------------------------------------------------------------------------ the answer comes out of the letter
const [PX, PY] = [960 - 410 * Z, 540 - 560 * Z];
/** Under the answer stand three things in one row: what broke, the letter that says it, and who to ask. */
const [ROWY, TALL] = [410, 614];
const PAGE = {k: TALL / 1060, w: (820 * TALL) / 1060, y: ROWY};
const SIDE = (1764 - PAGE.w - 72) / 2;
const Beside: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => <div style={{...abs(x, y, SIDE, TALL), borderRadius: 28, background: '#131315', overflow: 'hidden'}}>{children}</div>;
/** The answer and the three things under it are one sheet. It falls out of the frame when the line comes back. */
const drop = (f: number) => flow(f, [[0, 0], [E.again - 3, 940]], 0.6);
/** The letter is whole all the time: it is the ground, and then it stands in the middle, and the other two come out from behind it. */
const Answer: Part = ({f}) => {
  if (f < E.answer - 8 || f > E.again + 24) return null;
  const q = go(f, E.answer, 0.38);
  const k = lerp(Z, PAGE.k, q);
  const [lx, ly] = [lerp(PX, 960 - PAGE.w / 2, q), lerp(PY, PAGE.y, q) + drop(f)];
  // on the beat they are so far out that no word of them is covered
  const out = struck(f, E.beside - 1, 2.5);
  const asked = f >= E.asked + 2;
  return (
    <>
      {f >= E.beside && (
        <>
          <Beside x={lerp(960 - SIDE / 2, 76, out)} y={ROWY + drop(f)}>
            <div style={{...abs(0, 0, SIDE, 484), overflow: 'hidden'}}><Photo name="g01" w={SIDE} h={484} /></div>
            <div style={{...abs(38, 484, SIDE, TALL - 484), ...say(46, C.ink, 500), ...mid}}>Paid, but it never came.</div>
          </Beside>
          <Beside x={lerp(960 - SIDE / 2, 1840 - SIDE, out)} y={ROWY + drop(f)}>
            <Face who="Ingrid Moe" s={190} style={abs(44, 44)} />
            <div style={{...abs(44, 262), ...say(66, C.ink, 500)}}>Ingrid Moe</div>
            <div style={{...abs(44, 346), ...say(42, C.soft, 400)}}>Still works here</div>
            {/* the button becomes what she says */}
            <div style={{...abs(44, 450, SIDE - 88, 120), borderRadius: 60, background: asked ? C.ink : '#2E2E32', ...say(54, asked ? C.black : C.ink, 500), ...mid, justifyContent: 'center', transform: `scale(${1 - 0.05 * press(f, E.asked)})`}}>{asked ? '“Yes, still needed.”' : 'Ask her'}</div>
          </Beside>
        </>
      )}
      <WhiteAgain f={f} under />
      <div style={{...abs(lx, ly, 820, 1060), transform: `scale(${k})`, transformOrigin: '0 0'}}><Sheets p={PAPERS.find((p) => p.id === 'born')!} mark={2} /></div>
    </>
  );
};
/** The second marked line of the letter, and then the answer. */
const answer = (f: number): Box => { const b = flowBox(f, [[0, {x: 960 - 360 * Z, y: 540 + 14 * Z, w: 1361, h: 60 * Z}], [E.answer - 1, {x: 76, y: 186, w: 1764, h: 174}]], 0.382); return {...b, y: b.y + drop(f)}; };
/** From the first key press: out from behind the line, as its reason came the first time. */
const warning = (f: number): Box => mix({x: L.x + 14, y: L.y + 12, w: L.w - 60, h: 190}, WARN, struck(f, E.del2 - 1, 2.4));
const WhiteAgain: React.FC<{f: number; under: boolean}> = ({f, under}) => {
  if (f < E.answer + 10 || f >= HAND || under !== f < E.again - 7) return null;
  // it comes in from above, whole: behind the answer half of its words would be covered
  const p = struck(f, E.answer + 9, 2.2);
  const b = flowBox(f, [[0, {x: 76, y: 56, w: 860, h: 120}], [E.again, L]], 0.46);
  const size = flow(f, [[0, 72], [E.again, L.size]], 0.46);
  const pad = flow(f, [[0, 36], [E.again, L.pad]], 0.46);
  // the key takes one letter of it, and gives it back
  const held = f >= E.del2 && f < E.del2 + 8;
  const w = b.w - ADV * size * (struck(f, E.del2 - 1) - struck(f, E.del2 + 7));
  return (
    <div style={{...abs(b.x, b.y - 190 * (1 - p), w, b.h), background: C.ink, borderRadius: round(b.h), overflow: 'hidden'}}>
      <div style={{...abs(pad, 0, 1700, b.h), ...mid}}><Letters size={size} n={held ? 16 : 17} caret={f > E.again + 8 && f < E.keep && (held || f % 16 < 10)} /></div>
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
  const [size, tr] = [lerp(41 * Z, 83, p), lerp(-0.018, -0.03, p)];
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
  const warned = f >= E.del2;
  const b = warned ? warning(f) : answer(f);
  if (f < E.answer - 8 || f >= HAND || b.y > H) return null;
  // lifted off the letter it throws a shadow on it
  const lift = ramp(f, E.answer - 7, E.answer - 2) * (1 - ramp(f, E.answer + 8, E.answer + 20));
  return <div style={{...on(b), background: C.reason, borderRadius: round(b.h), overflow: 'hidden', boxShadow: lift > 0 ? `0 12px 46px rgba(0,0,0,${0.62 * lift}), 0 0 0 2px rgba(10,10,10,${0.4 * lift})` : undefined}}>{!warned ? <Sentence f={f} m={m} /> : <div style={{...abs(L.pad, 0, 1764, b.h), ...say((WARN.w - L.pad - 64) / 14.06, C.black, 600), ...mid}}>{LAST_TIME}</div>}</div>;
};
/** Who did it last time: it comes from under the warning. */
const Note: Part = ({f}) => {
  if (f < E.keep || f >= HAND) return null;
  const y = lerp(WARN.y + 20, NOTE.y, struck(f, E.keep - 1, 2.6));
  return (
    <div style={{...abs(NOTE.x, y, NOTE.w, NOTE.h), borderRadius: 40, background: '#1C1C1E', boxShadow: 'inset 0 0 0 2px #3A3A3E'}}>
      <Face who="Jonas Vik" s={96} style={abs(38, 36)} />
      <div style={{...abs(164, 34), ...say(42, C.ink, 500)}}>Jonas Vik deleted it on 14 March 2021</div>
      <div style={{...abs(164, 88), ...say(38, C.soft, 400)}}>Oslo could not pay for 3 hours</div>
      <div style={{...abs(NOTE.w - 336, 32, 300, 104), borderRadius: 52, background: C.ink, ...say(46, C.black, 600), ...mid, justifyContent: 'center', transform: `scale(${1 - 0.05 * press(f, E.kept)})`}}>Keep it</div>
    </div>
  );
};

// ------------------------------------------------------------------------ the end
// The frame is orange, and of all the reasons five are left, large, and ours is the one. It closes into the lower half of the mark, and what stood behind it, the telephone, into the upper half: a thing, and under it why.
const B = {x: 60, y: 40, h: 1000};
const HALF = (B.h * (1 - MARK.gap)) / 2;
const DOWN = B.y + HALF + B.h * MARK.gap;
const LAST = LAST_FIVE.map((q) => q.join(' '));
const PITCH = 88;
/** They are as large as the orange lets them be, and get smaller with it, so it is never an empty box. */
const FiveLines: React.FC<{w: number; h: number}> = ({w, h}) => {
  const k = w / (B.h * MARK.w);
  return <>{LAST.map((t, j) => (<div key={t} style={{...abs(38 * k, h / 2 + ((j - 2) * PITCH - 24) * k), ...say(39 * k, C.black, 600), letterSpacing: '-0.018em', opacity: j === 2 ? 1 : 0.4}}>{t}</div>))}</>;
};
const End: Part = ({f}) => {
  if (f < E.empty) return null;
  const p = go(f, E.close, 0.42);
  const at = (a: number, b: number) => lerp(a, b, p);
  const shape = `${HALF * 0.12 * p}px ${(HALF / 2) * p}px ${(HALF / 2) * p}px ${HALF * 0.12 * p}px`;
  const up = {x: at(0, B.x), y: at(0, B.y), w: at(W, B.h * MARK.top), h: at(H, HALF)};
  const low = {x: at(0, B.x), y: at(0, DOWN), w: at(W, B.h * MARK.w), h: at(H, HALF)};
  const t = THINGS[0];
  return (
    <>
      {f >= E.sign && <div style={{...abs(980, 330), ...say(262, C.ink, 600), letterSpacing: '-0.05em', transform: `scale(${wholeAt(f, E.sign)})`, transformOrigin: '0 50%'}}>Bygone</div>}
      {f >= E.line && <div style={{...abs(996, 660), ...say(79, C.ink, 500)}}>Every line has a reason.</div>}
      {p > 0 && <div style={{...on(up), borderRadius: shape, overflow: 'hidden', background: C.panel}}><Photo name={t.photo} w={up.w} h={up.h} fx={t.fx} fy={t.fy} /></div>}
      <div style={{...on(low), borderRadius: shape, overflow: 'hidden', background: C.reason}}><FiveLines w={low.w} h={low.h} /></div>
    </>
  );
};

// ------------------------------------------------------------------------ one hand for the whole film
/** One soft curve to each place, and it lies still there. */
const PATH: [at: number, x: number, y: number, w?: number][] = [
  [0, 1330, 1240], [E.pick - 10, 860, 404, 0.42], [E.near + 5, 1500, 1260],
  // it chooses the line, stays on its control while that grows under it, and presses
  [E.point - 11, 806, 420, 0.42], [E.ask + 1, 1700, 446, 0.368], [E.press + 8, 2010, 560, 0.42], [E.on, 2010, 1260],
  // up from below to the button of the person, and out again
  [E.answer, 1500, 1260], [E.asked - 10, 1716, 958, 0.4], [E.again, 1800, 1260], [E.kept - 11, KEEP.x + 62, KEEP.y + 18, 0.38], [E.lit + 2, 2080, 1240],
];
const Hand: Part = ({f}) => {
  const x = flow(f, PATH.map(([a, v, , w]) => [a, v, w] as const), 0.347);
  const y = flow(f, PATH.map(([a, , v, w]) => [a, v, w] as const), 0.347, 1.5);
  if (x > 1950 || y > 1110) return null;
  const down = Math.max(...[E.pick, E.point, E.press, E.asked, E.kept].map((a) => press(f, a)));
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
      {f < E.letter - 3 && <Past f={f} />}
      <Years f={f} />
      {/* the letter comes near in front of the strip */}
      <Picked f={f} />
      {f >= E.letter - 3 && <Past f={f} />}
      <Useless f={f} />
      <FileAgain f={f} />
      <Answer f={f} />
      <Keys f={f} />
      <Note f={f} />
      <Bars f={f} m={m} />
      <OrangeAgain f={f} m={m} />
      <WhiteAgain f={f} under={false} />
      <PartTwo f={f} />
      <End f={f} />
      <Hand f={f} />
    </AbsoluteFill>
  );
};
