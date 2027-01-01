// The end of the row, asleep. The night goes by behind it as one tall sheet, with an hour on each part, and on each hour something goes down and comes up again.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {flow, go} from '../../src/engine/flow';
import {bends, look, moved, type Place, Puppets, put, rgb} from '../../src/engine/puppet';
import {Behind, C, CUT, H, HERO, LID, W, chest, lay, lid, type} from './kit';
import {E} from './timing';

const K = W / 1344;
const AT: Place = {k: K, x: 0, y: 26};
export const EYE = put(AT, [1100, 382]); // where the open eye is in the frame, and how large
export const EYE_R = 11.5 * K;

const HOURS = [
  {word: 'Login', down: '1:47 am. Login is down.', up: '1:48 am. Login is up.', at: E.down1, back: E.up1, ground: C.blue},
  {word: 'Search', down: '2:26 am. Search is down.', up: '2:27 am. Search is up.', at: E.down2, back: E.up2, ground: C.violet},
  {word: 'Checkout', down: '3:12 am. Checkout is down.', up: '3:13 am. Checkout is up.', at: E.down3, back: 1e5, ground: C.black},
] as const;
const SIZE = 404; const LINE = 456; const LOW = 930;

/** How open the last one's eye is. */
export const awake = (f: number) => flow(f, [[-99, 0], [E.eye1, 1], [E.shut1, 0], [E.eye2, 1], [E.shut2, 0], [E.eye3, 1]], 0.9);

export const Night: React.FC<{f: number}> = ({f}) => {
  const turns = [0, go(f, E.search, 0.36), go(f, E.checkout, 0.36)]; const sheet = turns[1] + turns[2];
  const open = awake(f);
  // it looks at the word, and then ahead
  const dx = flow(f, [[0, -3], [E.up1 + 6, 1.5], [E.eye2 - 8, -3], [E.up2 + 5, 1.5], [E.eye3 - 8, -3], [E.near - 6, 0]], 0.7);
  const sleep = bends(chest(f, 250, 640, 210, 0), chest(f, 640, 640, 210, 2.1), chest(f, 1120, 640, 230, 4), chest(f, 548, 312, 60, 1, 0.03));
  const body = lay(CUT.hero, sleep, AT, 150, 60);
  return (
    <AbsoluteFill style={{background: C.black}}>
      {HOURS.map((h, i) => {
        const y = (i - sheet) * H;
        if (y <= -H || y >= H) return null;
        const drop = (n: number) => LOW * flow(f, [[-99, i ? 0 : 0.12], [h.at, 1], [h.back, 0]], 0.46, 0.7 * n);
        return (
          <div key={h.word} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, translate: `0px ${y}px`}}>
            {/* the ground arrives a little before the words do, so that no strip of the last hour stays at the top */}
            <div style={{position: 'absolute', left: 0, right: 0, top: -120 * turns[i], bottom: -1, background: h.ground}} />
            <div style={{...type(56, 500), position: 'absolute', left: 78, top: 56}}>{f < h.back + 3 ? h.down : h.up}</div>
            <Behind text={h.word} size={SIZE} x={62} y={LINE} color={C.up} drop={drop} />
          </div>
        );
      })}
      <Puppets layers={[
        {mesh: moved(body, 30, 16), tex: HERO, flat: rgb('#02031A', 0.3)},
        {mesh: body, tex: HERO},
        open > 0.03 && {mesh: lid(1100, 382, [32, 28], open, bends(sleep, look(1100, 382, 13, dx, -Math.abs(dx) * 0.5)), AT), tex: LID},
      ]} />
    </AbsoluteFill>
  );
};
