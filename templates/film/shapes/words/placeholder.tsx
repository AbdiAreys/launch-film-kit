import React from 'react';
import {useCurrentFrame} from 'remotion';
import {rand} from '../../src/engine/motion';
import {C, SAY} from './product';

// PLACEHOLDER FILE. A made-up service that weaves a pattern from a word, so that the film can be judged before the product is in it.
// Nothing here is real. When product.tsx no longer needs anything from this file, delete it: npm run check fails while it is here.
// What is worth keeping: each thing it makes is rich, plainly different from the last, and moves by itself.

export type Weave = {word: string; ground: string; ink: string; thread: string};
export const WEAVES: Weave[] = [
  {word: 'tide', ground: '#0B3C5D', ink: '#7CC6D6', thread: '#F2EAD3'},
  {word: 'wheat', ground: '#D9A32B', ink: '#7A3E0A', thread: '#FBE7B2'},
  {word: 'rain', ground: '#2A2D3E', ink: '#8FA3D9', thread: '#E8ECFA'},
  {word: 'fern', ground: '#0F4A33', ink: '#8CCB6B', thread: '#E9F2C8'},
  {word: 'static', ground: '#D8412F', ink: '#2B0B12', thread: '#F7C9A9'},
];

/** Where the threads of the tide lie: line `r` at `x`. The film picks one of them up. */
export const tide = (r: number, x: number, f: number) => r * 44 + Math.sin(x / 92 + r * 0.62 + f * 0.09) * 15 + Math.sin(x / 210 - r * 0.3 - f * 0.05) * 17;

const Tide: React.FC<{w: Weave; f: number; W: number; H: number}> = ({w, f, W, H}) => {
  const rows = Math.ceil(H / 44) + 3;
  const row = (r: number, d = 0) => Array.from({length: Math.ceil(W / 14) + 3}, (_, i) => `${i ? 'L' : 'M'}${(i - 1) * 14} ${(tide(r, (i - 1) * 14, f) + d).toFixed(1)}`).join('');
  return (
    <>
      {Array.from({length: rows}, (_, r) => <path key={r} d={row(r - 1)} fill="none" stroke={r % 4 === 1 ? w.thread : w.ink} strokeWidth={r % 4 === 1 ? 9 : 18} />)}
      {Array.from({length: rows}, (_, r) => <path key={`d${r}`} d={row(r - 1, 21)} fill="none" stroke={w.thread} strokeWidth={4} strokeDasharray="13 21" />)}
    </>
  );
};
const Wheat: React.FC<{w: Weave; f: number; W: number; H: number}> = ({w, f, W, H}) => {
  const out: string[] = [];
  const stems: string[] = [];
  for (let i = 0; i <= W / 118 + 1; i++)
    for (let j = -1; j <= H / 330 + 1; j++) {
      const [x, y] = [i * 118 + (j % 2 ? 59 : 0), j * 330 + 60];
      const lean = Math.sin(f * 0.11 + i * 0.7 + j) * 13;
      stems.push(`M${x} ${y + 300}Q${x} ${y + 150} ${x + lean} ${y}`);
      for (let k = 0; k < 6; k++)
        for (const s of [-1, 1]) {
          const [cx, cy] = [x + lean * (1 - k / 7), y + k * 27];
          out.push(`M${cx} ${cy + 20}Q${cx + s * 40} ${cy + 8} ${cx + s * 30} ${cy - 28}Q${cx + s * 3} ${cy - 12} ${cx} ${cy + 20}Z`);
        }
      out.push(`M${x + lean} ${y + 6}Q${x + lean + 15} ${y - 18} ${x + lean} ${y - 46}Q${x + lean - 15} ${y - 18} ${x + lean} ${y + 6}Z`);
    }
  return (
    <>
      <path d={stems.join('')} fill="none" stroke={w.thread} strokeWidth={6} />
      <path d={out.join('')} fill={w.ink} />
    </>
  );
};
const Rain: React.FC<{w: Weave; f: number; W: number; H: number}> = ({w, f, W, H}) => {
  const [thick, thin]: string[][] = [[], []];
  for (let i = 0; i <= W / 21; i++) {
    const v = 7 + 9 * rand(i * 3.3);
    const step = 130 + 90 * rand(i * 7.1);
    const off = ((f * v + rand(i) * 400) % step) - step;
    for (let y = off; y < H + step; y += step) {
      const long = step * (0.35 + 0.4 * rand(i + 5));
      (i % 3 ? thick : thin).push(`M${i * 21} ${y.toFixed(1)}v${long.toFixed(1)}`);
    }
  }
  return (
    <>
      <path d={thick.join('')} stroke={w.ink} strokeWidth={9} strokeLinecap="round" />
      <path d={thin.join('')} stroke={w.thread} strokeWidth={5} strokeLinecap="round" />
    </>
  );
};
const Fern: React.FC<{w: Weave; f: number; W: number; H: number}> = ({w, f, W, H}) => {
  const [leaf, rib]: string[][] = [[], []];
  for (let i = -1; i <= W / 210 + 1; i++)
    for (let j = -1; j <= H / 260 + 1; j++) {
      const [x, y] = [i * 210 + (j % 2 ? 105 : 0), j * 260];
      const open = 0.72 + 0.28 * Math.sin(f * 0.13 - (i + j) * 0.8);
      rib.push(`M${x} ${y + 236}V${y}`);
      for (let k = 0; k < 9; k++) {
        const long = (10 - k) * 10.5 * open + 8;
        const cy = y + 222 - k * 25;
        for (const s of [-1, 1]) leaf.push(`M${x} ${cy}Q${x + s * long * 0.5} ${cy - 24} ${x + s * long} ${cy - 23 * open - 5}Q${x + s * long * 0.55} ${cy + 4} ${x} ${cy}Z`);
      }
    }
  return (
    <>
      <path d={leaf.join('')} fill={w.ink} />
      <path d={rib.join('')} stroke={w.thread} strokeWidth={5} />
    </>
  );
};
const Static: React.FC<{w: Weave; f: number; W: number; H: number}> = ({w, f, W, H}) => {
  const [a, b]: string[][] = [[], []];
  const q = 40;
  const tick = Math.floor(f / 3);
  for (let i = 0; i <= W / q; i++)
    for (let j = 0; j <= H / q; j++) {
      const v = rand(i * 12.9 + j * 78.2 + Math.floor((tick + rand(i * 3 + j * 7) * 9) / 9) * 3.7);
      if (v < 0.44) a.push(`M${i * q} ${j * q}h${q}v${q * (v < 0.2 ? 1 : 0.5)}h${-q}z`);
      else if (v > 0.8) b.push(`M${i * q} ${j * q + q / 4}h${q}v${q / 4}h${-q}z`);
    }
  return (
    <>
      <path d={a.join('')} fill={w.ink} />
      <path d={b.join('')} fill={w.thread} />
    </>
  );
};
const DRAW = [Tide, Wheat, Rain, Fern, Static];

/** The cloth, `w` by `h`, woven for as long as it is looked at. */
export const Cloth: React.FC<{i: number; w: number; h: number; at?: number}> = ({i, w, h, at}) => {
  const now = useCurrentFrame();
  const f = at ?? now;
  const Draw = DRAW[i];
  return (
    <svg width={w} height={h} style={{display: 'block', overflow: 'hidden'}}>
      <rect width={w} height={h} fill={WEAVES[i].ground} />
      <Draw w={WEAVES[i]} f={f} W={w} H={h} />
      {/* the weave itself: one thread over, one under */}
      <defs><pattern id={`twill${i}`} width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="#000" strokeWidth="1.1" opacity="0.2" /><path d="M0 3L3 0M3 6L6 3" stroke="#fff" strokeWidth="0.7" opacity="0.14" /></pattern></defs>
      <rect width={w} height={h} fill={`url(#twill${i})`} />
    </svg>
  );
};

/** A sample of it, 760 square, cut with pinking shears. */
const TEETH = 26;
const EDGE = (() => {
  const s = 760 / TEETH;
  const run = Array.from({length: TEETH}, (_, i) => i);
  return [...run.flatMap((i) => [`${i * s}px 11px`, `${(i + 0.5) * s}px 0px`]), ...run.flatMap((i) => [`749px ${i * s}px`, `760px ${(i + 0.5) * s}px`]), ...run.flatMap((i) => [`${760 - i * s}px 749px`, `${760 - (i + 0.5) * s}px 760px`]), ...run.flatMap((i) => [`11px ${760 - i * s}px`, `0px ${760 - (i + 0.5) * s}px`])].join(',');
})();
export const Swatch: React.FC<{i: number; at?: number}> = ({i, at}) => <div style={{width: 760, height: 760, clipPath: `polygon(${EDGE})`}}><Cloth i={i} w={760} h={760} at={at} /></div>;

/** The key that sends the word, drawn 760 wide. Its side is seen until it goes down. */
export const ReturnKey: React.FC<{down: number; pressed: number}> = ({down}) => (
  <svg width={760} height={760} viewBox="0 0 760 760" style={{overflow: 'visible'}}>
    <rect x={0} y={60} width={760} height={700} rx={36} fill="#B9AE93" />
    <g transform={`translate(0 ${54 * down})`}>
      <rect x={0} y={0} width={760} height={700} rx={36} fill={C.linen} />
      <rect x={30} y={24} width={700} height={640} rx={24} fill="none" stroke="#fff" strokeWidth={5} />
      <path d="M560 170V356H210M320 246L204 356L320 466" fill="none" stroke={C.night} strokeWidth={22} strokeLinejoin="miter" />
      <text x={66} y={632} fontFamily={SAY} fontWeight={300} fontSize={110} letterSpacing={-3} fill={C.night}>weave</text>
    </g>
  </svg>
);
