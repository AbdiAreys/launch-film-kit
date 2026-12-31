import React from 'react';
import {AbsoluteFill} from 'remotion';
import {flow, go} from '../../../src/engine/flow';
import {lerp, swell} from '../../../src/engine/motion';
import {C, Fold, H, Page, TONE, W, Y, code, over, say, tone, type Tone} from '../kit';
import {between, mark, path, put, SEVEN, type P} from '../shape';
import {E} from '../timing';

// Bars 1 to 4. Two people change the same line. Their marks are as large as the frame, and then they are what they always were: seven letters in a file.

const EM = 64, CW = EM * 0.6, ROW = 100, LEFT = 330;
/** What the two of them wrote. */
export const YOURS = 'total = price - coupon', THEIRS = 'total = price * vat';
const AROUND: readonly (readonly [number, string])[] = [[9, 'export function checkout(cart) {'], [10, '  const price = sum(cart.items)'], [11, '  const vat = rates[cart.country]'], [13, '  return charge(total)'], [14, '}']];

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
const toBox = (from: P[], to: P[], f: number, at: number): P[] => from.map(([x, y], i) => { const k = go(f, at, 0.36, [0, 1, 3, 3, 1][i]); return [lerp(x, to[i][0], k), lerp(y, to[i][1], k)]; });

/** The part of the frame that belongs to one of them: a field, then two lines of a file, then half of a zip. */
export const areaOf = (f: number, side: 'you' | 'them'): P[] => {
  const s = side === 'you' ? 1 : -1, x = file(f, side)[SEVEN], v = x - file(f - 1, side)[SEVEN];
  const top = side === 'you' ? Y - 2.5 * ROW : Y + 0.5 * ROW;
  const lines = toBox(field(x, swept(s * v), s), box(-60, top, W + 60, top + 2 * ROW, s), f, E.file);
  return toBox(lines, side === 'you' ? box(-80, -80, W + 80, Y, s) : box(-80, Y, W + 80, H + 80, s), f, E.zip - 4);
};
/** While nobody has answered, one push after the other runs through the marks of both, on every beat. */
const WAIT = [1, 2, 3, 4, 5].map((n) => E.asks - 16 + 16 * n - 4);
/** The arms of a mark lie back when it is quick. */
const swept = (v: number) => 50 + Math.max(-11, Math.min(11, 0.11 * v));

/** What stands in the file for one of them: seven marks, a name, and the line that they wrote. Then it all goes into the zip. */
export const Written: React.FC<{f: number; side: 'you' | 'them'}> = ({f, side}) => {
  const s = side === 'you' ? 1 : -1;
  const xs = file(f, side), was = file(f - 1, side);
  const T: Tone = side === 'you' ? TONE.you : TONE.them;
  const row = side === 'you' ? Y - 2 * ROW : Y + 2 * ROW, text = side === 'you' ? Y - ROW : Y + ROW;
  const sink = go(f, E.zip - 2, 0.32), shown = `inset(-20px ${100 - 100 * go(f, E.file + 15, 0.36)}% -20px 0)`, id = `written-${side}`;
  // the front mark of yours lies on top of the ones behind it, and the front one of theirs under them: the lamp is on the left
  const order = Array.from({length: SEVEN}, (_, i) => (side === 'you' ? SEVEN - 1 - i : i));
  return (
    <>
      {f > E.file - 12 && (
        <AbsoluteFill style={{clipPath: `path("${path(areaOf(f, side))}")`}}>
          <AbsoluteFill style={{clipPath: s > 0 ? `inset(0 0 ${H / 2}px 0)` : `inset(${H / 2}px 0 0 0)`}}>
            <div style={{...code(EM), position: 'absolute', left: LEFT, top: text - EM / 2, clipPath: shown, transform: `translateY(${s * 260 * sink}px)`}}>{side === 'you' ? YOURS : THEIRS}</div>
            <div style={{...code(EM), position: 'absolute', left: LEFT + 8 * CW, top: row - EM / 2, clipPath: shown, transform: `translateY(${s * 420 * sink}px)`}}>{side === 'you' ? 'you' : 'jonah'}</div>
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      <Page>
        <clipPath id={id}><path d={path(areaOf(f, side))} /></clipPath>
        {order.map((i) => {
          const k = go(f, E.zip - 1, 0.36, 0.5 * i);
          if (k > 0.97) return null;
          const big = mark(s * xs[i], Y, 760, 0.8 * Math.abs(xs[i + 1] - xs[i]) + 34, swept(s * (xs[i] - was[i])));
          const cell = LEFT + CW * (side === 'you' ? i + 0.16 : SEVEN - 1 - i + 0.84);
          const small = between(big, mark(s * cell - WAIT.reduce((v, at) => v + 9 * swell(f, at + 1.5 * i, 2.4), 0), row, 21, 9.5, 48), go(f, E.file, 0.35, 0.8 * i));
          const teeth = put(mark(0, 0, 30, 18, 40), s * (W * (i + 0.5)) / SEVEN, Y - s * 8, 1, -90 * s);
          return <Fold key={i} s={k > 0 ? between(small, teeth, k) : small} flip={s < 0} tone={tone(tone(T, ['#2A1246', '#12061F'], go(f, E.file + 3, 0.38)), T, k)} lines={f > E.file + 6 ? 0 : 5} lift={f < E.file ? 'mid' : f > E.zip - 8 ? 'low' : undefined} />;
        })}
      </Page>
    </>
  );
};

/** One side: its field and what is said on it. */
const Side: React.FC<{f: number; side: 'you' | 'them'; bare?: boolean}> = ({f, side, bare}) => {
  const area = path(areaOf(f, side)), gone = Math.min(100, 118 * go(f, E.file - 10, 0.5));
  return (
    <>
      <Page><g filter={over('high')}><path d={area} fill={C[side]} /></g></Page>
      {!bare && f < E.file + 14 && (
        <AbsoluteFill style={{clipPath: `path("${area}")`}}>
          {side === 'you'
            ? <div style={{...say(104), position: 'absolute', left: 1462, top: Y - 160, clipPath: `inset(-20px 0 -20px ${gone}%)`}}>{'You\nchanged\nline 12.'}</div>
            : <div style={{...say(104), position: 'absolute', left: 82, top: Y - 107, clipPath: `inset(-20px ${gone}% -20px 0)`}}>{'So did\nJonah.'}</div>}
        </AbsoluteFill>
      )}
      <Written f={f} side={side} />
    </>
  );
};

/** The file under it all. Before the two sides meet, line 12 is one line. */
const File: React.FC<{f: number}> = ({f}) => {
  const apart = 2 * ROW * go(f, E.jonah + 1, 0.36);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      {[...AROUND, [12, '  const total = price'] as const].map(([n, t]) => (
        <div key={n} style={{...code(EM, '#9583B3'), position: 'absolute', left: 0, top: Y + (n - 12) * ROW - EM / 2 + Math.sign(n - 12) * apart, opacity: n === 12 ? 1 - go(f, E.jonah + 4) : 1}}>
          <span style={{position: 'absolute', left: 170, width: 100, textAlign: 'right', color: C.dim}}>{n}</span>
          <span style={{position: 'absolute', left: LEFT}}>{t}</span>
        </div>
      ))}
    </AbsoluteFill>
  );
};
/** "=======", between the two. */
const Equals: React.FC<{f: number}> = ({f}) => (
  <Page>
    {Array.from({length: SEVEN}, (_, i) => {
      const k = go(f, E.file + 4, 0.4, 0.8 * i), z = go(f, E.zip - 3, 0.38);
      return [-1, 1].map((q) => <rect key={`${i}${q}`} x={LEFT + CW * i + 4} y={Y + q * lerp(9, 0, z) - 4} width={(CW - 8) * k * (1 - z)} height={8} fill={C.soft} />);
    })}
  </Page>
);

export const Clash: React.FC<{f: number; bare?: boolean}> = ({f, bare}) => (
  <AbsoluteFill>
    <File f={f} />
    {f > E.file - 6 && <Equals f={f} />}
    <Side f={f} side="you" bare={bare} />
    <Side f={f} side="them" bare={bare} />
  </AbsoluteFill>
);
