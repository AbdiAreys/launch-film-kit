// Mara, who would have been on call. Asleep in a small picture on the page, then as large as the frame, until it is seven.
import React from 'react';
import {go, type Box, flow} from '../../src/engine/flow';
import {lerp} from '../../src/engine/motion';
import {type Place, Puppets, bends, moved, rgb} from '../../src/engine/puppet';
import {Behind, C, CUT, DOZE, H, LEFT, MARA, RIGHT, W, chest, lay, lid, type} from './kit';
import {E} from './timing';

export const TILE: Required<Box> = {x: 88, y: 590, w: 200, h: 200, r: 34};
const SMALL: Place = {k: 0.36, x: -142, y: -20};
export const LARGE: Place = {k: 1.5, x: 334, y: -26};
const OVER = {x: 80, y: 45}; // the picture grows a little past the frame, so that no strip of the page stays at its edges
export const OPEN: Required<Box> = {x: -OVER.x, y: -OVER.y, w: W + 2 * OVER.x, h: H + 2 * OVER.y, r: 0};
export const WORD = {size: 510, x: 60, y: 522};

export const Mara: React.FC<{f: number; box: Required<Box>}> = ({f, box}) => {
  const t = (box.w - TILE.w) / (OPEN.w - TILE.w);
  const at: Place = {k: lerp(SMALL.k, LARGE.k, t), x: lerp(SMALL.x, LARGE.x, t), y: lerp(SMALL.y, LARGE.y, t)};
  const day = go(f, E.seven, 0.34);
  const edge = H * (1 - day);
  const bend = bends(chest(f, 674, 620, 300, 1.2, 0.02));
  const body = lay(CUT.mara, bend, at, 90, 70);
  const open = flow(f, [[-99, 0], [E.wake, 1]], 0.9);
  const light = `linear-gradient(to bottom, transparent ${edge - 120 * day - 200}px, #000 ${edge - 120 * day + 60}px)`;
  return (
    <div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: box.r, overflow: 'hidden', background: C.blue}}>
      <div style={{position: 'absolute', left: OVER.x * t, top: OVER.y * t, width: W, height: H}}>
      {t > 0.5 && <div style={{...type(56), position: 'absolute', left: 78, top: 56 - H * day, opacity: go(f, E.mara + 9, 0.9)}}>3:13 am. Mara is asleep.</div>}
      {day > 0.001 && (
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, translate: `0px ${edge}px`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: -120 * day, bottom: -1, background: C.day}} />
          <div style={{...type(56, 500, C.ink), position: 'absolute', left: 78, top: 56}}>7:00 am.{f >= E.wake + 1 ? ' Mara is up.' : ''}</div>
          <Behind text="Mara" size={WORD.size} x={WORD.x} y={WORD.y} color={C.ink} drop={() => 0} />
        </div>
      )}
      <Puppets layers={[{mesh: moved(body, 34 * at.k, 18 * at.k), tex: MARA, flat: rgb(C.ink, 0.3)}, {mesh: body, tex: MARA}]} />
      {day > 0.001 && (
        <Puppets style={{maskImage: light, WebkitMaskImage: light}} layers={[
          {mesh: moved(body, 34 * at.k, 18 * at.k), tex: MARA, flat: rgb('#C98F0C', 0.55)},
          {mesh: body, tex: DOZE},
          open > 0.03 && {mesh: lid(588, 207, [28, 32], open, bend, at), tex: LEFT},
          open > 0.03 && {mesh: lid(756, 207, [28, 32], open, bend, at), tex: RIGHT},
        ]} />
      )}
      </div>
    </div>
  );
};
