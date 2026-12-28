import React from 'react';
import {useCurrentFrame} from 'remotion';
import {lerp, pulse, ramp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {Band, Black, Card, Corona, Gem, Moons, RIM, Say, go, land, limb} from '../kit';
import {C, NAME, TAG, X, Y} from '../theme';
import {G, T} from '../timing';
import {Control} from './Control';

// The end is the largest thing in the film. Every picture there has been comes out from behind the moon that was picked, a ring on each beat, until they fill the frame. They go round it faster and
// faster and are drawn in behind it, the frame goes black round the moon, and then their light breaks out: a total eclipse, with the pictures thrown clear of it. The name is on the moon.
const ALL = [
  'night-lovers', 'waltz', 'night-flowers', 'sky-cellarius', 'night-twilight', 'heart', 'night-orpheus', 'sky-peony',
  'night-fireworks', 'score', 'night-seta', 'moon', 'night-hiroshige', 'sky-lotus', 'wheel-sun', 'night-hokusai',
];
/** Three rings of cards that turn against each other, half a card on every beat. `card` is the beat a ring comes on. `next` walks through the pictures, so that neighbours differ. The far ones are drawn first. */
const RINGS = [
  {n: 26, far: 1075, size: 1.06, way: -1, card: 2, dim: 0.5, next: 3},
  {n: 24, far: 733, size: 0.86, way: 1, card: 1, dim: 0.28, next: 5},
  {n: 16, far: 409, size: 0.6, way: -1, card: 0, dim: 0, next: 1},
];
const THROWN = 15; // the pictures that are thrown out by the light
const FLIGHT = 24; // frames a picture needs to come from behind the moon and past us
const {card, wind, home, dawn, fly, name, tag} = T.end.events;
const LAST = G.total - 1 - T.end.from;

export const End: React.FC = () => (
  <Shutter when={[[0, LAST + 1]]} samples={14}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const t = T.end.from + f;
  return (
    <Black>
      <Band t={t} />
      <Corona t={t} />
      {f < dawn && RINGS.map((ring) => <Round key={ring.n} f={f} {...ring} />)}
      {f >= dawn - 1 && f < dawn + 18 && Array.from({length: THROWN}, (_, i) => <Thrown key={i} f={f} i={i} />)}
      {fly.flatMap((at, i) => [2 * i, 2 * i + 1].map((n) => <Flying key={n} f={f - at} n={n} />))}
      <Moons t={t} />
      <Name t={t} f={f} />
      <Gem t={t} />
      <Control t={t} />
    </Black>
  );
};

/** One ring. It steps on the beat, then winds itself up, and at its fastest it falls in behind the moon. */
const Round: React.FC<{f: number} & (typeof RINGS)[number]> = ({f, n, far, size, way, card: beat, dim, next}) => {
  const up = Math.max(0, f - wind) / (dawn - wind);
  const spin = (180 / n) * pulse(f / G.beat) + 210 * up ** 2.6 * (409 / far) ** 0.45;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const from = card[beat] - 1 + 0.12 * i;
        const k = ramp(f, from, from + 12, land(4));
        const back = ramp(f, home - 4 + 1.5 * (2 - beat), dawn - 4 - 1.2 * beat, go(2.4)); // the far ring first. The last card is in four frames before the light
        if (k <= 0 || back >= 1) return null;
        const deg = -90 + ((i * 360) / n) * Math.min(1, 1.02 * k) + way * (spin + 38 * back);
        const a = (deg * Math.PI) / 180;
        const r = lerp(lerp(60, far, k), 30, back);
        return <Card key={i} name={ALL[(i * next + beat) % ALL.length]} x={X + r * Math.cos(a)} y={Y + r * Math.sin(a)} size={size * lerp(0.6, 1, k) * (1 - 0.7 * back)} turn={deg + 90} dim={dim * (1 - 0.8 * up)} shade={0.6 * k} />;
      })}
    </>
  );
};

/** One of the pictures the light throws out, past us and out of the frame. */
const Thrown: React.FC<{f: number; i: number}> = ({f, i}) => {
  const own = ((i * 7) % THROWN) / THROWN; // its own speed and lean, the same every time
  const deg = -90 + (i * 360) / THROWN + 9 * Math.sin(5 * i);
  const a = (deg * Math.PI) / 180;
  const k = ramp(f, dawn - 1.5, dawn + 9 + 5 * own, land(1.25));
  const r = lerp(150, 1750, k);
  return <Card name={ALL[(i * 5 + 2) % ALL.length]} x={X + r * Math.cos(a)} y={Y + r * Math.sin(a)} size={lerp(0.3, 1.5, k)} turn={deg + 90 + (own - 0.5) * 130 * k} shade={0.3} />;
};

/** After the first ones the pictures go on coming, two on every quarter of a beat, up to the last chord: out from behind the moon, larger and faster as they near us, and past. */
const Flying: React.FC<{f: number; n: number}> = ({f, n}) => {
  if (f < 0 || f >= FLIGHT) return null;
  const near = 1 / (1 - (0.82 * f) / FLIGHT); // how much nearer it is than when it left
  const deg = 24 + 137.5 * n + 1.1 * f;
  const a = (deg * Math.PI) / 180;
  return <Card name={ALL[(n * 7 + 3) % ALL.length]} x={X + 262 * near * Math.cos(a)} y={Y + 262 * near * Math.sin(a)} size={0.25 * near} turn={deg + 90 + (n % 2 ? 1.6 : -1.6) * f} shade={0.35} />;
};

/** The name, on the moon itself. The light that broke out runs over it on the beat, white, and leaves the words there. The line under it comes the same way a beat later. */
const Name: React.FC<{t: number; f: number}> = ({t, f}) => (f < name ? null : (
  <div style={{position: 'absolute', inset: 0, transform: `scale(${limb(t) / RIM})`}}>
    <Lit f={f} at={name} half={290}><Say x={X} y={Y + 12} size={74} color={C.cream} from="center">{NAME}</Say></Lit>
    <Lit f={f} at={tag} half={190}><Say x={X} y={Y + 72} size={35} color="#FFC4CE" from="center">{TAG}</Say></Lit>
  </div>
));
const Lit: React.FC<{f: number; at: number; half: number; children: React.ReactNode}> = ({f, at, half, children}) => {
  const edge = X - half + (2 * half + 160) * ramp(f, at - 2, at + 7, land(1.6));
  return f < at ? null : <div style={{position: 'absolute', inset: 0, filter: `brightness(${1 + 0.9 * Math.exp(-(f - at) / 6)})`, maskImage: `linear-gradient(90deg, #000 ${edge - 160}px, transparent ${edge}px)`}}>{children}</div>;
};
