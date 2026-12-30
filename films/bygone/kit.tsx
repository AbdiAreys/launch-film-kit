import React from 'react';
import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import {useWidths} from '../../src/engine/measure';
import fonts from './fonts.json';
import {LAST_FIVE, LAST_TIME, LINE, PAIRS} from './lines';

export const [W, H] = [1920, 1080];
/** Black, and one colour: the orange of the telephone in the shop. It means "there is a reason here", and nothing else is orange. */
export const C = {ground: '#000000', panel: '#0E0E0F', raised: '#19191B', hair: '#2A2A2D', ink: '#F4F3F0', soft: '#96948F', dim: '#5C5A56', reason: '#FF6A2B', black: '#0A0A0A'};
const F = filmFonts('bygone', fonts);
export const SANS = F.voice;
export const MONO = F.code;
export const {Photo, Mix} = assets('bygone');

export const abs = (left: number, top: number, width?: number, height?: number): React.CSSProperties => ({position: 'absolute', left, top, width, height});
/** What a person says. */
export const say = (size: number, color: string = C.ink, weight = 500): React.CSSProperties => ({fontFamily: SANS, fontSize: size, color, fontWeight: weight, letterSpacing: size > 60 ? '-0.03em' : size > 34 ? '-0.018em' : '-0.006em', lineHeight: 1.2, whiteSpace: 'nowrap'});
/** What the machine says. */
export const code = (size: number, color: string = C.ink, weight = 400): React.CSSProperties => ({fontFamily: MONO, fontSize: size, color, fontWeight: weight, letterSpacing: size > 60 ? '-0.035em' : 0, lineHeight: 1.2, whiteSpace: 'pre', fontVariantLigatures: 'none'});

// ------------------------------------------------------------------------ whole or not at all
// Stop the film anywhere and it is a whole picture: no edge goes through a letter. A word is there or it is not; it never comes out from behind nothing.
const seen = (v: boolean): React.CSSProperties => ({visibility: v ? 'visible' : 'hidden'});
/** A sentence that is there word by word, on its place, and that goes word by word from its start. */
export const Say: React.FC<{f: number; at: number; gap?: number; out?: number; quit?: number; children: string}> = ({f, at, gap = 2, out = 1e6, quit = 1, children}) => (
  <>{children.split(' ').map((w, i) => <span key={i} style={seen(f >= at + i * gap && f < out + i * quit)}>{i ? ' ' : ''}{w}</span>)}</>
);
/** A name, letter by letter. */
export const Spell: React.FC<{f: number; at: number; children: string}> = ({f, at, children}) => <>{children.split('').map((w, i) => <span key={i} style={seen(f >= at + i)}>{w}</span>)}</>;

/** How wide one letter of line 214 is, for a size of 1. */
export const ADV = 0.565;
/** How many letters of it stand whole in front of `edge`, when they begin at `pad`. */
export const lettersIn = (edge: number, size: number, pad: number) => Math.max(0, Math.min(LINE.length, Math.floor((edge - pad) / (ADV * size) + 1e-3)));
/** The same, but only whole words of it. */
export const wordsIn = (edge: number, size: number, pad: number) => (lettersIn(edge, size, pad) >= LINE.length ? LINE.length : lettersIn(edge, size, pad) >= 5 ? 5 : 0);
export const Letters: React.FC<{size: number; n?: number; color?: string; caret?: boolean}> = ({size, n = LINE.length, color = C.black, caret}) => (
  <div style={{position: 'relative', ...code(118, color), transform: `scale(${size / 118})`, transformOrigin: '0 50%'}}>{LINE.slice(0, n) || ' '}{caret && <div style={{...abs(n * ADV * 118 + 5, 12, 8, 118), background: color}} />}</div>
);

const SET: [string, number][] = [
  ...['and', 'it', 'can', 'take', 'two', 'seconds', '.', 'Bjørvik', 'Bank', 'needs', 'to', 'answer.', ' ', ...LAST_TIME.split(' ')].map((t): [string, number] => [t, 600]),
  ...PAIRS.map(([, t]): [string, number] => [t, 600]), ...LAST_FIVE.flat().map((t): [string, number] => [t, 600]), ['Why is it here?', 500],
];
/** How wide words are at a size of 1. Null until the fonts are there. */
export type Wide = (t: string, tracking?: number) => number;
export const useWide = (): Wide | null => {
  const m = useWidths(SET.map(([text, w]) => ({text, font: `${w} 100px ${SANS}`})));
  return m && ((t, tracking = 0) => m[SET.findIndex(([q]) => q === t)] / 100 + t.length * tracking);
};

/** The one shape of this film: square where a line of code begins, round where it ends. */
export const bar = (h: number, background: string): React.CSSProperties => ({height: h, background, borderRadius: `${h * 0.12}px ${h / 2}px ${h / 2}px ${h * 0.12}px`, boxSizing: 'border-box'});

/** The mark: a line, and under it the reason. Two bars of that shape are a B. `h` is the height of both together. */
export const MARK = {w: 0.86, top: 0.74, gap: 0.07};
export const Mark: React.FC<{h: number; line?: string; reason?: string; style?: React.CSSProperties}> = ({h, line = C.ink, reason = C.reason, style}) => {
  const g = h * MARK.gap;
  const b = (h - g) / 2;
  return (
    <div style={{position: 'absolute', width: h * MARK.w, height: h, ...style}}>
      <div style={{...abs(0, 0, h * MARK.top), ...bar(b, line)}} />
      <div style={{...abs(0, b + g, h * MARK.w), ...bar(b, reason)}} />
    </div>
  );
};

export const Cursor: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <svg width={64 * s} height={84 * s} viewBox="0 0 64 84" style={{...abs(x - 6 * s, y - 5 * s), overflow: 'visible', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.55))'}}>
    <path d="M6 5v58l14-13 9.500 21.500 11-4.800L31 45.500h19.500z" fill="#0B0B0B" stroke="#fff" strokeWidth={4.500} strokeLinejoin="round" />
  </svg>
);

/** The key that starts the whole thing. `down` 0..1. */
export const DeleteKey: React.FC<{down?: number; style?: React.CSSProperties}> = ({down = 0, style}) => (
  <div style={{position: 'absolute', width: 306, height: 148, ...style}}>
    <div style={{...abs(0, 8, 306, 140), borderRadius: 30, background: '#060607', boxShadow: `inset 0 0 0 2px ${C.hair}`}} />
    <div style={{...abs(0, 8 * down, 306, 134), borderRadius: 30, background: '#1E1E20', boxShadow: `inset 0 0 0 2px #38383C`, transform: `scale(${1 - 0.03 * down})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20}}>
      <span style={say(50, C.ink, 500)}>delete</span>
      <svg width={52} height={40} viewBox="0 0 52 40" fill="none" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round"><path d="M17 4h28a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H17L3 20z" /><path d="M26 14l12 12M38 14L26 26" /></svg>
    </div>
  </div>
);

export const Face: React.FC<{who: string; s: number; on?: boolean; style?: React.CSSProperties}> = ({who, s, on, style}) => (
  <div style={{...style, width: s, height: s, borderRadius: s / 2, background: on ? C.reason : '#2B2B2E', ...say(s * 0.38, on ? C.black : C.ink, 600), letterSpacing: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{who.split(' ').map((p) => p[0]).join('')}</div>
);

// ------------------------------------------------------------------------ the shop whose code it is: Attic sells old things that are still good
export type Thing = {photo: string; name: string; price: string; who: string; fx?: number; fy?: number; zoom?: number};
export const THINGS: Thing[] = [
  {photo: 'g01', name: 'Telephone, 1974', price: 'kr 1 450', who: 'Ingunn'},
  {photo: 'g02', name: 'Desk phone, 1963', price: 'kr 1 890', who: 'Sindre', fy: 0.72},
  {photo: 'g03', name: 'Pink phone, 1971', price: 'kr 1 200', who: 'Aisha', fy: 0.4},
  {photo: 'g04', name: 'Wall phone, 1938', price: 'kr 2 600', who: 'Magnus'},
  {photo: 'g05', name: 'Toy car, 1959', price: 'kr 740', who: 'Thea', fy: 0.62, zoom: 1.35},
  {photo: 'g06', name: 'Coffee pot, 1962', price: 'kr 480', who: 'Olav', fy: 0.56, zoom: 1.3},
  {photo: 'g07', name: 'Record player, 1972', price: 'kr 3 100', who: 'Nora', fx: 0.66},
  {photo: 'g08', name: 'Rocking chair, 1951', price: 'kr 4 250', who: 'Henrik'},
  {photo: 'g09', name: 'Bank lamp, 1936', price: 'kr 2 150', who: 'Sofie', fy: 0.6},
  {photo: 'g10', name: 'Desk lamp, 1966', price: 'kr 1 680', who: 'Amir', fy: 0.55},
  {photo: 'g11', name: 'Radio, 1957', price: 'kr 2 900', who: 'Kari'},
  {photo: 'g12', name: 'Armchair, 1962', price: 'kr 8 400', who: 'Eirik', zoom: 1.25},
  {photo: 'g13', name: 'Green chair, 1960', price: 'kr 7 900', who: 'Lena', fy: 0.55},
  {photo: 'g14', name: 'Velvet chair, 1955', price: 'kr 5 300', who: 'Bjarne', fx: 0.72},
  {photo: 'g15', name: 'Typewriter, 1969', price: 'kr 2 350', who: 'Selma', fy: 0.66},
  {photo: 'g16', name: 'Alarm clock, 1954', price: 'kr 620', who: 'Mats', fy: 0.72, zoom: 1.2},
  {photo: 'g17', name: 'Television, 1967', price: 'kr 3 700', who: 'Ronja', fy: 0.68, zoom: 1.35},
  {photo: 'g18', name: 'Small TV, 1958', price: 'kr 2 980', who: 'Jakob'},
];
