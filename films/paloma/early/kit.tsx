// What the three ideas were drawn with. Only ideas.tsx uses it.
import React from 'react';
import {filmFonts} from '../../../src/engine/fonts';
import {pathOf, word, wordWidth, type Letter, type Outlines} from '../../../src/engine/letters';
import {clamp01, lerp} from '../../../src/engine/motion';
import fonts from '../fonts.json';
import letters from '../outlines.json';
import {beaten, chevron, feather, moved, path, WING, type P} from './shape';

// What Paloma's film is drawn with. Everything is cut from one outline, the chevron that Git writes seven times on each side of a conflict (shape.ts), and lit by one lamp.

export const NAME = 'Paloma';
export const W = 1920;
export const H = 1080;
export const X = W / 2;
export const Y = H / 2;

/** Two people, and what becomes of them. #FF5C00 and #00A3FF add up to #FFFFFF exactly, so where the two lie over each other as light there is white.
 *  White is held back: nothing in the film is white before two sides have been settled. */
export const C = {you: '#FF5C00', them: '#00A3FF', done: '#FFFFFF', ink: '#12061F', night: '#000000', youDeep: '#C93A00', themDeep: '#0070D6', youPale: '#FFB184', themPale: '#8FD6FF', paper: '#F3EEF8', soft: '#8B7F9C'};

const F = filmFonts('paloma', fonts);
export const VOICE = F.voice, CODE = F.code;
export const GLYPHS = letters as unknown as Outlines;
export const say = (size: number, color: string = C.ink, weight = 500): React.CSSProperties => ({fontFamily: VOICE, fontWeight: weight, fontSize: size, color, letterSpacing: size > 60 ? '-0.03em' : '-0.01em', lineHeight: 1.08, whiteSpace: 'nowrap'});
export const code = (size: number, color: string = C.ink): React.CSSProperties => ({fontFamily: CODE, fontWeight: 500, fontSize: size, color, lineHeight: 1.2, whiteSpace: 'pre'});

/** The one lamp: up and a little to the left. A thing `lift` pixels above what lies under it throws this. */
export const shade = (lift: number, dark = 0.42) => (lift > 0.3 ? `drop-shadow(${(0.3 * lift).toFixed(1)}px ${lift.toFixed(1)}px ${(0.85 * lift).toFixed(1)}px rgba(18,6,31,${dark}))` : undefined);

/** The whole frame as one drawing. */
export const Page: React.FC<{lift?: number; dark?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({lift = 0, dark, style, children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: shade(lift, dark), ...style}}>{children}</svg>
);

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => { const [p, q] = [hex(a), hex(b)]; const u = clamp01(t); return `#${p.map((v, i) => Math.round(lerp(v, q[i], u)).toString(16).padStart(2, '0')).join('')}`; };

// ---------- the zip: two tapes, their teeth, and the slider that makes one of them ----------
export const TOOTH = {pitch: 74, h: 37, w: 25};
/** How far each tape has come away from the seam, `d` pixels in front of the slider. Behind it: not at all. */
export const gape = (d: number, wide: number) => (d <= 0 ? 0 : wide * (1 - Math.exp(-((d / 560) ** 1.55))));
const TAPE_EDGE = 21;
/** One side of the zip. `up` is the upper tape, whose teeth are "<" turned to point down; the lower one has ">" pointing up. Letters printed on it are cut along the seam and go with it. */
export const Tape: React.FC<{up: boolean; seam: number; slider: number; wide: number; fill: string; tooth: string; toothLit: string; print?: Letter[]; inks?: [string, string]; run?: number; children?: React.ReactNode}> = ({up, seam, slider, wide, fill, tooth, toothLit, print = [], inks = [C.done, C.ink], run = 0, children}) => {
  const s = up ? -1 : 1;
  const edge = (x: number) => seam + s * gape(x - slider, wide);
  const xs = Array.from({length: 97}, (_, i) => -40 + (i * (W + 80)) / 96);
  const far = up ? -60 : H + 60;
  const rim = (off: number) => xs.map((x) => `${x.toFixed(1)} ${(edge(x) + s * off).toFixed(1)}`).join('L');
  const bend = ([x, y]: P): P => { const y0 = up ? Math.min(y, seam - TAPE_EDGE - 6) : Math.max(y, seam + TAPE_EDGE + 6); return [x, y0 + s * gape(x - slider, wide)]; };
  const teeth = Array.from({length: Math.ceil(W / TOOTH.pitch) + 3}, (_, i) => (i - 1 + (up ? 0 : 0.5)) * TOOTH.pitch + (run % TOOTH.pitch));
  const id = up ? 'up' : 'low';
  return (
    <g>
      <path d={`M-40 ${far}L${rim(0)}L${W + 40} ${far}Z`} fill={fill} />
      {children}
      <path d={`M${rim(TAPE_EDGE + 24)}`} fill="none" stroke={C.ink} strokeOpacity={0.16} strokeWidth={5} />
      {[0, 1].map((k) => (
        <g key={k} clipPath={`url(#zip-${id}-${k})`}>
          <clipPath id={`zip-${id}-${k}`}><rect x={k ? slider : -60} y={-400} width={k ? W + 400 : slider + 60} height={H + 800} /></clipPath>
          {print.map((l, i) => <path key={i} d={pathOf(l.pts, bend)} fillRule="evenodd" fill={inks[k]} />)}
        </g>
      ))}
      {teeth.map((x, i) => {
        const d = 4; const turn = (Math.atan2(edge(x + d) - edge(x - d), 2 * d) * 180) / Math.PI;
        const at = moved(chevron(TOOTH.pitch * 0.47, TOOTH.w, 0.78), x, edge(x) - s * 13, 1, up ? -90 + turn : 90 + turn);
        return <g key={i}><path d={path(at)} fill={tooth} /><path d={path(moved(chevron(TOOTH.pitch * 0.47, 8, 0.78), x, edge(x) - s * 13, 1, up ? -90 + turn : 90 + turn))} fill={toothLit} /></g>;
      })}
    </g>
  );
};

/** Paloma's mark: "<" and ">" back to back, which is a diamond as long as they are closed. `open` takes them apart. */
export const Mark: React.FC<{x: number; y: number; h: number; open?: number; you?: string; them?: string}> = ({x, y, h, open = 0, you = C.you, them = C.them}) => (
  <g>
    <path d={path(moved(chevron(h, h * 0.52, 0.72), x - h * 0.72 - h * 0.1 - open, y))} fill={you} />
    <path d={path(moved(chevron(h, h * 0.52, 0.72), x + h * 0.72 + h * 0.1 + open, y, 1, 0, -1))} fill={them} />
  </g>
);

/** The slider, as large as a door: the product's button, made of metal. (x, y) is where the teeth meet in it; its pull hangs on the side it came from. */
export const Slider: React.FC<{x: number; y: number; k?: number; swing?: number; press?: number; children?: React.ReactNode}> = ({x, y, k = 1, swing = 0, press = 0, children}) => (
  <g transform={`translate(${x} ${y}) scale(${k * (1 - 0.05 * press)})`}>
    <defs>
      <linearGradient id="metal" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stopColor="#6B5A86" /><stop offset="0.16" stopColor="#3A2A55" /><stop offset="0.62" stopColor="#1D0F31" /><stop offset="1" stopColor="#0C0318" /></linearGradient>
      <linearGradient id="metal2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8E7CAB" /><stop offset="0.2" stopColor="#46345F" /><stop offset="1" stopColor="#1A0C2C" /></linearGradient>
    </defs>
    <g style={{filter: shade(46, 0.5)}}>
      <path d="M-196 -86C-196 -118 -170 -140 -138 -140L96 -196C150 -208 190 -176 190 -120L190 120C190 176 150 208 96 196L-138 140C-170 140 -196 118 -196 86Z" fill="url(#metal)" />
      <path d="M-180 -84C-180 -108 -160 -126 -136 -126L98 -181C140 -190 175 -164 175 -120L175 120C175 164 140 190 98 181L-136 126C-160 126 -180 108 -180 84Z" fill="none" stroke="#B9A8D6" strokeOpacity={0.35} strokeWidth={3} />
    </g>
    <g transform={`rotate(${swing} -40 0)`}>
      <g style={{filter: shade(30, 0.55)}}>
        <path d="M-84 -34H-300C-330 -34 -350 -58 -384 -76L-590 -76C-624 -76 -648 -50 -648 0C-648 50 -624 76 -590 76L-384 76C-350 58 -330 34 -300 34H-84Z" fill="url(#metal2)" />
        <rect x={-126} y={-58} width={128} height={116} rx={34} fill="url(#metal)" stroke="#B9A8D6" strokeOpacity={0.3} strokeWidth={3} />
      </g>
      {children}
    </g>
  </g>
);

/** A word set as outlines round a middle. */
export const centred = (text: string, em: number, x: number, base: number, track = -0.03 * em) => word(GLYPHS, text, em, x - wordWidth(GLYPHS, text, em, track) / 2, base, track);

// ---------- the dove: the two rows of seven, turned round ----------
export const Leaf: React.FC<{x: number; y: number; turn: number; k: number; fill?: string}> = ({x, y, turn, k, fill = '#7C9A2E'}) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${k})`}><path d="M0 0C18 -26 62 -34 104 0C62 24 20 22 0 0Z" fill={fill} /><path d="M4 0C36 -9 70 -8 100 0C64 24 20 22 0 0Z" fill="#12061F" opacity={0.16} /></g>
);
/** An olive branch: seven leaves on each side of one stem. `grown` 0 to 1. */
export const Branch: React.FC<{x: number; y: number; turn?: number; k?: number; grown?: number}> = ({x, y, turn = 0, k = 1, grown = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${k})`}>
    <path d={`M-70 14C20 ${4 - 10 * grown} 160 -26 ${lerp(20, 410, grown)} ${lerp(0, 26, grown)}`} fill="none" stroke="#5B6B1E" strokeWidth={8} strokeLinecap="round" />
    {Array.from({length: 14}, (_, i) => { const n = i >> 1; const s = i % 2 ? 1 : -1; const g = clamp01(grown * 1.8 - n * 0.11); const at = 24 + 56 * n; return g > 0 ? <Leaf key={i} x={at} y={2 - 0.11 * at + 0.00042 * at * at * 1.1} turn={s * (46 - 3 * n) + 4} k={g * lerp(1, 0.72, n / 6)} fill={s < 0 ? '#A9C24B' : '#7C9A2E'} /> : null; })}
  </g>
);

export type Pose = {x: number; y: number; k?: number; beat?: number; lift?: number; raise?: number; grown?: number; glow?: number; tail?: number};
/** The bird. Its left wing is "<<<<<<<" and its right wing is ">>>>>>>", feather by feather. White, with your light on one side and theirs on the other. */
export const Dove: React.FC<Pose & {feathers?: (side: 0 | 1, i: number) => P[] | null}> = ({x, y, k = 1, beat = 0, lift = 0, raise = 0, grown = 1, tail = 1, feathers}) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <defs>
      {([['wing-you', C.youPale, C.you], ['wing-them', C.themPale, C.them]] as const).map(([id, pale]) => (
        <linearGradient key={id} id={id} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={-960} y2={-220}><stop offset={0} stopColor="#fff" /><stop offset={0.5} stopColor="#fff" /><stop offset={1} stopColor={pale} /></linearGradient>
      ))}
      <linearGradient id="breast" x1="0" x2="1" y1="0" y2="0.2"><stop offset="0" stopColor="#FFE3D2" /><stop offset="0.34" stopColor="#fff" /><stop offset="0.7" stopColor="#fff" /><stop offset="1" stopColor="#CFEBFF" /></linearGradient>
    </defs>
    {tail > 0 && [0, 6, 1, 5, 2, 4, 3].map((n) => { const a = (n - 3) * 13.5 * tail; const short = Math.abs(n - 3) * 16; return <g key={n} transform={`translate(0 112) rotate(${a})`} style={{filter: shade(11, 0.34)}}><path d={`M-20 0C-42 110 -60 214 -48 ${268 - short}C-40 ${318 - short} 40 ${318 - short} 48 ${268 - short}C60 214 42 110 20 0Z`} fill={n > 3 ? '#FFEFE4' : n < 3 ? '#E4F4FF' : '#fff'} /></g>; })}
    {([1, -1] as const).map((flip, side) => (
      <g key={flip} transform={`translate(${-flip * 46} -26) scale(${flip} 1)`}>
        {Array.from({length: WING}, (_, i) => {
          const pts = feathers ? feathers(side as 0 | 1, i) : feather(i);
          if (!pts) return null;
          return <path key={i} d={path(moved(beaten(pts, beat, lift), 0, 0, 1, raise * (1 - 0.35 * (i / 6))))} fill={`url(#wing-${side ? 'them' : 'you'})`} style={{filter: shade(12, 0.34)}} />;
        })}
      </g>
    ))}
    <g style={{filter: shade(16, 0.36)}}>
      <Branch x={150} y={-168} k={0.74} turn={-6} grown={grown} />
      <path d="M70 -198C100 -194 128 -180 152 -160C126 -152 96 -150 66 -156Z" fill="#F0A33B" />
      <path d="M68 -175C98 -172 126 -166 152 -160C126 -152 96 -150 66 -156Z" fill="#C97A17" />
      <path d="M8 -250C-44 -254 -84 -218 -86 -166C-88 -118 -112 -76 -112 4C-112 104 -58 176 0 206C58 176 112 104 112 4C112 -66 78 -108 74 -146C74 -154 80 -164 78 -182C72 -222 46 -247 8 -250Z" fill="url(#breast)" />
    </g>
    <circle cx={34} cy={-190} r={11} fill={C.ink} /><circle cx={37.500} cy={-194} r={3.500} fill="#fff" />
  </g>
);
