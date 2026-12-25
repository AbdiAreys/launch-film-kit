import React from 'react';
import {ease, lerp, ramp, swell} from '../../src/engine/motion';
import {FOOT, MOON, SHADOW, SILL, WALL} from './room';
import {C, Clip, Photo} from './theme';
import {on, T} from './timing';

// What the room is full of: the sea, then a hurricane, then nothing, which is the Moon. All three are photographs that were taken looking
// down and away, as we look at a floor, so each lies in the room without being bent.

const {window: win, storm, moon} = T;
/** The storm starts to come in as the camera leaves the window, and its eye starts to open as it leaves it again. */
const COMES = on(win, win.events.back) + 2;
const OPENS = on(moon, moon.events.back) + 1;

/** Two pictures of a clip at once, the next one coming up through the last: a few pictures a second, and nothing steps. */
const Slow: React.FC<{name: string; at: number; w: number; h: number; shift?: (picture: number) => string; style?: React.CSSProperties; add?: boolean}> = ({name, at, w, h, shift, style, add}) => {
  const n = Math.floor(at);
  const k = at - n;
  return (
    <>
      <Clip name={name} i={n} w={w} h={h} style={{...style, opacity: add ? 1 - k : 1, transform: shift?.(n)}} />
      <Clip name={name} i={n + 1} w={w} h={h} style={{...style, opacity: k, transform: shift?.(n + 1)}} />
    </>
  );
};

const SEA = {x: -1800, w: 7600, h: 1820};
const Sea: React.FC<{f: number}> = ({f}) => (
  <div style={{position: 'absolute', left: SEA.x, top: SILL + 5 * Math.sin(f / 11), width: SEA.w, height: SEA.h, overflow: 'hidden', isolation: 'isolate', background: C.sea}}>
    {/* the wall in the water, under the night and under the sparks */}
    <Photo name="mirror" w={WALL.w} h={1720} style={{left: WALL.x - SEA.x, top: 0, opacity: 0.62}} />
    <Slow name="sea" at={f / 4} w={SEA.w} h={SEA.h} add style={{mixBlendMode: 'screen'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 26, background: 'linear-gradient(rgba(3,5,16,.7), rgba(3,5,16,0))'}} />
  </div>
);

const DECK = {x: -1800, w: 8400, h: 2060};
/** Where the eye is in picture `i` of the storm, on the deck: the space station was flying towards it. */
const eye = (i: number) => {
  const t = (4 * i + 4) / 100;
  return {x: ((625 - 80 * t) / 1280) * DECK.w, y: ((60 + 160 * t) / 296) * DECK.h};
};
const Storm: React.FC<{f: number}> = ({f}) => {
  const at = (f - COMES) * 0.085;
  const now = eye(at);
  const shift = (i: number) => `translate(${now.x - eye(i).x}px, ${now.y - eye(i).y - 60}px)`;
  const come = ramp(f, COMES, COMES + 40, ease.inOut);
  const gone = ramp(f, OPENS, OPENS + 40, ease.inOut);
  // it comes in from under the window, and it leaves by its own eye
  const mask =
    gone > 0
      ? `radial-gradient(ellipse ${1 + 11000 * gone}px ${1 + 3900 * gone}px at ${now.x}px ${now.y - 60}px, transparent 62%, #000 100%)`
      : come < 1
        ? `radial-gradient(ellipse ${1 + 12500 * come}px ${1 + 4200 * come}px at ${now.x}px 200px, #000 55%, transparent 100%)`
        : undefined;
  return (
    <div style={{position: 'absolute', left: DECK.x, top: lerp(SILL, FOOT - 120, ramp(f, OPENS, OPENS + 38, ease.fall)), width: DECK.w, height: DECK.h - 60, overflow: 'hidden', maskImage: mask, WebkitMaskImage: mask}}>
      <Slow name="storm" at={at} w={DECK.w} h={DECK.h + 60} shift={shift} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(10,16,40,.5), rgba(10,16,40,0) 46%), linear-gradient(rgba(10,16,40,.55), rgba(10,16,40,0) 16%)'}} />
      <Bolts f={f} />
    </div>
  );
};

/** Lightning is inside the cloud: it lights a piece of it from below, twice, and the wall answers (see `Glow`). */
const bolt = (f: number, i: number) => {
  const at = on(storm, storm.events.bolt[i]);
  return Math.max(swell(f, at, 1.6), 0.6 * swell(f, at + 7, 3));
};
const Bolts: React.FC<{f: number}> = ({f}) => (
  <>
    {([[2500, 760, 1500], [5200, 520, 1300]] as const).map(([x, y, r], i) => {
      const k = bolt(f, i);
      return k < 0.01 ? null : <div key={x} style={{position: 'absolute', left: x - r, top: y - r * 0.4, width: 2 * r, height: r * 0.8, opacity: k, mixBlendMode: 'color-dodge', background: 'radial-gradient(closest-side, rgba(190,170,255,.95), rgba(120,110,230,.4) 45%, transparent)'}} />;
    })}
  </>
);

/** The light that the floor gives back to the wall. */
export const Glow: React.FC<{f: number}> = ({f}) => {
  const cloud = ramp(f, COMES + 6, COMES + 40, ease.inOut);
  const off = ramp(f, OPENS, OPENS + 34, ease.inOut);
  const flash = Math.max(bolt(f, 0), bolt(f, 1));
  const wall: React.CSSProperties = {position: 'absolute', left: WALL.x, top: WALL.y, width: WALL.w, height: SILL - WALL.y};
  return (
    <>
      <div style={{...wall, opacity: (1 - cloud) * (0.9 + 0.1 * Math.sin(f / 7)), mixBlendMode: 'screen', background: 'linear-gradient(rgba(30,70,190,0) 45%, rgba(36,84,210,.34))'}} />
      <div style={{...wall, opacity: cloud * (1 - off), mixBlendMode: 'screen', background: 'linear-gradient(rgba(120,140,190,.04) 20%, rgba(150,175,225,.36))'}} />
      {flash > 0.01 && <div style={{...wall, opacity: 0.42 * flash, mixBlendMode: 'screen', background: 'linear-gradient(rgba(130,120,220,.2), rgba(170,160,255,.9))'}} />}
      {/* on the Moon the light is behind the wall */}
      <div style={{...wall, height: WALL.h, opacity: off, background: 'rgba(7,8,18,.24)'}} />
    </>
  );
};

/** The Moon outside the wall, and the wall's shadow on it with the light of the window in it. */
export const Ground: React.FC<{f: number}> = ({f}) =>
  f < OPENS ? null : (
    <>
      <Photo name="moon" w={MOON.w} h={MOON.h} style={{left: MOON.x, top: MOON.y}} />
      <Photo name="shadow" w={SHADOW.w} h={SHADOW.h} style={{left: SHADOW.x, top: SHADOW.y}} />
    </>
  );

export const Floor: React.FC<{f: number}> = ({f}) => (
  <>
    {f < COMES + 40 && <Sea f={f} />}
    {f >= COMES && f < OPENS + 40 && <Storm f={f} />}
  </>
);
