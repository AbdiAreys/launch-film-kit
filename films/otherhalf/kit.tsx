import React from 'react';
import {assets} from '../../src/engine/assets';
import {cast} from '../../src/engine/depth';
import {filmFonts} from '../../src/engine/fonts';
import {lerp} from '../../src/engine/motion';
import {outline} from '../../src/engine/shapes';
import type {Point} from '../../src/engine/stretch';
import fonts from './fonts.json';

// What Other Half's film is drawn with. The shape, the colours and the parts are placeholders: yours come from the product, and from real pictures of the places it goes through (npm run photos).

export const NAME = "Other Half";
export const W = 1920;
export const H = 1080;
export const X = W / 2;
export const Y = H / 2;

/** Every world has its own light and its own colours. Only the shape keeps the one it has: nothing else in the film may be that yellow. */
export const C = {shape: '#FFC928', ink: '#121212', night: '#000000', paper: '#FFFFFF', blue: '#2431E8', deep: '#0A0D4A', pink: '#FF9FC6', red: '#FF4A2B', wine: '#8A1230', green: '#0F4A38', leaf: '#1F8A5F', cream: '#F6ECD9', lilac: '#B7A6FF'};

/** One face for everything that is read (skill set-film-type): npm run fonts -- use otherhalf voice=<font>. */
const F = filmFonts('otherhalf', fonts);
export const FONT = F.voice;
export const type = (size: number, weight = 500, color: string = C.ink): React.CSSProperties => ({
  fontFamily: F.voice, fontWeight: weight, fontSize: size, color, letterSpacing: size > 60 ? '-0.03em' : '-0.01em', lineHeight: 1.1, whiteSpace: 'nowrap',
});

/** THE SHAPE: the product's button, as an outline round (0, 0). Everything that is cut in this film is cut along it. Put the product's own in, and the worlds are cut along that. */
export const mark = (r: number, n = 160): Point[] => Array.from({length: n}, (_, i) => { const a = (2 * Math.PI * i) / n; const k = r * (0.86 + 0.14 * Math.cos(4 * a)); return [k * Math.cos(a), k * Math.sin(a)]; });
export const line = (r: number) => outline(mark(r));
/** Its size in every world and at every join. */
export const R = 100;

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => `rgb(${hex(a).map((v, i) => Math.round(lerp(v, hex(b)[i], t))).join(',')})`;

/** An SVG with (0, 0) on the shape's middle. */
export const Sheet: React.FC<{lift?: number; dark?: number; children: React.ReactNode}> = ({lift = 0, dark, children}) => (
  <svg width={W} height={H} viewBox={`${-X} ${-Y} ${W} ${H}`} style={{position: 'absolute', overflow: 'visible', filter: cast(lift, dark)}}>{children}</svg>
);
/** A disc or a ring cut along the shape's outline, turned by `turn`, and what is printed on it. It throws its shadow on whatever is under it. */
export const Cut: React.FC<{r: number; hole?: number; turn?: number; fill: string; lift?: number; size?: number; children?: React.ReactNode}> = ({r, hole = 0, turn = 0, fill, lift = 22, size = 1, children}) => (
  <Sheet lift={lift}><g transform={`rotate(${turn}) scale(${size})`}><path fillRule="evenodd" d={line(r) + (hole ? line(hole) : '')} fill={fill} />{children}</g></Sheet>
);

const SLICES = 28;
/** One blade of a fan: a long leaf that bends as it goes out, dark where the next one lies over it. */
const blade = (R1: number, wide: number, bend: number, from: number) => {
  const side = (u: number, r: number) => { const t = r / R1; const thin = t < 0.55 ? 1 : Math.sqrt(Math.max(0, 1 - ((t - 0.55) / 0.45) ** 2)); const a = ((bend * t + wide * (u - 0.5) * thin) * Math.PI) / 180; return [r * Math.cos(a), r * Math.sin(a)] as Point; };
  const rs = Array.from({length: 25}, (_, i) => lerp(from, R1, 1 - (1 - i / 24) ** 2));    // closer together towards the tip, where it is round
  return Array.from({length: SLICES}, (_, k) => outline([...rs.map((r) => side(k / SLICES, r)), ...rs.map((r) => side(Math.min(1, (k + 3) / SLICES), r)).reverse()]));    // each lies under the next ones, so there is no seam
};
/** A fan of `n` blades. `out` 0 to 1 sends every blade away along its own line: the fan opens, and what is behind it is there. */
export const Fan: React.FC<{n: number; r: number; from?: number; bend?: number; turn: number; out?: number; dark: string; light: string; lift?: number}> = ({n, r, from = 0, bend = 40, turn, out = 0, dark, light, lift = 26}) => {
  const slices = React.useMemo(() => blade(r, 360 / n + 0.4, bend, from), [n, r, bend, from]);
  return (
    <Sheet lift={lift}>
      {Array.from({length: n}, (_, i) => (
        <g key={i} transform={`rotate(${turn + (360 / n) * i + 50 * out}) translate(${1900 * out} 0)`}>
          {slices.map((d, k) => <path key={k} d={d} fill={mix(dark, light, ((k + 0.5) / SLICES) ** 0.7)} />)}
        </g>
      ))}
    </Sheet>
  );
};

/** A small picture with the shape in its middle, `w` wide. Four kinds, each a small world. Yours are the pictures the film has just been through, or what the product made. */
export const Card: React.FC<{x: number; y: number; w: number; turn?: number; kind: number; ink: readonly [string, string, string]; shade?: number}> = ({x, y, w, turn = 0, kind, ink: [a, b, c], shade = 0}) => (
  <div style={{position: 'absolute', left: X + x - w / 2, top: Y + y - 0.65 * w, width: w, height: 1.3 * w, borderRadius: 0.09 * w, overflow: 'hidden', background: a, transform: `rotate(${turn}deg)`, boxShadow: `${0.03 * w}px ${0.09 * w}px ${0.11 * w}px rgba(0,0,0,.38)`}}>
    <svg width={w} height={1.3 * w} viewBox="-100 -130 200 260" style={{display: 'block'}}>
      {kind === 0 && Array.from({length: 12}, (_, i) => <path key={i} d="M0 0C60 -46 140 -40 190 0C140 8 60 10 0 0Z" fill={i % 2 ? b : c} transform={`rotate(${30 * i})`} />)}
      {kind === 1 && [132, 98, 66].map((r, i) => <path key={i} d={line(r)} fill={[b, c, a][i]} transform={`rotate(${45 * i})`} />)}
      {kind === 2 && <><path d="M-100 -40C-40 -100 20 -10 100 -80V130H-100Z" fill={b} /><path d="M-100 50C-30 0 40 90 100 24V130H-100Z" fill={c} /></>}
      {kind === 3 && [150, 112, 76, 42].map((s, i) => <text key={i} y={78} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={220} fill={i === 3 ? a : 'none'} stroke={[b, c, b, c][i]} strokeWidth={s} strokeLinejoin="round">{NAME[0]}</text>)}
      {kind === 4 && Array.from({length: 7}, (_, i) => <path key={i} d={`M${-150 + 40 * i} -140L${-10 + 40 * i} 140H${10 + 40 * i}L${-130 + 40 * i} -140Z`} fill={i % 2 ? b : c} />)}
      <path d={line(30)} fill={C.shape} />
      {shade > 0 && <rect x={-100} y={-130} width={200} height={260} fill="#1A0F4A" opacity={shade} />}
    </svg>
  </div>
);

export const {photo, Photo, Mix} = assets('otherhalf');
