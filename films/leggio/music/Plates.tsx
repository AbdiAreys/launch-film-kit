import React from 'react';
import {SHEET, SPACE, FIRST_X, STAVE, TAIL_BARS, ROW} from '../plan';
import {C} from '../theme';
import {BAR, engraveBar, type Ink, join, moved, notesOf, signs, stave} from './engrave';
import {CUT, PARTS} from './parts';

// Every stave in the film is drawn once, here, and used by name. A part of 20 bars is about 25 KB of outlines, and the open shutter draws
// the place 32 times a frame: what repeats must cost nothing.

const FIRST = (FIRST_X - STAVE.x) / SPACE;
const Plate: React.FC<{id: string; ink: Ink}> = React.memo(({id, ink}) => (
  <g id={`leggio-${id}`} fill={C.ink}>
    <path d={ink.fill} />
    <path d={ink.line} />
  </g>
));

/** Lines of four bars, from a bar on, as the sheet goes on after its first line. */
const LINES = {left: 36, clef: 104, bars: 4};
const lines = (part: number, from: number, count: number): Ink => {
  const p = PARTS[part];
  const notes = notesOf(p);
  const clef = signs(p);
  const start = LINES.clef / SPACE;
  const system = (n: number): Ink => {
    const own = Array.from({length: LINES.bars}, (_, i) => CUT.from + CUT.bars + ((from + n * LINES.bars + i) % TAIL_BARS));
    const all = join([clef, ...own.map((b, i) => moved(join(engraveBar(p, notes[b])), start + i * BAR))]);
    return {fill: all.fill, line: all.line + stave(0, start + LINES.bars * BAR, own.map((_, i) => start + (i + 1) * BAR))};
  };
  return join(Array.from({length: count}, (_, n) => shift(system(n), n * (ROW / SPACE))));
};
/** The same ink lower down. */
const shift = (ink: Ink, y: number): Ink => {
  const down = (d: string) => d.replace(/([A-Z])([^A-Zhvl]*)/g, (_, c: string, rest: string) => {
    if (c === 'Z' || c === 'H') return c + rest;
    const v = rest.match(/-?[\d.]+/g)?.map(Number) ?? [];
    return c + v.map((q, i) => String(Math.round((q + (c === 'V' || i % 2 ? y : 0)) * 100) / 100)).join(' ');
  });
  return {fill: down(ink.fill), line: down(ink.line)};
};

const plates = PARTS.map((p, i) => {
  const notes = notesOf(p).map((b) => join(engraveBar(p, b)));
  const ruled = (inks: Ink[]): Ink => {
    const all = join(inks.map((k, n) => moved(k, n * BAR)));
    return {fill: all.fill, line: all.line + stave(0, inks.length * BAR, inks.map((_, n) => (n + 1) * BAR))};
  };
  const first = join([signs(p), moved(notes[0], FIRST)]);
  return {
    head: {fill: first.fill, line: first.line + stave(0, FIRST + BAR, [FIRST + BAR])},
    cut: notes.slice(CUT.from, CUT.from + CUT.bars).map((k) => ruled([k])),
    tail: ruled(notes.slice(CUT.from + CUT.bars)),
    rest: lines(i, 2, 5),
    page: lines(i, 4, 6),
  };
});

export const Plates: React.FC = React.memo(() => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      {plates.map((p, i) => (
        <React.Fragment key={i}>
          <Plate id={`head-${i}`} ink={p.head} />
          {p.cut.map((k, n) => <Plate key={n} id={`cut-${i}-${n}`} ink={k} />)}
          <Plate id={`tail-${i}`} ink={p.tail} />
          <Plate id={`rest-${i}`} ink={p.rest} />
          <Plate id={`page-${i}`} ink={p.page} />
        </React.Fragment>
      ))}
    </defs>
  </svg>
));

/** One plate, put down at (x, y), `size` pixels to a space. */
export const Inked: React.FC<{of: string; x: number; y: number; size?: number}> = ({of, x, y, size = SPACE}) => <use href={`#leggio-${of}`} transform={`translate(${x} ${y}) scale(${size})`} />;

/** What is printed on a leaf under its first line, and on a leaf of its own. The drawing is in the pixels of the list. */
export const Rest: React.FC<{part: number}> = ({part}) => <Inked of={`rest-${part}`} x={LINES.left} y={ROW + STAVE.y} />;
export const Page: React.FC<{part: number}> = ({part}) => (
  <svg width={SHEET.w} height={SHEET.h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <Inked of={`page-${part}`} x={LINES.left + 14} y={STAVE.y + 32} />
  </svg>
);
