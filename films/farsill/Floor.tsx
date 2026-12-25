import React from 'react';
import {ease, ramp} from '../../src/engine/motion';
import {COMES, flash, OnTheFloor, OPENS} from './Hurricane';
import {fall, FOOT, MOON, PANES, SILL, WALL} from './room';
import {C, Clip, Photo} from './theme';

// What the room is full of: the sea, then a hurricane, then nothing, which is the Moon. And the light that each of them gives the room.

/** A clip of a few pictures a second. Three of them at once, weighted so that the sum is always as sharp: with two, the sparks blink. */
const Slow: React.FC<{name: string; at: number; w: number; h: number; fy?: number}> = ({name, at, w, h, fy}) => {
  const n = Math.round(at);
  const d = at - n;
  const [before, now, after] = [0.5 * (0.5 - d) ** 2, 0.75 - d ** 2, 0.5 * (0.5 + d) ** 2];
  return (
    <>
      <Clip name={name} i={n - 1} w={w} h={h} fy={fy} />
      <Clip name={name} i={n} w={w} h={h} fy={fy} style={{opacity: now / (before + now)}} />
      <Clip name={name} i={n + 1} w={w} h={h} fy={fy} style={{opacity: after}} />
    </>
  );
};

/** The sea breathes: how far its edge is from the sill. What stands on it goes with it. */
export const tide = (f: number) => 15 * Math.sin(f / 12);

const SEA = {x: -1800, w: 7600, h: 1900};
const Sea: React.FC<{f: number}> = ({f}) => (
  <div style={{position: 'absolute', left: SEA.x, top: SILL + tide(f), width: SEA.w, height: SEA.h, overflow: 'hidden', isolation: 'isolate', background: C.sea}}>
    {/* the wall in the water, under the sparks */}
    <Photo name="mirror" w={WALL.w} h={SEA.h} style={{left: WALL.x - SEA.x, top: 0, opacity: 0.5}} />
    <div style={{position: 'absolute', left: 0, top: 0, width: SEA.w, height: SEA.h, isolation: 'isolate', mixBlendMode: 'screen'}}>
      <Slow name="sea" at={f / 4} w={SEA.w} h={SEA.h + 60} />
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 26, background: 'linear-gradient(rgba(3,5,16,.7), rgba(3,5,16,0))'}} />
  </div>
);

/** Light in this room is never a colour laid over it. `multiply` takes light away from the painting and `color-dodge` gives it back, so the
 * dark stays dark, the edges stay sharp and the wall keeps its own colour. */
const LAMP = {top: SILL - 1100, h: 1100};
export const Glow: React.FC<{f: number}> = ({f}) => {
  const cloud = ramp(f, COMES + 6, COMES + 40, ease.inOut);
  const off = ramp(f, OPENS, OPENS + 34, ease.inOut);
  const lit = flash(f);
  const wall: React.CSSProperties = {position: 'absolute', left: WALL.x, top: WALL.y, width: WALL.w, height: SILL - WALL.y};
  return (
    <>
      {/* night: darkest under the ceiling. A bolt lifts it */}
      <div style={{...wall, opacity: (0.45 + 0.55 * cloud) * (1 - off) * (1 - 0.7 * lit), mixBlendMode: 'multiply', background: 'linear-gradient(rgb(107,107,114) 9%, #fff)'}} />
      {/* on the Moon the light is behind the wall */}
      <div style={{...wall, height: WALL.h, opacity: off, mixBlendMode: 'multiply', background: 'linear-gradient(rgb(168,168,184), rgb(204,199,204))'}} />
      {/* what the water throws up on the wall */}
      {cloud < 1 && (
        <div style={{position: 'absolute', left: SEA.x, top: LAMP.top, width: SEA.w, height: LAMP.h, opacity: 0.32 * (1 - cloud), isolation: 'isolate', mixBlendMode: 'color-dodge', clipPath: `inset(0 ${SEA.x + SEA.w - WALL.x - WALL.w}px 0 ${WALL.x - SEA.x}px)`, maskImage: 'linear-gradient(transparent, #000)', WebkitMaskImage: 'linear-gradient(transparent, #000)'}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: SEA.w, height: LAMP.h, transform: 'scaleY(-1)', filter: 'blur(10px) brightness(.72)'}}>
            <Slow name="sea" at={f / 4} w={SEA.w} h={LAMP.h} fy={0.75} />
          </div>
        </div>
      )}
      {lit > 0.01 && <div style={{...wall, opacity: lit, mixBlendMode: 'color-dodge', background: 'linear-gradient(rgb(28,30,42), rgb(88,96,128))'}} />}
    </>
  );
};

/** The Moon outside the wall, and the wall's shadow on it with the light of the window in it. The light climbs, so the shadow draws in. */
export const Ground: React.FC<{f: number}> = ({f}) => {
  if (f < OPENS) return null;
  const long = 0.285 + 0.5 * Math.exp(-(f - OPENS - 9) / 40);
  const quad = (x: number, y: number, w: number, h: number) => `M${fall(x, y, long)}L${fall(x + w, y, long)}L${fall(x + w, y + h, long)}L${fall(x, y + h, long)}Z`;
  return (
    <>
      <Photo name="moon" w={MOON.w} h={MOON.h} style={{left: MOON.x, top: MOON.y}} />
      <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: 'blur(8px)'}}>
        <path fillRule="evenodd" fill="rgba(6,7,14,.86)" d={quad(WALL.x, WALL.y, WALL.w, FOOT - WALL.y) + PANES.map((p) => quad(p.x, p.y, p.w, p.h)).join('')} />
        {/* where the wall meets the dust */}
        <rect x={1456} y={FOOT - 60} width={WALL.x + WALL.w - 1456} height={62} fill="rgba(6,7,14,.86)" />
      </svg>
    </>
  );
};

export const Floor: React.FC<{f: number}> = ({f}) => (
  <>
    {f < COMES + 40 && <Sea f={f} />}
    {f >= COMES && f < OPENS + 40 && <OnTheFloor f={f} />}
  </>
);
