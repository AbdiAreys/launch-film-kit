import React from 'react';
import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import {useWidths} from '../../src/engine/measure';
import {type Bend, type Mesh, type Place, type XY, breath, put, sheet} from '../../src/engine/puppet';
import fonts from './fonts.json';

export const NAME = 'Tuck';
export const W = 1920;
export const H = 1080;

/** The hours of the night, on one sheet, and the morning at its end. Yellow is "it works", white is Tuck. */
export const C = {
  blue: '#2446B0', violet: '#3B1D8F', black: '#080A1C', day: '#FFC52F',
  up: '#FFC52F', say: '#F6F1E4', ink: '#1B2C86',
  page: '#05070F', paper: '#F7F4EC', soft: '#8A90AA', line: '#23293F', cell: '#141930',
} as const;

const F = filmFonts('tuck', fonts);
export const FONT = F.voice;
export const type = (size: number, weight = 500, color: string = C.say): React.CSSProperties => ({
  fontFamily: F.voice, fontWeight: weight, fontSize: size, color, letterSpacing: size > 60 ? '-0.03em' : '-0.01em', lineHeight: 1.1, whiteSpace: 'nowrap',
});
export const {Mix} = assets('tuck');

export const pic = (name: string) => `tuck/photos/tuck-${name}`;
export const HERO = pic('hero.webp'); export const LID = pic('lid.webp'); export const IRIS = pic('iris.jpg'); export const PECK = pic('peck.webp');
export const MARA = pic('mara.webp'); export const DOZE = pic('mara-doze.webp'); export const LEFT = pic('lid-left.webp'); export const RIGHT = pic('lid-right.webp');
export const ROW = pic('morning.webp'); export const LID_DAY = pic('lid-day.webp');
export const ONES = [0, 1, 2, 3, 4].map((i) => pic(`one-${i}.webp`)); // the same five, one by one
export const PICTURES = [HERO, LID, IRIS, PECK, MARA, DOZE, LEFT, RIGHT, ROW, LID_DAY, ...ONES];

/** Every bend is written in pixels of the whole photograph, 1344 x 756. A cut-out begins at `from`. */
export type Cut = {from: XY; size: XY};
export const CUT = {hero: {from: [0, 248], size: [1344, 508]}, mara: {from: [240, 98], size: [868, 658]}, row: {from: [0, 247], size: [1344, 400]}, peck: {from: [122, 219], size: [1222, 401]}} as const satisfies Record<string, Cut>;
export const lay = (cut: Cut, bend: Bend, at: Place, nx = 120, ny = 60): Mesh =>
  sheet((u, v) => put(at, bend([cut.from[0] + u * cut.size[0], cut.from[1] + v * cut.size[1]])), nx, ny);
/** An open eye on the shut one, as far open as `open` says. (x, y) is its middle in the photograph, `half` half its picture. */
export const lid = (x: number, y: number, half: XY, open: number, bend: Bend, at: Place): Mesh =>
  sheet((u, v) => put(at, bend([x + (u - 0.5) * 2 * half[0], y + (v - 0.5) * 2 * half[1] * open])), 12, 12);
/** Asleep: one chest, in its own time. */
export const chest = (f: number, x: number, y: number, r: number, late: number, much = 0.022): Bend => breath(x, y, r, much * Math.sin(f / 13 + late));

/** A word that stands behind the ducks. Every letter goes down and comes up a little after the one before it. `y` is the line it stands on, `room` moves single letters to the right. */
export const Behind: React.FC<{text: string; size: number; x: number; y: number; color: string; drop: (i: number) => number; room?: readonly number[]}> = ({text, size, x, y, color, drop, room = []}) => {
  const left = useWidths([...text].map((_, i) => ({text: text.slice(0, i) || ' ', font: `700 100px ${FONT}`})));
  if (!left) return null;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {[...text].map((ch, i) => <text key={i} x={x + ((i ? left[i] : 0) * size) / 100 - i * size * 0.02 + (room[i] ?? 0) * size} y={y + drop(i)} style={{fontFamily: FONT, fontWeight: 700, fontSize: size, fill: color}}>{ch}</text>)}
    </svg>
  );
};
