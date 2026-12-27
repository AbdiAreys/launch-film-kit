import React from 'react';
import {useCurrentFrame} from 'remotion';
import {lerp, ramp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {Band, Black, Card, Cobalt, Disc, Icon, Moon, Moons, glide, land} from '../kit';
import {X, Y} from '../theme';
import {T} from '../timing';
import {Control} from './Control';

// The moon that was chosen shrinks into the button it came from, and every picture of the film comes out from behind it, round the name.
const ALL = [
  'night-denis', 'sky-eclipse', 'night-hiroshige', 'sky-cellarius', 'night-dow', 'sky-jupiter', 'night-hokusai', 'sky-comet',
  'wheel-sun', 'night-daubigny', 'sky-saturn', 'night-heade', 'wheel-umbra', 'night-hiroshige', 'moon', 'night-hokkei',
];
/** Two rings of cards that turn against each other. `next` walks through the pictures, so that neighbours differ. */
const RINGS = [{n: 24, far: 738, size: 0.86, way: 0.55, late: 3, dim: 0.38, next: 5}, {n: 16, far: 393, size: 0.6, way: -1, late: 0, dim: 0, next: 1}];

export const End: React.FC = () => (
  <Shutter when={[[0, 40]]} samples={14}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const t = T.end.from + f;
  const button = ramp(f, 4, 13, land(3));
  return (
    <Black>
      <Band t={t} />
      <Cobalt r={300 * ramp(f, 0, 12, land(3))} />
      {RINGS.map(({n, far, size, way, late, dim, next}) =>
        Array.from({length: n}, (_, i) => {
          const k = ramp(f, 3 + late + 0.4 * i, 15 + late + 0.4 * i, land(4));
          if (k <= 0) return null;
          const deg = -90 + ((i * 360) / n) * Math.min(1, 1.02 * k) + way * 8 * Math.max(0, f) ** 0.72;
          const a = (deg * Math.PI) / 180;
          const r = lerp(60, far, k);
          return <Card key={`${n}-${i}`} name={ALL[(i * next + late) % ALL.length]} x={X + r * Math.cos(a)} y={Y + r * Math.sin(a)} size={size * lerp(0.6, 1, k)} turn={deg + 90} dim={dim} shade={0.6 * k} />;
        }),
      )}
      <Moons t={t} />
      <Control t={t} />
      <Disc r={75 * button} />
      <Icon r={75} opacity={ramp(button, 0.7, 1, (x) => x)} />
    </Black>
  );
};
