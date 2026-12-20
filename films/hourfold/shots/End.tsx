import React from 'react';
import {useCurrentFrame} from 'remotion';
import {useWidths} from '../../../src/engine/measure';
import {ease, ramp} from '../../../src/engine/motion';
import {fontOf, Line} from '../../../src/engine/type';
import {between, Drum, DRUM, Ground, H, pushed, rowTop, say, type View, W} from '../kit';
import {C, NAME, SAY_TRACK} from '../theme';
import {T} from '../timing';
import {DST, PUSH} from './Clocks';

// The drum unrolls and folds until it is the mark: six waking days, stepped across the world, and the hour they share cut
// through them.

const E = T.end.events;
const LEN = T.end.to - T.end.from;
const SIZE = 250;
const BASE = 590;
const MARK = {cell: 10.6, row: 25, gap: 8};
const BIG = {cell: 42, row: 92, gap: 22};
const GAP = 64;

export const End: React.FC = () => {
  const f = useCurrentFrame();
  const m = useWidths([{text: NAME, font: fontOf(say(SIZE)), spacing: SAY_TRACK * SIZE}]);
  if (!m) return <Ground />;
  // the six waking days reach from Hanoi's morning to Vancouver's night: 30 hours, the shared one 15 in
  const markW = 30 * MARK.cell;
  const left = (W - markW - GAP - m[0]) / 2;
  const small: View = {hour: 9, cx: left + markW / 2 - MARK.cell / 2, cy: BASE - SIZE * 0.335, ...MARK, reach: markW / 2, curve: 0};
  // it stands in the middle of the frame first, big, then steps aside for the name
  const mid: View = {hour: 9, cx: W / 2 - BIG.cell / 2, cy: H / 2, ...BIG, reach: BIG.cell * 15, curve: 0};
  const folded = between(pushed({...DRUM, hour: 9}, PUSH), mid, ramp(f, E.fold + 5, E.fold + 42, ease.travel));
  const v = between(folded, small, ramp(f, E.word - 18, E.word, ease.inOut));
  // unrolled, a day is wider than the frame; it is whole again once it has folded down
  v.curve = 1 - ramp(f, E.fold, E.fold + 20, ease.inOut);
  v.reach = v.cell * 15;
  // the camera keeps coming in until the last bar, then the name stands
  const push = 1 + 0.09 * ramp(f, E.fold + 36, LEN - 36, ease.out);
  const slit = v.cell * 1.02 * ramp(f, E.fold + 4, E.fold + 22, ease.out);
  return (
    <Ground>
      <div style={{position: 'absolute', width: W, height: H, transform: `scale(${push})`}}>
        <Drum v={v} turn={(r) => 9 + DST[r]} awakeOnly={ramp(f, E.fold + 8, E.fold + 40, ease.inOut)} />
        <div style={{position: 'absolute', left: v.cx - slit / 2, width: slit, top: rowTop(v, 0) - 4, height: v.row * 6 + v.gap * 5 + 8, background: C.paper}} />
        <Line words={[NAME]} at={E.word - 4} style={say(SIZE)} x={left + markW + GAP} y={BASE} align="left" enter={{how: 'mask', frames: 12}} />
        <Line words={['Everyone’s', 'awake.']} at={E.line} style={say(92, {color: C.quiet})} x={W / 2} y={800} enter={{how: 'mask'}} />
      </div>
    </Ground>
  );
};
