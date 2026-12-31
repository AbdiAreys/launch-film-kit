import React from 'react';
import {AbsoluteFill} from 'remotion';
import {assets} from '../../src/engine/assets';
import {go} from '../../src/engine/flow';
import {filmFonts} from '../../src/engine/fonts';
import {clamp01, lerp, press} from '../../src/engine/motion';
import {word, wordWidth, type Outlines} from '../../src/engine/letters';
import fonts from './fonts.json';
import letters from './outlines.json';
import {arms, feather, line, mark, mirrored, path, plank, put, SEVEN, type Arms, type Strip} from './shape';

// What Paloma's film is made of: strips of paper with one fold in them (shape.ts), under one lamp that hangs up and to the left. The upper arm of a strip looks at the lamp, the lower one away from it.

export const NAME = 'Paloma';
export const W = 1920;
export const H = 1080;
export const X = W / 2;
export const Y = H / 2;

/** Two people, and what becomes of them. #FF5C00 and #00A3FF add up to #FFFFFF exactly, so where their light lies over each other there is white. White is held back: nothing in the film is white before two sides are settled. */
export const C = {you: '#FF5C00', them: '#00A3FF', done: '#FFFFFF', ink: '#12061F', plum: '#2A1246', violet: '#3C1D69', soft: '#C9B8DE', dim: '#6A568A', night: '#000000'};
export type Tone = readonly [lit: string, dark: string];
/** What the lamp makes of each of them: the side that looks at it, and the side that does not. */
export const TONE = {you: ['#FF7E36', '#CC4000'], them: ['#46BEFF', '#0070D0'], ink: ['#38205A', '#1C0C30'], plum: ['#4A2878', '#2A1246'], whiteYou: ['#FFFFFF', '#FFCDB0'], whiteThem: ['#FFFFFF', '#B4DFFF'], white: ['#FFFFFF', '#DDD3EA'], pale: ['#FFE2CF', '#FFC4A0'], gold: ['#FFBE45', '#E08A00'], ask: ['#8C5FE6', '#6A3FC4']} as const satisfies Record<string, Tone>;

const F = filmFonts('paloma', fonts);
export const VOICE = F.voice, CODE = F.code;
export const GLYPHS = letters as unknown as Outlines;
export const say = (size: number, color: string = C.ink, weight = 560): React.CSSProperties => ({fontFamily: VOICE, fontWeight: weight, fontSize: size, color, letterSpacing: size > 60 ? '-0.035em' : '-0.015em', lineHeight: 1.02, whiteSpace: 'pre'});
export const code = (size: number, color: string = C.ink): React.CSSProperties => ({fontFamily: CODE, fontWeight: 500, fontSize: size, color, lineHeight: 1, whiteSpace: 'pre'});

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => { const [p, q] = [hex(a), hex(b)]; const u = clamp01(t); return `#${p.map((v, i) => Math.round(lerp(v, q[i], u)).toString(16).padStart(2, '0')).join('')}`; };
export const tone = (a: Tone, b: Tone, t: number): Tone => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

/** The lamp's shadows, for things that lie 4, 10, 20 and 44 pixels above what is under them. */
const LIFTS = {low: [2, 4, 3, 0.34], mid: [4, 11, 8, 0.4], high: [8, 22, 17, 0.44], far: [16, 46, 38, 0.5]} as const;
export type Lift = keyof typeof LIFTS;
export const over = (l?: Lift) => (l ? `url(#${l})` : undefined);
/** The whole frame as one drawing. */
export const Page: React.FC<{style?: React.CSSProperties; children: React.ReactNode}> = ({style, children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>
    <defs>{Object.entries(LIFTS).map(([id, [dx, dy, s, o]]) => <filter key={id} id={id} x="-40%" y="-40%" width="180%" height="190%" colorInterpolationFilters="sRGB"><feDropShadow dx={dx} dy={dy} stdDeviation={s} floodColor="#12061F" floodOpacity={o} /></filter>)}</defs>
    {children}
  </svg>
);
export const css = (l: Lift) => { const [dx, dy, s, o] = LIFTS[l]; return `drop-shadow(${dx}px ${dy}px ${s}px rgba(18,6,31,${o}))`; };

/** One folded strip, drawn. `flip` makes ">" out of "<". */
export const Fold: React.FC<{s: Strip; tone: Tone; flip?: boolean; lines?: number; fine?: number; lift?: Lift; ink?: string; seal?: boolean}> = ({s, tone: [lit, dark], flip, lines = 5, fine = 0.24, lift, ink = C.ink, seal}) => {
  const raw = arms(s, lines);
  return <Drawn a={flip ? mirrored(raw) : raw} tone={[lit, dark]} fine={lines ? fine : 0} lift={lift} ink={ink} thin={Math.max(0.6, Math.min(1.8, s.w * 0.024))} seal={seal} />;
};
export const Drawn: React.FC<{a: Arms; tone: Tone; fine?: number; lift?: Lift; ink?: string; thin?: number; seal?: boolean}> = ({a, tone: [lit, dark], fine = 0.24, lift, ink = C.ink, thin = 1.500, seal}) => (
  <g filter={over(lift)}>
    <path d={path(a.lower)} fill={dark} stroke={seal ? dark : undefined} strokeWidth={2} />
    <path d={path(a.upper)} fill={lit} />
    {fine > 0 && <path d={a.lines.map(line).join('')} fill="none" stroke={ink} strokeWidth={thin} strokeOpacity={fine} />}
  </g>
);
/** Paloma's mark: "<" and ">" back to back, a diamond. `open` takes them apart. */
export const Mark: React.FC<{x: number; y: number; h: number; open?: number; you?: Tone; them?: Tone; thick?: number}> = ({x, y, h, open = 0, you = TONE.you, them = TONE.them, thick = 0.5}) => {
  const a = 0.9 * h, i = 1 - thick, gap = 0.035 * h + open;
  return (
    <g transform={`translate(${x} ${y})`}>
      {([[-1, you], [1, them]] as const).map(([s, [lit, dark]]) => (
        <g key={s} transform={`translate(${s * gap} 0)`}><path d={`M${s * a} 0L0 ${-h}V${-h * i}L${s * a * i} 0Z`} fill={lit} /><path d={`M${s * a} 0L0 ${h}V${h * i}L${s * a * i} 0Z`} fill={dark} /></g>
      ))}
    </g>
  );
};

// ---------- the product: one strip that you say it to ----------
export const ASK = {x: X, y: 948, h: 96, em: 46};
const NOTCH = 40;
/** What is typed at the last conflict: that he is right, and not which side to take. */
export const LAST = 'jonah is right';
/** How wide the strip is with `n` letters on it, when one figure says how many are left. */
export const askWide = (n: number) => 298 + (n + 11) * ASK.em * 0.6;
/** The prompt of Paloma. It opens out of the mark on `at`, `text` is typed from `from` on and complete on `to`, and `sent` presses it. `left`: the number of conflicts, and what it becomes on `settled`. */
export const Ask: React.FC<{f: number; at: number; text: string; from: number; to: number; sent: number; gone?: number; stays?: boolean; left?: readonly [number, number]; settled?: number; now?: number; /** After so many letters whoever is typing stops for so many frames. */ thinks?: readonly [number, number]; children?: React.ReactNode; style?: React.CSSProperties}> = ({f, at, text, from, to, sent, gone = Infinity, stays, left, settled = Infinity, now, thinks = [0, 0], children, style}) => {
  const open = go(f, at, 0.4) * (stays ? 1 : 1 - go(f, gone, 0.44));
  if (open < 0.002) return null;
  const pace = (text.length - 1) / Math.max(1, to - from - thinks[1]), pause = from + (thinks[0] - 1) / pace;
  const n = f < from ? 0 : Math.min(text.length, 1 + Math.floor((f - from - (thinks[1] ? Math.min(thinks[1], Math.max(0, f - pause)) : 0)) * pace));
  const p = press(f, sent, 3), seen = clamp01((go(f, at, 0.4) - 0.9) * 12) * (1 - clamp01((f - gone + 8) / 3));
  const caret = n < text.length || (f < sent && Math.floor((f - to) / 9) % 2 === 0);
  return (
    <div style={{position: 'absolute', left: ASK.x, top: ASK.y, width: 0, height: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', filter: css('high'), transform: `scale(${1 - 0.045 * p})`, ...style}}>
      <div style={{flex: 'none', height: ASK.h, clipPath: `polygon(${50 - 50 * open}% 50%, calc(${50 - 50 * open}% + ${NOTCH * open}px) 0, calc(${50 + 50 * open}% - ${NOTCH * open}px) 0, ${50 + 50 * open}% 50%, calc(${50 + 50 * open}% - ${NOTCH * open}px) 100%, calc(${50 - 50 * open}% + ${NOTCH * open}px) 100%)`, background: `linear-gradient(${TONE.ask[0]} 50%, ${TONE.ask[1]} 50%)`, display: 'flex', alignItems: 'center', gap: 26, padding: '0 66px 0 58px'}}>
        <svg width={64} height={56} viewBox="-32 -28 64 56" style={{overflow: 'visible', flex: 'none'}}><Mark x={0} y={0} h={25} you={['#FF9A5C', '#FF5C00']} them={['#8FD6FF', '#1FAEFF']} open={6 * p + 5 * go(f, sent, 0.4) * (1 - go(f, sent + 14, 0.4))} /></svg>
        <div style={{...code(ASK.em, '#FBF5FF'), position: 'relative', opacity: seen}}>
          <span style={{visibility: 'hidden'}}>{text}</span>
          <span style={{position: 'absolute', left: 0, top: 0}}>{text.slice(0, n)}{caret && <span style={{display: 'inline-block', width: 5, height: ASK.em * 0.98, background: '#E3D2FF', verticalAlign: '-0.16em', marginLeft: 3}} />}</span>
        </div>
        {left && <Tally f={f} left={left} at={settled} now={now} seen={seen} />}
      </div>
      {children}
    </div>
  );
};
/** The strip somewhere else, at work: its middle, how large, how far it leans. */
export const Ride: React.FC<{x: number; y: number; k?: number; turn?: number; children: React.ReactNode}> = ({x, y, k = 1, turn = 0, children}) => <AbsoluteFill style={{transform: `translate(${(x - ASK.x).toFixed(2)}px, ${(y - ASK.y).toFixed(2)}px) rotate(${turn.toFixed(3)}deg) scale(${k.toFixed(4)})`, transformOrigin: `${ASK.x}px ${ASK.y}px`}}>{children}</AbsoluteFill>;
/** How many are left, on a darker piece of its own, so that nobody reads it as the end of the sentence. The number turns over like a page. */
export const Tally: React.FC<{f: number; left: readonly [number, number]; at: number; now?: number; seen: number}> = ({f, left, at, now, seen}) => {
  const k = go(f, at, 0.42);
  return (
    <div style={{...code(ASK.em, '#D9C6FF'), opacity: seen, display: 'flex', height: ASK.h, margin: '0 -66px 0 0', padding: '0 66px 0 58px', alignItems: 'center', clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 100%, ${NOTCH}px 50%)`, background: `linear-gradient(${TONE.plum[0]} 50%, ${TONE.plum[1]} 50%)`}}>
      <div style={{position: 'relative', height: 58, overflow: 'hidden', width: `${String(left[0]).length}ch`}}>{(now === undefined ? left : [now]).map((v, i) => <span key={i} style={{position: 'absolute', right: 0, top: 6, transform: `translateY(${now === undefined ? 58 * (i - k) : 0}px)`}}>{v}</span>)}</div><span> conflict<span style={{opacity: now === 1 || (left[0] === 1 && k < 0.5) ? 0 : 1}}>s</span></span>
    </div>
  );
};

/** A word set as outlines round a middle. */
export const centred = (text: string, em: number, x: number, base: number, track = -0.03 * em) => word(GLYPHS, text, em, x - wordWidth(GLYPHS, text, em, track) / 2, base, track);

// ---------- the bird: "<<<<<<<", "=======" and ">>>>>>>", in the order Git writes them ----------
export type Pose = {up: number; drag?: number; spread?: number};
export const Bird: React.FC<Pose & {x: number; y: number; k?: number; turn?: number; white?: number; lines?: number; lift?: Lift; head?: number; strip?: (side: 0 | 1, i: number, s: Strip) => Strip}> = ({x, y, k = 1, turn = 0, up, drag = 0, spread = 1, white = 1, lines = 6, lift = 'mid', head = 1, strip = (_, __, s) => s}) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${k})`}>
    <defs><clipPath id="hand-0"><rect x={-3000} y={-3000} width={3000.7} height={6000} /></clipPath><clipPath id="hand-1"><rect x={0} y={-3000} width={3000} height={6000} /></clipPath></defs>
    {spread > 0.001 && [0, 6, 1, 5, 2, 4, 3].map((i) => <Plank key={i} i={i} wide={spread} grown={clamp01(spread * 3)} lift={lift} />)}
    {([0, 1] as const).map((side) => (
      <g key={side} clipPath={`url(#hand-${side})`}>
        {Array.from({length: SEVEN}, (_, n) => { const i = SEVEN - 1 - n; return <Fold key={i} s={strip(side, i, feather(i, up, drag))} flip={side === 1} tone={tone(side ? TONE.them : TONE.you, side ? TONE.whiteThem : TONE.whiteYou, white)} lines={lines} fine={0.22} lift={lift} />; })}
      </g>
    ))}
    {head > 0.001 && (
      <g filter={over(lift)} transform={`translate(0 40) scale(${head}) translate(0 -40)`}>
        <path d="M0 -190L-46 -96L0 40Z" fill="#fff" /><path d="M0 -190L46 -96L0 40Z" fill={TONE.whiteThem[1]} />
        <path d="M0 -234L-17 -157L0 -140Z" fill={TONE.gold[0]} /><path d="M0 -234L17 -157L0 -140Z" fill={TONE.gold[1]} />
      </g>
    )}
  </g>
);
/** One "=" of the tail: two strips side by side. */
const Plank: React.FC<{i: number; wide: number; grown?: number; lift?: Lift}> = ({i, wide, grown = 1, lift}) => {
  const {turn, long} = plank(i, wide);
  return (
    <g transform={`translate(0 150) rotate(${turn})`} filter={over(lift)}>
      {[-1, 1].map((q) => <path key={q} d={`M${q * 1.500} 0L${q * 28} 30L${q * 36} ${(long - 26) * grown}L${q * 1.500} ${long * grown}Z`} fill={(q < 0) === i < 3.500 ? '#FFFFFF' : i <= 3 ? TONE.whiteYou[1] : TONE.whiteThem[1]} />)}
    </g>
  );
};
export {put};
export const {photo, Photo, Mix} = assets('paloma');
