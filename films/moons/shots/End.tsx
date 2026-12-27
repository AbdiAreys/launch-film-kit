import React from 'react';
import {useCurrentFrame} from 'remotion';
import {lerp, ramp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {Band, Black, Card, Disc, Flood, Hours, Icon, Moon, Moons, fade, glide, go, land, pressed} from '../kit';
import {X, Y} from '../theme';
import {G, T} from '../timing';
import {Control} from './Control';

// The moon that was chosen shrinks into the button it came from, and every picture of the film comes out from behind it, round the name. Then they go back in, from the outside
// to the middle, and what is left is the moon that was picked, turning behind the name, and the ring of light, whose dot closes its lap on the last frame.
const ALL = [
  'night-lovers', 'waltz', 'night-flowers', 'sky-cellarius', 'night-twilight', 'heart', 'night-orpheus', 'sky-peony',
  'night-fireworks', 'score', 'night-seta', 'moon', 'night-hiroshige', 'sky-lotus', 'wheel-sun', 'night-hokusai',
];
/** Two rings of cards that turn against each other. `next` walks through the pictures, so that neighbours differ. */
const RINGS = [{n: 24, far: 738, size: 0.86, way: 0.55, late: 3, dim: 0.34, next: 5}, {n: 16, far: 393, size: 0.6, way: -1, late: 0, dim: 0, next: 1}];
const {home, gone} = T.end.events;
const LAST = G.total - 1 - T.end.from;

export const End: React.FC = () => (
  <Shutter when={[[0, 40], [home, gone + 8]]} samples={14}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const t = T.end.from + f;
  const button = ramp(f, 4, 15, land(3));
  const beat = (f - 3 * G.beat) % G.beat;
  const r = 75 * button * (1 + 0.05 * (f >= 3 * G.beat ? pressed(beat, 1, 2.4) : 0)); // it keeps the beat
  return (
    <Black>
      <Band t={t} />
      <Flood r={300 * ramp(f, 0, 14, land(3)) * (1 - ramp(f, home + 3, gone + 1, glide))} />
      {f > home + 3 && <Moon r={lerp(60, 393, ramp(f, home + 3, gone + 9, land(3)))} turn={-0.5 * (f - home)} />}
      <Hours turn={-90 - 330 * (1 - (f - gone) / (LAST - gone))} opacity={fade(f, gone - 6, gone + 2)} />
      {RINGS.map(({n, far, size, way, late, dim, next}) =>
        Array.from({length: n}, (_, i) => {
          const k = ramp(f, 3 + late + 0.4 * i, 17 + late + 0.4 * i, land(4));
          const back = ramp(f, home + (late ? 0 : 3) + 0.1 * i, gone - 1 + (late ? 0 : 1) + 0.1 * i, go(2.4));
          if (k <= 0 || back >= 1) return null;
          const deg = -90 + ((i * 360) / n) * Math.min(1, 1.02 * k) + way * (8 * Math.max(0, f) ** 0.72 + 70 * back);
          const a = (deg * Math.PI) / 180;
          const r = lerp(lerp(60, far, k), 40, back);
          return <Card key={`${n}-${i}`} name={ALL[(i * next + late) % ALL.length]} x={X + r * Math.cos(a)} y={Y + r * Math.sin(a)} size={size * lerp(0.6, 1, k) * (1 - 0.72 * back)} turn={deg + 90} dim={dim} shade={0.6 * k} />;
        }),
      )}
      <Moons t={t} />
      <Control t={t} />
      <Disc r={r} />
      <Icon r={r} opacity={ramp(button, 0.7, 1, (x) => x)} />
    </Black>
  );
};
