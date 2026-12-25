import React from 'react';
import {Page, Rest} from '../music/Plates';
import {PARTS} from '../music/parts';
import {camera, flight, LEAF, OURS, PODIUM, SEATS, type Seat, SHEET, turning} from '../plan';
import {C} from '../theme';
import {RowInk} from '../ui/Row';
import {End} from './End';

// A row of the score on its way to a stand, and the open sheet it is once it lies there. It is one drawing at every size: the strip shows
// the first line of the sheet, and as it gets smaller the lines under that one come into it.

const Card: React.FC<{seat: Seat; i: number; f: number; tied: number}> = ({seat, i, f, tied}) => {
  const at = flight(f, seat, i);
  const up = Math.sin(Math.PI * at.t);
  return (
    <div style={{position: 'absolute', left: at.x - at.w / 2, top: at.y - at.h / 2, width: at.w, height: at.h, overflow: 'hidden', background: C.paper, transform: `rotate(${at.turn}deg)`, boxShadow: up > 0.01 ? `${5 * up}px ${13 * up}px ${14 * up}px rgba(70, 38, 6, ${0.3 * up})` : undefined}}>
      <svg width={1920} height={SHEET.h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', transformOrigin: '0 0', transform: `scale(${at.scale})`}}>
        <RowInk part={seat.part} strike={0} open={0} lit={1} tied={tied * (1 - at.t)} wide={at.w / at.scale} />
        {at.t > 0 ? <Rest part={seat.part} /> : null}
      </svg>
    </div>
  );
};

/** One leaf, with its fold on the left (a right-hand page) or on the right. `k` is how much of its width we see. */
const Leaf: React.FC<{side: 'left' | 'right'; k?: number; shade?: number; children: React.ReactNode}> = ({side, k = 1, shade = 0, children}) => (
  <div style={{position: 'absolute', left: side === 'left' ? -LEAF.w : 0, top: -LEAF.h / 2, width: LEAF.w, height: LEAF.h, overflow: 'hidden', background: C.paper, transformOrigin: side === 'left' ? '100% 50%' : '0 50%', transform: k < 1 ? `scaleX(${k})` : undefined}}>
    {children}
    {shade > 0.003 ? <div style={{position: 'absolute', inset: 0, background: C.shade, opacity: shade}} /> : null}
  </div>
);
const Small: React.FC<{by: number; shift?: number; children: React.ReactNode}> = ({by, shift = 0, children}) => <div style={{position: 'absolute', left: shift, top: 0, width: 1, height: 1, transformOrigin: '0 0', transform: `scale(${by})`}}>{children}</div>;

/** What each sheet turns to. On the desk we have followed it is the last page of the film. */
const Next: React.FC<{seat: Seat; side: 'left' | 'right'; f: number}> = ({seat, side, f}) =>
  seat === OURS
    ? <Small by={(2 * LEAF.w) / 1920} shift={side === 'left' ? 0 : -LEAF.w}><End f={f} /></Small>
    : <Small by={LEAF.w / SHEET.w}><Page part={seat.part} /></Small>;

const Spread: React.FC<{seat: Seat; i: number; f: number}> = ({seat, i, f}) => {
  const {open} = flight(f, seat, i);
  if (open <= 0) return null;
  const k = turning(f, seat);
  const c = Math.cos(Math.PI * k);
  const shade = 0.22 * Math.sin(Math.PI * k);
  return (
    <div style={{position: 'absolute', left: seat.x, top: seat.y, transform: `rotate(${seat.turn}deg)`}}>
      <Leaf side="right" k={open} shade={0.18 * (1 - open)}>
        {k > 0 ? <Next seat={seat} side="right" f={f} /> : <Small by={LEAF.w / SHEET.w}><Page part={seat.part} /></Small>}
      </Leaf>
      {k > 0 && c > 0.004 ? <Leaf side="right" k={c} shade={shade}><Small by={LEAF.w / SHEET.w}><Page part={seat.part} /></Small></Leaf> : null}
      {c < -0.004 ? <Leaf side="left" k={-c} shade={shade}><Next seat={seat} side="left" f={f} /></Leaf> : null}
    </div>
  );
};

/** All 29, the last to land on top. `tied` is how far the bar lines still reach from row to row. The dive leaves the desks behind it. */
export const Sheets: React.FC<{f: number; tied: number}> = ({f, tied}) => {
  const c = camera(f);
  const near = (s: Seat) => c.z < 1.01 || Math.hypot(s.x - c.x, s.y - c.y) < 1102 / c.z + 80;
  return (
    <>
      {[...SEATS.keys()].reverse().map((i) => (near(SEATS[i]) ? <Card key={i} seat={SEATS[i]} i={i} f={f} tied={tied} /> : null))}
      {SEATS.map((s, i) => (near(s) ? <Spread key={i} seat={s} i={i} f={f} /> : null))}
    </>
  );
};

/** The conductor's score, open on the podium: the whole orchestra on two pages. It faces away from us. */
export const Score: React.FC = () => (
  <div style={{position: 'absolute', left: PODIUM.x, top: PODIUM.y + 44, transform: 'rotate(180deg)'}}>
    {(['left', 'right'] as const).map((side) => (
      <Leaf key={side} side={side}><Small by={LEAF.w / SHEET.w}><Page part={side === 'left' ? 0 : PARTS.length - 1} /></Small></Leaf>
    ))}
  </div>
);
