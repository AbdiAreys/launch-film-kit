import React from 'react';
import {AbsoluteFill} from 'remotion';
import {go} from '../../../src/engine/flow';
import {clamp01, ease, lerp, ramp, swell} from '../../../src/engine/motion';
import {Ask, C, H, Page, TONE, W, X} from '../kit';
import {E} from '../timing';
import {ROWS_Y} from './yard';

// Bars 11 and 12. The rails go slack and are yarn, one of yours and one of Jonah's, and every stitch of a jersey is a small "v". The number of conflicts is knitted into it, and it goes down.

const COLS = 32, ROWS = 21, CW = W / COLS, RH = H / ROWS;
const FONT: Record<string, string> = {
  '0': '01110100011000110001100011000101110', '1': '00100011000010000100001000010001110', '2': '01110100010000100110010001000011111', '3': '01110100010000100110000011000101110', '4': '00010001100101010010111110001000010',
  '5': '11111100001111000001000011000101110', '6': '01110100001000011110100011000101110', '7': '11111000010001000100010000100001000', '8': '01110100011000101110100011000101110', '9': '01110100011000101111000010000101110',
};
const COUNT = [41, 33, 26, 18, 11, 5, 2, 1] as const;
/** The frame on which each number starts from the middle. */
const STEP = COUNT.map((_, i) => (i ? E.go + 2 + ((i - 1) * (E.last - E.go - 6)) / (COUNT.length - 2) : -1));
const lit = (n: number, c: number, r: number) => {
  const t = String(n), wide = t.length * 12 - 2, x = c - Math.round((COLS - wide) / 2), y = r - 2;
  if (x < 0 || y < 0 || y >= 14) return false;
  const d = Math.floor(x / 12), u = x - 12 * d;
  return d < t.length && u < 10 && FONT[t[d]][(y >> 1) * 5 + (u >> 1)] === '1';
};
type Yarn = 'wild' | 'ink' | 'done';
const yarn = (k: number, c: number, r: number): Yarn => (k === 0 ? (lit(41, c, r) ? 'ink' : 'wild') : lit(COUNT[k], c, r) ? 'wild' : 'done');

/** One half of a stitch: a loop of yarn, lying from the outside down to the middle. */
const loop = (x: number, y: number, s: 1 | -1, kx: number, ky: number) => {
  const p = (a: number, b: number) => `${(x + s * a * kx).toFixed(1)} ${(y + b * ky).toFixed(1)}`;
  return `M${p(-29, -29)}C${p(-13, -35)} ${p(0, -10)} ${p(-0.5, 27)}C${p(-13, 25)} ${p(-31, -1)} ${p(-29, -29)}Z`;
};
const twist = (x: number, y: number, s: 1 | -1, kx: number, ky: number) => {
  const p = (a: number, b: number) => `${(x + s * a * kx).toFixed(1)} ${(y + b * ky).toFixed(1)}`;
  return `M${p(-27, -16)}L${p(-14, -27)}M${p(-24, -3)}L${p(-7, -17)}M${p(-17, 9)}L${p(-3, -4)}M${p(-9, 19)}L${p(-1, 9)}`;
};

export const Knit: React.FC<{f: number; bare?: boolean}> = ({f, bare}) => {
  const pile: Record<string, string[]> = {};
  const put = (k: string, d: string) => { (pile[k] ??= []).push(d); };
  const grab = (d: number) => Math.min(1, 1.1 * go(f, E.dark + 2, 0.34, (1100 - d) / 300));
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const x0 = (c + 0.5) * CW, y0 = (r + 0.5) * RH;
    // knitted from the left, and every second row from the right, as one does
    const born = ramp(f, E.knit + 1 + (r % 2 ? COLS - 1 - c : c) * 0.32 + (r % 3), E.knit + 8 + (r % 2 ? COLS - 1 - c : c) * 0.32 + (r % 3), ease.out);
    if (born <= 0.02) continue;
    const d = Math.hypot(x0 - X, y0 - 465);
    // a new number spreads from the middle, and the cloth lifts where it passes
    let k = 0, rise = 0, flip = 1;
    for (let i = 1; i < COUNT.length; i++) {
      const t = STEP[i] + d / 92;
      rise += swell(f, t, 2.6);
      if (yarn(i, c, r) !== yarn(i - 1, c, r)) { const u = clamp01((f - t + 3) / 6); if (u > 0 && u < 1) flip = Math.min(flip, Math.abs(Math.cos(Math.PI * u))); }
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
  const night = go(f, E.dark, 0.3);
  return (
    <AbsoluteFill style={{background: `rgb(${lerp(18, 6, night)},${lerp(6, 2, night)},${lerp(31, 12, night)})`}}>
      <Page>
        {/* the yarn that has not been knitted yet */}
        {f < E.knit + 26 && Array.from({length: 28}, (_, n) => { const r = Math.floor(n * 0.75), left = !(r % 2), done = clamp01((f - E.knit - 2 - (r % 3)) / (COLS * 0.32)); return done >= 1 ? null : <rect key={n} x={left ? W * done : -20} y={ROWS_Y(n) - 5.5} width={W * (1 - done) + 20} height={11} fill={n % 4 < 2 ? TONE.you[0] : TONE.them[0]} />; })}
        {Object.entries(fill).map(([k, c]) => pile[k] && <path key={k} d={pile[k].join('')} fill={c} stroke={C.ink} strokeOpacity={0.34} strokeWidth={2.5} />)}
        {pile.twist && <path d={pile.twist.join('')} stroke={C.ink} strokeOpacity={0.17} strokeWidth={2.2} fill="none" />}
      </Page>
      {!bare && <Ask f={f} at={E.knit + 10} text="do the rest" from={E.rest} to={E.rest + 10} sent={E.go - 2} gone={E.dark} left={[41, 1]} now={COUNT[STEP.filter((t) => f >= t + 4).length - 1]} />}
    </AbsoluteFill>
  );
};
