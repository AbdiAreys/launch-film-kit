import React from 'react';
import {ease, lerp, ramp} from '../../src/engine/motion';
import {C, say, SLIP} from './product';
import {E, LONG} from './timing';

// The product's screen for one payment, at its own size: 1400 x 660. Bank over books, figure under figure, and a thread from each figure to its
// twin. Where two are swapped the threads cross. That is the whole explanation, and only a product that compares two columns can draw it.

export const SIZE = {w: 1400, h: 660};
export const BUTTON = {x: 1040, y: 540, w: 290, h: 84, after: 172};
const CELL = 104;
const FIG = 150;
const LEFT = 619; // so that the last figure ends on the right margin
const ROW = [236, 478] as const; // baselines
const NARROW = 0.42;

/** Where each figure stands: a comma and a point take less room than a figure. */
const places = [...SLIP.bank[1]].reduce<{at: number; w: number}[]>((all, ch) => {
  const last = all[all.length - 1];
  const w = /\d/.test(ch) ? CELL : CELL * NARROW;
  return [...all, {at: last ? last.at + last.w : LEFT, w}];
}, []);
const mid = (i: number) => places[i].at + places[i].w / 2;
const digits = [...SLIP.bank[1]].map((ch, i) => ({ch, i})).filter(({ch}) => /\d/.test(ch));
const [a, z] = digits.filter(({ch, i}) => SLIP.books[1][i] !== ch).map(({i}) => i);

const Text: React.FC<{x: number; y: number; size: number; right?: boolean; color?: string; weight?: number; children: React.ReactNode}> = ({x, y, size, right, color = C.under, weight = 500, children}) => (
  <text x={x} y={y} textAnchor={right ? 'end' : 'start'} style={{fontFamily: say(size).family, fontSize: size, fontWeight: weight, letterSpacing: '-0.015em', fill: color}}>
    {children}
  </text>
);

/** One line of print that makes way for the next: both roll up, and the line itself is the window they are seen through. */
const Roll: React.FC<{id: string; p: number; box: {x: number; y: number; w: number; h: number}; was: React.ReactNode; is: React.ReactNode}> = ({id, p, box, was, is}) => (
  <g clipPath={`url(#${id})`}>
    <clipPath id={id}>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} />
    </clipPath>
    {p < 1 && <g transform={`translate(0 ${-box.h * p})`}>{was}</g>}
    {p > 0 && <g transform={`translate(0 ${box.h * (1 - p)})`}>{is}</g>}
  </g>
);

export const Slip: React.FC<{f: number}> = ({f}) => {
  const swap = ramp(f, E.swap, E.swap + LONG.swap, ease.inOut);
  const down = ramp(f, E.press - 3, E.press, ease.out) - ramp(f, E.press + 3, E.press + 10, ease.out);
  const lift = Math.sin(Math.PI * swap) * 46;
  const drawn = (i: number) => ramp(f, E.cross + (i === a || i === z ? 5 : 0), E.cross + LONG.cross + (i === a || i === z ? 5 : 0), ease.inOut);
  /** Where a figure of the books is now. The two that are wrong pass each other, one over and one under. */
  const now = (i: number): [number, number] => (i === a ? [lerp(mid(a), mid(z), swap), -lift] : i === z ? [lerp(mid(z), mid(a), swap), lift] : [mid(i), 0]);
  const twin = (i: number) => (i === a ? z : i === z ? a : i);
  // the button has done its job, so it draws in to its right edge and offers the way back
  const wide = lerp(BUTTON.w, BUTTON.after, swap);
  const label = (text: string) => (
    <text x={BUTTON.w / 2 - wide / 2} textAnchor="middle" y={15} style={{fontFamily: say(44).family, fontSize: 44, fontWeight: 500, letterSpacing: '-0.015em', fill: C.out}}>
      {text}
    </text>
  );
  const [top, foot] = [ROW[0] + 20, ROW[1] - FIG * 0.72 - 18];
  return (
    <svg width={SIZE.w} height={SIZE.h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', fontVariantNumeric: 'tabular-nums'}}>
      <Text x={70} y={84} size={46}>{SLIP.who}</Text>
      <Text x={1330} y={84} size={34} right>{SLIP.when}</Text>
      <Text x={70} y={ROW[0]} size={46}>{SLIP.bank[0]}</Text>
      <Text x={70} y={ROW[1]} size={46}>{SLIP.books[0]}</Text>
      {digits.map(({i}) => {
        // the thread hangs from the figure in the books and runs up to its twin at the bank
        const [x, dy] = now(i);
        const up = twin(i);
        const p = drawn(i);
        const wrong = i === a || i === z;
        return <line key={i} x1={x} y1={foot + dy} x2={lerp(x, mid(up), p)} y2={lerp(foot + dy, top, p)} stroke={C.under} strokeWidth={wrong ? lerp(9, 3, swap) : 3} opacity={p ? 1 : 0} />;
      })}
      {([[SLIP.bank[1], ROW[0], false], [SLIP.books[1], ROW[1], true]] as const).map(([text, y, ours]) =>
        [...text].map((ch, i) => {
          const [x, dy] = ours && /\d/.test(ch) ? now(i) : [mid(i), 0];
          return (
            <text key={`${y}-${i}`} x={x} y={y + dy} textAnchor="middle" style={{fontFamily: say(FIG).family, fontSize: FIG, fontWeight: 500, fill: C.under}}>
              {ch}
            </text>
          );
        }),
      )}
      <Roll
        id="says"
        p={swap}
        box={{x: 60, y: BUTTON.y, w: 900, h: BUTTON.h}}
        was={<Text x={70} y={BUTTON.y + 56} size={46}>{SLIP.wrong}</Text>}
        is={<Text x={70} y={BUTTON.y + 56} size={46}>{SLIP.right}</Text>}
      />
      <g transform={`translate(${BUTTON.x + BUTTON.w / 2} ${BUTTON.y + BUTTON.h / 2}) scale(${1 - 0.05 * down})`}>
        <rect x={BUTTON.w / 2 - wide} y={-BUTTON.h / 2} width={wide} height={BUTTON.h} rx={8} fill={C.under} />
        <Roll
          id="does"
          p={swap}
          box={{x: BUTTON.w / 2 - wide, y: -BUTTON.h / 2, w: wide, h: BUTTON.h}}
          was={label(SLIP.action)}
          is={label(SLIP.after)}
        />
      </g>
    </svg>
  );
};
