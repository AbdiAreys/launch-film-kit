import React from 'react';
import {interpolateColors} from 'remotion';
import {clamp01, lerp} from '../../../src/engine/motion';
import {CUT, FIRST_BAR, PARTS, VIOLINS} from '../music/parts';
import {Inked} from '../music/Plates';
import {BAR_W, CUT_W, CUT_X, FIRST_X, joined, LABEL_X, ROW, STAVE, TAIL_BARS} from '../plan';
import {C, HAND, SAY, TRACK} from '../theme';
import {Pencil} from './Pencil';

// One part, and the whole interface: there is no window and no table round it. A row is a strip of the paper it stands for, so it can be
// written on, folded, pushed aside, tied to its neighbours and in the end carried off to a music stand, all as the same drawing.

const Text: React.FC<{x: number; y: number; size: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode}> = ({x, y, size, color = C.ink, anchor = 'start', children}) => (
  <text x={x} y={y} fontFamily={SAY} fontSize={size} fontWeight={530} letterSpacing={TRACK * size} textAnchor={anchor} fill={color}>{children}</text>
);
const BarNumber: React.FC<{x: number; bar: number; size?: number; anchor?: 'middle' | 'end'}> = ({x, bar, size = 17, anchor = 'middle'}) => (size < 1 ? null : <Text x={x} y={STAVE.y - 12} size={size} color={C.quiet} anchor={anchor}>{FIRST_BAR + bar}</Text>);

export type RowState = {
  part: number;
  /** 0 to 1: how far the pencil has got through the bars */
  strike: number;
  /** 1: the bars lie open. 0: they are folded away and 47 meets 56 */
  open: number;
  /** 0: waiting for the change. 1: has it */
  lit: number;
  /** 0 to 1: bar lines grow out of the stave to the neighbours', and the gap between two strips closes */
  tied?: number;
  /** 0 to 1: the word over the bars is being written */
  word?: number;
  /** how much of the strip shows, from its left end: what is past it is not drawn */
  wide?: number;
};

/** Everything on the strip, in its own pixels, for an <svg>. */
export const RowInk: React.FC<RowState> = ({part, strike, open, lit, tied = 0, word = 0, wide = Infinity}) => {
  const paper = interpolateColors(clamp01(lit), [0, 1], [C.waiting, C.paper]);
  const tall = ROW - 2 * (1 - tied);
  const tail = CUT_X + CUT_W * open;
  const ties = joined(part);
  const ours = part === VIOLINS;
  // the two bars that meet say so: their numbers grow as the paper closes, and no other bar has one
  const number = lerp(ours ? 17 : 0, 34, 1 - open);
  // the paper folds like a fan: each bar is a panel that turns away from us, one leaning left, the next leaning right
  const lean = 20 * Math.sqrt(Math.max(0, 1 - open * open));
  const up = ties.above ? STAVE.y * tied : 0;
  const down = ties.below ? (ROW - STAVE.y - STAVE.h) * tied : 0;
  const Tie = (x: number, wide = 1.8) => <rect key={x} x={x - wide / 2} y={STAVE.y - up} width={wide} height={STAVE.h + up + down} fill={C.ink} />;
  return (
    <>
      <rect x={-40} width={CUT_X + 40} height={tall} fill={paper} />
      <rect x={tail} width={TAIL_BARS * BAR_W + 700} height={tall} fill={paper} />
      <Text x={LABEL_X} y={90} size={46}>{PARTS[part].name}</Text>
      <Inked of={`head-${part}`} x={STAVE.x} y={STAVE.y} />
      {Tie(STAVE.x)}
      <BarNumber x={FIRST_X} bar={0} size={number} />
      <Inked of={`tail-${part}`} x={tail} y={STAVE.y} />
      {tied > 0 ? [CUT_X, ...Array.from({length: TAIL_BARS}, (_, i) => tail + (i + 1) * BAR_W)].filter((x) => x < wide).map((x) => Tie(x)) : null}
      {open > 0.002
        ? Array.from({length: CUT.bars}, (_, i) => {
            const away = i % 2 === 0;
            return (
              <g key={i} transform={`matrix(${open} ${((away ? 1 : -1) * lean) / BAR_W} 0 1 ${CUT_X + i * BAR_W * open} ${away ? 0 : lean})`}>
                <rect width={BAR_W + 0.4} height={tall} fill={paper} />
                {away ? null : <rect width={BAR_W + 0.4} height={tall} fill={C.crease} opacity={Math.min(1, (1 - open) * 1.6)} />}
                <Inked of={`cut-${part}-${i}`} x={0} y={STAVE.y} />
                {ours ? <BarNumber x={0} bar={CUT.from + i} /> : null}
                <Pencil part={part} from={i * BAR_W} to={Math.min(i + 1, strike * CUT.bars) * BAR_W} />
                {word > 0 && ours && i >= 5 ? <Sorry left={(5 - i) * BAR_W} k={word} /> : null}
              </g>
            );
          })
        : null}
      <BarNumber x={tail - 6} bar={CUT.from + CUT.bars} size={number} anchor="end" />
    </>
  );
};

/** Written over bar 55 and cut where the paper folds, so it goes with them. */
const Sorry: React.FC<{left: number; k: number}> = ({left, k}) => (
  <svg x={0} y={-20} width={BAR_W} height={80} viewBox={`0 -20 ${BAR_W} 80`} overflow="hidden">
    <g transform={`translate(${left + 301} 44) rotate(-2)`}>
      <svg x={-8} y={-56} width={140 * k} height={90} overflow="hidden">
        <text x={8} y={56} fontFamily={HAND} fontSize={46} fill={C.red}>sorry!</text>
      </svg>
    </g>
  </svg>
);

/** A strip lying in the list. */
export const Row: React.FC<RowState & {y: number; lift: number}> = ({y, lift, ...state}) => (
  <svg width={1920} height={ROW} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', transform: `translateY(${y - 5 * lift}px)`, filter: lift > 0.01 ? `drop-shadow(0 ${14 * lift}px ${11 * lift}px rgba(20, 27, 45, ${0.26 * lift}))` : undefined}}>
    <RowInk {...state} />
  </svg>
);
