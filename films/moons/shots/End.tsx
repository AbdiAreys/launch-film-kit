import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ramp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {Band, Black, Gem, Machine, Moons, RIM, Say, land, limb} from '../kit';
import {C, NAME, TAG, X, Y} from '../theme';
import {G, T} from '../timing';
import {Control} from './Control';

// The end is the largest thing in the film, and nothing in it is cut up or thrown away. The numbers, the dance, the peonies and the stars come back whole, one on each beat, and close round the moon that was picked: every wheel of
// the film is one machine. It winds itself up until the day goes dark. Then it stands still on the beat, and the light comes out from behind the moon and through the paper. The name is on the moon.
const {name, tag} = T.end.events;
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
      <Machine t={t} />
      <Moons t={t} />
      <Name t={t} f={f} />
      <Gem t={t} />
      <Control t={t} />
    </Black>
  );
};

/** The name, on the moon itself. The light that broke out runs over it on the beat, white, and leaves the words there. The line under it comes the same way a beat later. */
const Name: React.FC<{t: number; f: number}> = ({t, f}) => (f < name ? null : (
  <div style={{position: 'absolute', inset: 0, transform: `scale(${limb(t) / RIM})`}}>
    <Lit f={f} at={name} half={290}><Say x={X} y={Y + 12} size={76} color={C.cream} from="center">{NAME}</Say></Lit>
    <Lit f={f} at={tag} half={210}><Say x={X} y={Y + 76} size={39} color="#FFD3DA" from="center">{TAG}</Say></Lit>
  </div>
));
const Lit: React.FC<{f: number; at: number; half: number; children: React.ReactNode}> = ({f, at, half, children}) => {
  const edge = X - half + (2 * half + 160) * ramp(f, at - 2, at + 7, land(1.6));
  return f < at ? null : <div style={{position: 'absolute', inset: 0, filter: `brightness(${1 + 0.9 * Math.exp(-(f - at) / 6)})`, maskImage: `linear-gradient(90deg, #000 ${edge - 160}px, transparent ${edge}px)`}}>{children}</div>;
};
