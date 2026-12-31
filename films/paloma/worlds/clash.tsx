import React from 'react';
import {AbsoluteFill} from 'remotion';
import {flow, go} from '../../../src/engine/flow';
import {clamp01, lerp, swell} from '../../../src/engine/motion';
import {C, Fold, H, Page, TONE, W, Y, code, mix, over, say, tone, type Tone} from '../kit';
import {between, mark, path, put, SEVEN, type P} from '../shape';
import {E} from '../timing';

// Bars 1 to 4. Two people change the same line. Their marks are as large as the frame, and then they are what they always were: seven letters in a file.

const EM = 94, CW = EM * 0.6, ROW = 136, LEFT = 318;
/** What the two of them wrote. */
export const YOURS = 'total = price - coupon', THEIRS = 'total = price * vat';
const AROUND: readonly (readonly [number, string])[] = [[9, 'export function pay(cart) {'], [10, '  const price = sum(cart)'], [11, '  const vat = rates[cart.to]'], [13, '  return charge(total)'], [14, '}']];

/** Where the points of the two sides are. Jonah's comes from the left, meets yours and pushes it along. */
const tips = (f: number) => {
  const them = flow(f, [[0, -760], [E.jonah, 955, 0.32], [E.push, 1010, 0.36], [E.shove, 872, 0.36], [E.squeeze, 955, 0.34]]);
  const you = flow(f, [[0, 1330], [E.you - 7, 300, 0.32]]);
  return {them, you: Math.max(you, them + 9)};
};
/** Points of the seven marks of one side and of the field behind them, from the tip backwards. What the tip does reaches the last one a little later. */
const file = (f: number, side: 'you' | 'them') => {
  const s = side === 'you' ? 1 : -1;
  const pitch = flow(f, [[0, 66], [E.jonah + 2, 41], [E.squeeze, 33, 0.34]]);
  const at: number[] = [];
  for (let i = 0; i <= SEVEN; i++) { const free = s * tips(f - 1.1 * i)[side] + i * pitch; at.push(i ? Math.max(free, at[i - 1] + 27) : free); }
  return at.map((x) => s * x);
};
const field = (x: number, open: number, s: 1 | -1): P[] => {
  const back = (Y + 100) / Math.tan((open * Math.PI) / 180), far = s > 0 ? W + 160 : -160;
  return [[x, Y], [x + s * back, -100], [far, -100], [far, H + 100], [x + s * back, H + 100]];
};
const box = (l: number, t: number, r: number, b: number, s: 1 | -1): P[] => (s > 0 ? [[l, (t + b) / 2], [l, t], [r, t], [r, b], [l, b]] : [[r, (t + b) / 2], [r, t], [l, t], [l, b], [r, b]]);
/** The same with a point: each side is an arrow of paper that shows the way it pushes. */
const arrow = (tip: number, t: number, b: number, s: 1 | -1): P[] => { const in_ = tip + (s * (b - t)) / 2 / Math.tan((50 * Math.PI) / 180), far = s > 0 ? W + 160 : -160; return [[tip, (t + b) / 2], [in_, t], [far, t], [far, b], [in_, b]]; };
const toBox = (from: P[], to: P[], f: number, at: number): P[] => from.map(([x, y], i) => { const k = go(f, at, 0.36, [0, 1, 3, 3, 1][i]); return [lerp(x, to[i][0], k), lerp(y, to[i][1], k)]; });

/** With every letter of the answer the two of them come nearer to each other, and when it is sent there is nothing between them any more. */
const nearer = (f: number) => flow(f, [[0, 0], [E.asks + 15, 15, 0.3], [E.typed + 4, 32, 0.3], [E.sent + 2, ROW / 2, 0.42]]);
/** The part of the frame that belongs to one of them (from the turn on with the seven marks in it, which lie on it like everything else): a field, then two lines of a file, then half of a zip. */
export const areaOf = (f: number, side: 'you' | 'them'): P[] => {
  const s = side === 'you' ? 1 : -1, first = f < E.file - 5 ? SEVEN : 0, x = file(f, side)[first], v = x - file(f - 1, side)[first];
  const top = side === 'you' ? Y - 2.5 * ROW + nearer(f) : Y + 0.5 * ROW - nearer(f);
  const lines = toBox(field(x, swept(s * v), s), arrow(s > 0 ? 66 : W - 66, top, top + 2 * ROW, s), f, E.file);
  return toBox(lines, side === 'you' ? box(-80, -80, W + 80, Y, s) : box(-80, Y, W + 80, H + 80, s), f, E.zip - 7);
};
/** While nobody has answered, one push after the other runs through the marks of both, on every beat. */
const WAIT = [1, 2, 3, 4, 5].map((n) => E.asks - 16 + 16 * n - 4);
/** The arms of a mark lie back when it is quick. */
const swept = (v: number) => 50 + Math.max(-11, Math.min(11, 0.11 * v));

/** How far the belts have run: a little all the time, and a push on every beat. */
const run = (f: number) => 2.2 * (f - E.file) + WAIT.reduce((v, at) => v + 86 * go(f, at + 2, 0.3), 0);
/** Under the words of each of them the same marks go by, as high as the band. Yours go to the left and Jonah's to the right. */
const Belt: React.FC<{f: number; side: 'you' | 'them'}> = ({f, side}) => {
  const s = side === 'you' ? 1 : -1, mid = Y - s * (1.5 * ROW - nearer(f)), k = clamp01(go(f, E.file + 7, 0.3)) * (1 - go(f, E.zip - 12, 0.5)), T: Tone = side === 'you' ? ['#FF6C1A', '#F75600'] : ['#1AADFF', '#009BF4'];
  if (k < 0.01) return null;
  return <Page style={{clipPath: `path("${path(areaOf(f, side))}")`}}>{Array.from({length: 10}, (_, n) => { const x = ((((n * 236 - run(f)) % 2360) + 2360) % 2360) - 290; return <Fold key={n} s={mark(s > 0 ? x : -(W - x), mid, ROW, 120 * k, 50)} flip={s < 0} tone={T} lines={0} lift="low" />; })}</Page>;
};

/** What stands in the file for one of them: seven marks, a name, and the line that they wrote. Then it all goes into the zip. */
export const Written: React.FC<{f: number; side: 'you' | 'them'}> = ({f, side}) => {
  const s = side === 'you' ? 1 : -1;
  const xs = file(f, side), was = file(f - 1, side);
  const T: Tone = side === 'you' ? TONE.you : TONE.them;
  const row = Y - s * (2 * ROW - nearer(f)), text = Y - s * (ROW - nearer(f));
  const shown = `inset(-20px ${100 - 100 * go(f, E.file + 17, 0.36)}% -20px ${Math.min(101, 112 * go(f, E.zip - 13, 0.5))}%)`, id = `written-${side}`;
  // the front mark of yours lies on top of the ones behind it, and the front one of theirs under them: the lamp is on the left
  const order = Array.from({length: SEVEN}, (_, i) => (side === 'you' ? SEVEN - 1 - i : i));
  return (
    <>
      {f > E.file - 12 && (
        <AbsoluteFill style={{clipPath: `path("${path(areaOf(f, side))}")`}}>
          <AbsoluteFill style={{clipPath: s > 0 ? `inset(0 0 ${H / 2}px 0)` : `inset(${H / 2}px 0 0 0)`}}>
            <div style={{...code(EM), position: 'absolute', left: LEFT, top: text - EM / 2, clipPath: shown}}>{side === 'you' ? YOURS : THEIRS}</div>
            <div style={{...code(EM), position: 'absolute', left: LEFT + 8 * CW, top: row - EM / 2, clipPath: shown}}>{side === 'you' ? 'you' : 'jonah'}</div>
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      <Page>
        <clipPath id={id}><path d={path(areaOf(f, side))} /></clipPath>
        <g clipPath={f >= E.file - 5 && f < E.zip - 13 ? `url(#${id})` : undefined}>{order.map((i) => {
          const k = go(f, E.zip - 1, 0.5, 0.25 * i);
          if (k > 0.97) return null;
          const big = mark(s * xs[i], Y, 760, 0.8 * Math.abs(xs[i + 1] - xs[i]) + 34, swept(s * (xs[i] - was[i])));
          const cell = LEFT + CW * (side === 'you' ? i + 0.16 : SEVEN - 1 - i + 0.84);
          const small = between(big, mark(s * cell - WAIT.reduce((v, at) => v + 12 * swell(f, at + 1.5 * i, 2.4), 0), row, 31, 14, 48), go(f, E.file - 3, 0.5, 0.5 * i));
          const teeth = put(mark(0, 0, 30, 18, 40), (s > 0 ? W * (i + 0.5) : -W * (SEVEN - i - 0.5)) / SEVEN, Y - s * 8, 1, -90 * s);
          return <Fold key={i} s={k > 0 ? between(small, teeth, k) : small} flip={s < 0} tone={tone(tone(T, ['#2A1246', '#12061F'], go(f, E.file + 2, 0.42)), T, k)} lines={f > E.file + 6 ? 0 : 5} lift={f < E.file ? 'mid' : f > E.zip - 8 ? 'low' : undefined} />;
        })}</g>
      </Page>
    </>
  );
};

/** One side: its field and what is said on it. */
const Side: React.FC<{f: number; side: 'you' | 'them'; bare?: boolean}> = ({f, side, bare}) => {
  const area = path(areaOf(f, side)), gone = Math.min(100, 118 * go(f, E.file - 10, 0.5)), pile = go(f, E.file + 8, 0.3) * (1 - go(f, E.zip - 13, 0.5));
  return (
    <>
      {/* it is a pile of sheets, and the lower ones look out in front */}
      {pile > 0.01 && <Page>{[2, 1].map((j) => <g key={j} filter={over('mid')} transform={`translate(${(side === 'you' ? -1 : 1) * 30 * j * pile} 0)`}><path d={area} fill={mix(TONE[side][1], C.ink, 0.28 * (j - 1))} /></g>)}</Page>}
      <Page><g filter={over('high')}><path d={area} fill={C[side]} /></g></Page>
      {!bare && f < E.file + 14 && (
        <AbsoluteFill style={{clipPath: `path("${area}")`}}>
          {side === 'you'
            ? <div style={{...say(104), position: 'absolute', left: 1462, top: Y - 160, clipPath: `inset(-20px 0 -20px ${gone}%)`}}>{'You\nchanged\nline 12.'}</div>
            : <div style={{...say(104), position: 'absolute', left: 82, top: Y - 160, clipPath: `inset(-20px ${gone}% -20px 0)`}}>{'Jonah\nchanged\nline 12.'}</div>}
        </AbsoluteFill>
      )}
      <Belt f={f} side={side} />
      {!(bare && f > E.file) && <Written f={f} side={side} />}
    </>
  );
};

/** The file under it all. Before the two sides meet, line 12 is one line. */
const File: React.FC<{f: number}> = ({f}) => {
  const apart = 2 * ROW * go(f, E.jonah + 1, 0.36), under = 262 * go(f, E.file, 0.36);
  const down = (n: number) => Math.sign(n - 12) * apart + (n > 12 ? under : n < 11 ? -0.3 * apart - 0.25 * under : 0) - Math.sign(n - 12) * nearer(f);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      {/* a file is a pile of strips, one for each line, and every one of them lies a little over the next */}
      <Page>{[15, 14, 13, 11, 10, 9, 8, 7].map((n) => { const y = Y + (n - 12) * ROW + down(n), up = n < 12 ? 1 : -1; return <g key={n} filter={over('mid')}><rect x={-60} y={y - ROW / 2 - (up > 0 ? 30 : 0)} width={W + 120} height={ROW / 2 + 30.5} fill={mix('#241239', C.ink, 0.13 * Math.abs(n - 12))} /><rect x={-60} y={y} width={W + 120} height={ROW / 2 + (up > 0 ? 0 : 30)} fill={mix('#190B2A', C.ink, 0.13 * Math.abs(n - 12))} /></g>; })}</Page>
      {[...AROUND, [12, '  const total = price'] as const].map(([n, t]) => (
        <div key={n} style={{...code(EM, '#9583B3'), position: 'absolute', left: 0, top: Y + (n - 12) * ROW - EM / 2 + down(n), opacity: n === 12 ? 1 - go(f, E.jonah + 4) : 1}}>
          <span style={{position: 'absolute', left: 88, width: 150, textAlign: 'right', color: C.dim}}>{n}</span>
          <span style={{position: 'absolute', left: LEFT}}>{t}</span>
        </div>
      ))}
    </AbsoluteFill>
  );
};
/** "=======", between the two. */
const Equals: React.FC<{f: number}> = ({f}) => {
  const room = 1 - nearer(f) / (ROW / 2);
  return room < 0.02 ? null : <Page>
    {Array.from({length: SEVEN}, (_, i) => {
      const k = go(f, E.file + 4, 0.4, 0.8 * i), z = 1 - Math.min(1, 1.7 * room);
      return [-1, 1].map((q) => <rect key={`${i}${q}`} x={LEFT + CW * i + 4} y={Y + q * lerp(13, 2, z) - 6 + 2 * z} width={(CW - 11) * k} height={12 - 4 * z} fill={C.soft} />);
    })}
  </Page>;
};

export const Clash: React.FC<{f: number; bare?: boolean}> = ({f, bare}) => (
  <AbsoluteFill>
    <File f={f} />
    {f > E.file - 6 && <Equals f={f} />}
    <Side f={f} side="you" bare={bare} />
    <Side f={f} side="them" bare={bare} />
  </AbsoluteFill>
);
