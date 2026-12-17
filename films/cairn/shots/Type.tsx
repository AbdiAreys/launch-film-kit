import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp01, ease, knock, lerp, ramp} from '../../../src/engine/motion';
import {Contours, Ground, Say, Word, fall} from '../kit';
import {H} from '../theme';
import {T} from '../timing';

// The spoken cards: hook and nobody. Nothing on them but type that has weight.

const SIZE = 156;
const LINE = 596; // the baseline they share, so a cut between them reads as one place

export const Hook: React.FC = () => {
  const {land} = T.hook.events;
  return (
    <Ground>
      <Contours hills={[{x: 1330, y: 560, r: 250, ax: 1.5, ay: 0.75}, {x: 420, y: 900, r: 120, h: 0.35}]} at={land[3]} step={1.7} draw={26} levels={15} opacity={0.2} />
      <Say words={['You', 'decided', 'this', 'already.']} land={land} size={SIZE} y={LINE} />
    </Ground>
  );
};

export const Nobody: React.FC = () => {
  const f = useCurrentFrame();
  const {land, fall: floor} = T.nobody.events;
  // "down." gets there a little after the others, hangs for a moment, then goes
  const here = land[1] + 8;
  const slip = floor - 11;
  return (
    <Ground>
      <Say
        words={['Nobody', 'wrote it', 'down.']}
        land={[land[0], land[1], here]}
        size={SIZE}
        y={LINE}
        render={(i, box, word) => {
          if (i !== 2) return undefined;
          const p = fall(f, here, LINE + SIZE);
          if (!p.shown) return null;
          // first the far end sags about the left foot, then the whole word lets go
          const sag = ramp(f, here + 3, slip + 2, ease.in);
          const t = clamp01((f - slip) / (floor - slip));
          const drop = H - LINE - 104; // it comes to rest on its far corner, on the floor of the frame
          const bounce = f < floor ? 0 : Math.abs(Math.sin(((f - floor) / 5) * Math.PI)) * 26 * Math.exp(-(f - floor) / 2.6);
          const rot = lerp(0, 5, sag) + lerp(0, 6.5, t * t) - (f > floor ? 2.6 * (1 - Math.exp(-(f - floor) / 3)) : 0) + knock(f, floor, 2.5, 5) * 1.6;
          return (
            <Word size={SIZE} x={box.x + 34 * t * t} y={LINE + p.y + drop * t * t - bounce} sx={p.sx} sy={p.sy} rot={rot} origin="4% 78%">
              {word}
            </Word>
          );
        }}
      />
    </Ground>
  );
};
