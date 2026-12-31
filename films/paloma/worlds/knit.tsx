import React from 'react';
import {AbsoluteFill} from 'remotion';
import {flow, go} from '../../../src/engine/flow';
import {clamp01, ease, lerp, ramp, swell} from '../../../src/engine/motion';
import {Ask, C, Ride, H, Page, TONE, W, X, mix, over as over_} from '../kit';
import {E} from '../timing';
import {ROWS_Y} from './yard';

// Bars 11 and 12. The rails go slack and are yarn, one of yours and one of Jonah's, and every stitch of a jersey is a small "v". The number of conflicts is knitted into it, and it goes down.

const COLS = 32, ROWS = 21, CW = W / COLS, RH = H / ROWS;
const FONT: Record<string, string> = {
  '0': '01110100011000110001100011000101110', '1': '00100011000010000100001000010001110', '2': '01110100010000100110010001000011111', '3': '01110100010000100110000011000101110', '4': '00010001100101010010111110001000010',
  '5': '11111100001111000001000011000101110', '6': '01110100001000011110100011000101110', '7': '11111000010001000100010000100001000', '8': '01110100011000101110100011000101110', '9': '01110100011000101111000010000101110',
};
const COUNT = [45, 28, 15, 6, 1] as const;
/** The strip that you typed on is the carriage of the knitting machine: it goes up over the cloth and down again, once on every beat, and behind it is another number. It turns outside the number, so that each of them is seen whole. */
const carriage = (f: number) => flow(f, [[0, 948], ...COUNT.slice(1).map((_, i) => [E.go + 8 + 16 * i, i % 2 ? (i === COUNT.length - 2 ? 948 : 1090) : -190, 0.28] as [number, number, number])]);
/** The frame on which it goes over each row for the first, second, third and fourth time. What lies under its place at the bottom follows by itself. */
const STEP = COUNT.map((_, i) => Array.from({length: ROWS}, (_, r) => {
  if (!i) return -1;
  const y = (r + 0.5) * RH, up = i % 2 === 1;
  if (y > 930) return E.go + 16 * (i - 1) + (up ? 2 + 0.5 * (r - 18) : 15 + 0.5 * (r - 18));
  // it has to have turned round first
  let turned = E.go + 16 * (i - 1) - 4;
  for (let t = turned; t < E.go + 16 * (i - 1) + 8; t += 0.25) if (up ? carriage(t) >= carriage(turned) : carriage(t) <= carriage(turned)) turned = t;
  for (let t = turned; t < E.go + 16 * i + 8; t += 0.25) if (up ? carriage(t) <= y : carriage(t) >= y) return t;
  // the rows that it does not reach follow one after the other
  return E.go + 16 * i + (up ? 1.8 * (3 - r) - 5 : 0);
}));
const lit = (n: number, c: number, r: number) => {
  const t = String(n), wide = t.length * 12 - 2, x = c - Math.round((COLS - wide) / 2), y = r - 2;
  if (x < 0 || y < 0 || y >= 14) return false;
  const d = Math.floor(x / 12), u = x - 12 * d;
  return d < t.length && u < 10 && FONT[t[d]][(y >> 1) * 5 + (u >> 1)] === '1';
};
type Yarn = 'wild' | 'ink' | 'done';
const yarn = (k: number, c: number, r: number): Yarn => (k === 0 ? (lit(COUNT[0], c, r) ? 'ink' : 'wild') : lit(COUNT[k], c, r) ? 'wild' : 'done');

/** One half of a stitch: a loop of yarn, lying from the outside down to the middle. */
const loop = (x: number, y: number, s: 1 | -1, kx: number, ky: number) => {
  const p = (a: number, b: number) => `${(x + s * a * kx).toFixed(1)} ${(y + b * ky).toFixed(1)}`;
  return `M${p(-29, -29)}C${p(-13, -35)} ${p(0, -10)} ${p(-0.5, 27)}C${p(-13, 25)} ${p(-31, -1)} ${p(-29, -29)}Z`;
};
const twist = (x: number, y: number, s: 1 | -1, kx: number, ky: number) => {
  const p = (a: number, b: number) => `${(x + s * a * kx).toFixed(1)} ${(y + b * ky).toFixed(1)}`;
  return `M${p(-27, -16)}L${p(-14, -27)}M${p(-24, -3)}L${p(-7, -17)}M${p(-17, 9)}L${p(-3, -4)}M${p(-9, 19)}L${p(-1, 9)}`;
};

/** The dark that everything goes into when one is left. */
export const night = (f: number) => mix(C.ink, '#06020C', go(f, E.dark, 0.3));
export const Knit: React.FC<{f: number; bare?: boolean; over?: boolean}> = ({f, bare, over}) => {
  const pile: Record<string, string[]> = {};
  const put = (k: string, d: string) => { (pile[k] ??= []).push(d); };
  const grab = (d: number) => Math.min(1, 1.1 * go(f, E.dark + 2, 0.34, (1100 - d) / 300));
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const x0 = (c + 0.5) * CW, y0 = (r + 0.5) * RH;
    // knitted from the left, and every second row from the right, as one does
    const born = ramp(f, E.knit + 1 + (r % 2 ? COLS - 1 - c : c) * 0.32 + (r % 3), E.knit + 8 + (r % 2 ? COLS - 1 - c : c) * 0.32 + (r % 3), ease.out);
    if (born <= 0.02) continue;
    const d = Math.hypot(x0 - X, y0 - 465);
    // the cloth lifts where the carriage goes over it, and is another number behind it
    let k = 0, rise = 0, flip = 1;
    for (let i = 1; i < COUNT.length; i++) {
      const t = STEP[i][r];
      rise += swell(f, t, 2.6);
      if (yarn(i, c, r) !== yarn(i - 1, c, r)) { const u = clamp01((f - t + 2) / 4); if (u > 0 && u < 1) flip = Math.min(flip, Math.abs(Math.cos(Math.PI * u))); }
      if (f >= t) k = i;
    }
    const y1 = yarn(k, c, r), g = grab(d), big = born * (1 + 0.16 * Math.min(1, rise)) * (1 - g);
    const x = lerp(x0, X, g), y = lerp(y0 - 7 * Math.min(1, rise), 540, g);
    if (big < 0.03) continue;
    for (const s of [1, -1] as const) {
      const [kx, ky] = [big * Math.max(0.08, flip) * 1.02, big * 0.93];
      put(`${y1}${s}`, loop(x, y, s, kx, ky));
      put('twist', twist(x, y, s, kx, ky));
    }
  }
  const fill: Record<string, string> = {'wild1': '#FF6A14', 'wild-1': '#1CA8FF', 'ink1': '#3A2160', 'ink-1': '#24123F', 'done1': '#FFFFFF', 'done-1': '#E4DAF0'};
  return (
    <AbsoluteFill style={{background: over ? undefined : night(f)}}>
      <Page>
        {/* the yarn that has not been knitted yet */}
        {f < E.knit + 26 && Array.from({length: 28}, (_, n) => { const r = Math.floor(n * 0.75), left = !(r % 2), done = clamp01((f - E.knit - 2 - (r % 3)) / (COLS * 0.32)); return done >= 1 ? null : <rect key={n} x={left ? W * done : -20} y={ROWS_Y(n) - 5.5} width={W * (1 - done) + 20} height={11} fill={n % 4 < 2 ? TONE.you[0] : TONE.them[0]} />; })}
        {Object.entries(fill).map(([k, c]) => pile[k] && <path key={k} d={pile[k].join('')} fill={c} stroke={C.ink} strokeOpacity={0.34} strokeWidth={2.5} />)}
        {pile.twist && <path d={pile.twist.join('')} stroke={C.ink} strokeOpacity={0.17} strokeWidth={2.2} fill="none" />}
      </Page>
      {/* the needle that the carriage sits on, as wide as the cloth */}
      {!bare && <Page><g filter={over_('mid')} transform={`translate(${X} ${carriage(f)}) scale(${go(f, E.go - 3, 0.36) * (1 - go(f, E.go + 68, 0.34))} 1)`}><path d={`M${-X - 40} 0V-26H${X + 40}V0Z`} fill={TONE.plum[0]} /><path d={`M${-X - 40} 0V26H${X + 40}V0Z`} fill={TONE.plum[1]} /></g></Page>}
      {!bare && <Ride x={X} y={carriage(f)} k={1 + 0.5 * go(f, E.go - 2, 0.4) * (1 - go(f, E.go + 68, 0.34))}><Ask f={f} at={E.knit + 10} text="do the rest" from={E.rest} to={E.rest + 10} sent={E.go - 4} gone={E.dark} left={[45, 1]} now={COUNT[STEP.filter((t) => f >= t[10]).length - 1]} /></Ride>}
    </AbsoluteFill>
  );
};
