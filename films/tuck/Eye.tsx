// The eye, as high as the frame. What it sees is in its pupil, and the pupil is the ground of the page.
import React from 'react';
import {flow} from '../../src/engine/flow';
import {clamp01, lerp} from '../../src/engine/motion';
import {type Bend, Puppets, bends, look, photo} from '../../src/engine/puppet';
import {H, IRIS, W} from './kit';
import {E} from './timing';

const SIZE = [1344, 756] as const;
const MID = [668, 385] as const;
export const BALL = 250; // the eye in the photograph, and its pupil
const PUPIL = 141;
const BIG = {w: 2160, h: 1220}; // a little larger than the frame, so that no edge of it is seen while it grows
export const KI = 1.62;

/** The pupil gets wider, and the ring round it narrower. */
const wide = (d: number): Bend => ([x, y]) => {
  const [dx, dy] = [x - MID[0], y - MID[1]]; const r = Math.hypot(dx, dy);
  if (r < 1 || r > BALL) return [x, y];
  const to = r < PUPIL ? r * d : lerp(PUPIL * d, BALL, (r - PUPIL) / (BALL - PUPIL));
  return [MID[0] + (dx / r) * to, MID[1] + (dy / r) * to];
};
export const pupil = (f: number) => flow(f, [[0, 0.8], [E.wide, 1.2]], 0.5);
/** How far round the pupil reaches when the eye is drawn `zoom` times its size. */
export const pupilR = (f: number, zoom: number) => PUPIL * KI * pupil(f) * zoom;

/** (x, y) is the middle of the eye in the frame, `zoom` 1 is as high as the frame. */
export const Eye: React.FC<{f: number; x: number; y: number; zoom: number}> = ({f, x, y, zoom}) => {
  const dart = flow(f, [[0, -14], [E.wide - 4, 0]], 0.8);
  const mesh = photo(SIZE, bends(wide(pupil(f)), look(MID[0], MID[1], 300, dart, dart * 0.4)), {k: KI, x: BIG.w / 2 - MID[0] * KI, y: BIG.h / 2 - MID[1] * KI}, 180, 100);
  // before it covers the frame its feathers run out softly into the feathers of the head it belongs to
  const rim = clamp01(1.15 - zoom) * 34;
  const s = clamp01((zoom - 0.5) / 0.44); const far = 50 + 62 * s * s * (3 - 2 * s); // and that edge has left the picture before the head is gone
  const soft = `radial-gradient(ellipse ${far}% ${far}% at 50% 50%, #000 ${70 - rim}%, transparent 100%)`;
  return (
    <div style={{position: 'absolute', left: (W - BIG.w) / 2, top: (H - BIG.h) / 2, width: BIG.w, height: BIG.h, transform: `translate(${x - W / 2}px, ${y - H / 2}px) scale(${zoom})`, transformOrigin: '50% 50%', ...(zoom < 0.98 ? {maskImage: soft, WebkitMaskImage: soft} : {})}}>
      <Puppets w={BIG.w} h={BIG.h} layers={[{mesh, tex: IRIS}]} />
    </div>
  );
};
