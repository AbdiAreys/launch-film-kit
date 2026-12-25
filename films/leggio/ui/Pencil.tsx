import React from 'react';
import {rand} from '../../../src/engine/motion';
import {CUT_W, STAVE} from '../plan';
import {C} from '../theme';

// The conductor's line through eight bars. A pencil is not a rule: five thin strands that run side by side, each with its own small way
// off the line, thick where the hand pressed. It is asked for one bar at a time, because it folds with the paper it is on.

const STRANDS = [-2.4, -1.2, 0, 1.3, 2.5].map((off, i) => ({off, wide: i % 4 ? 1.9 : 1.1, seen: i % 4 ? 0.92 : 0.6, a: rand(i + 3) * 6, b: rand(i + 21) * 6}));
const MID = STAVE.y + STAVE.h / 2;
/** Height of the hand at x, from the start of the first bar that goes. Every part gets the same line, each a little differently. */
const hand = (x: number, part: number) => MID + 5 * Math.sin((x / CUT_W) * 4.1 + part * 1.7) - 6 * (x / CUT_W - 0.5) + 1.1 * Math.sin(x / 47 + part);

/** The stretch from x = `from` to `to`, drawn from 0. */
export const Pencil: React.FC<{part: number; from: number; to: number}> = ({part, from, to}) => {
  if (to - from < 0.5) return null;
  const steps = Math.max(2, Math.ceil((to - from) / 9));
  return (
    <>
      {STRANDS.map((s, i) => (
        <polyline
          key={i}
          fill="none"
          stroke={C.red}
          strokeWidth={s.wide}
          opacity={s.seen}
          points={Array.from({length: steps + 1}, (_, k) => {
            const x = from + ((to - from) * k) / steps;
            return `${(x - from).toFixed(2)},${(hand(x, part) + s.off + 0.5 * Math.sin(x / 13 + s.a) + 0.35 * Math.sin(x / 5.3 + s.b)).toFixed(2)}`;
          }).join(' ')}
        />
      ))}
    </>
  );
};
