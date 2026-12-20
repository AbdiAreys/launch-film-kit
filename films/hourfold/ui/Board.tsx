import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, knock, lerp, ramp} from '../../../src/engine/motion';
import {arrival, Line, Unit} from '../../../src/engine/type';
import {DRUM, rowTop, say} from '../kit';
import {awake, clock, PEOPLE} from './people';

// What stands around the drum in the product: who, what time it is for them in the window, and how many are awake.

export const PANE_W = DRUM.cell + 12;
export const PANE_TOP = rowTop(DRUM, 0) - 16;
export const PANE_BOTTOM = rowTop(DRUM, 5) + DRUM.row + 16;

export const Board: React.FC<{
  /** the hour under the window, which stands still in the middle while the days turn */
  hour: number;
  offs: readonly number[];
  /** the frame the names come in, the window opens, and everything leaves */
  names: number;
  window: number;
  leave?: number;
  /** the frame the window found its hour */
  lock?: number;
  /** the frame the count steps aside */
  quiet?: number;
  color: string;
}> = ({hour, offs, names, window, leave, lock = 1e6, quiet, color}) => {
  const f = useCurrentFrame();
  const n = offs.filter((o) => awake(hour + o)).length;
  const grow = ramp(f, window, window + 10, ease.out);
  const shut = leave === undefined ? 0 : ramp(f, leave, leave + 8, ease.leave);
  const hit = knock(f, lock, 3, 7);
  const out = leave === undefined ? undefined : {at: leave, how: 'mask' as const, frames: 8};
  return (
    <>
      {PEOPLE.map((p, r) => {
        const base = rowTop(DRUM, r) + DRUM.row / 2 + 19;
        const on = f < window || awake(hour + offs[r]);
        const a = arrival(f, names + r * 2, {how: 'mask'}, out);
        return (
          <div key={p.city} style={{opacity: on ? 1 : 0.42}}>
            <Line words={[p.city]} at={names + r * 2} style={say(44, {color, tracking: -0.01})} x={104} y={base} align="left" enter={{how: 'mask'}} leave={out} />
            {a.shown && f >= window ? (
              <Unit x={1590} y={base} style={say(64, {color})} a={a} mask width={260}>
                {clock(hour + offs[r])}
              </Unit>
            ) : null}
          </div>
        );
      })}
      {grow > 0 && shut < 1 ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: DRUM.cx - PANE_W / 2,
              width: PANE_W,
              top: lerp(DRUM.cy, PANE_TOP, grow) - hit * 12,
              height: lerp(0, PANE_BOTTOM - PANE_TOP, grow) + hit * 24,
              boxSizing: 'border-box',
              border: `6px solid ${color}`,
              borderRadius: 6,
              clipPath: shut ? `inset(0 0 ${shut * 100}% 0)` : undefined,
            }}
          />
          {quiet === undefined || f < quiet + 6 ? (
            <Unit x={DRUM.cx - 78} y={PANE_TOP - 26} style={say(44, {color, tracking: -0.01})} a={arrival(f, window, {how: 'mask'}, quiet === undefined ? out : {at: quiet, how: 'mask', frames: 6})} mask width={180}>
              {`${n} of ${PEOPLE.length}`}
            </Unit>
          ) : null}
        </>
      ) : null}
    </>
  );
};
