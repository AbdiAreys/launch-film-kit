import React from 'react';
import {ease, ramp, swell} from '../../src/engine/motion';
import {place} from './places';
import {FOOT, SILL} from './room';
import {Photo} from './theme';
import {on, T} from './timing';

// The hurricane is one photograph, taken from straight above its eye. That is why it can turn: in the window as it is, and on the floor
// laid flat under the eye of somebody who stands in the room.

const {window: win, storm, moon} = T;
/** It comes in as the camera leaves the window, and its eye opens as the camera leaves it again. */
export const COMES = on(win, win.events.back) + 2;
export const OPENS = on(moon, moon.events.back) + 1;

/** Degrees at frame `f`, against the clock, as they do north of the equator. The wall of the eye goes round faster than the arms. */
const arms = (f: number) => -0.34 * (f - on(win, win.events.press));
const core = (f: number) => 1.5 * arms(f);

/** In the window, with its eye behind its own pane. */
const HALF = 1617;
export const Overhead: React.FC<{f: number}> = ({f}) => {
  const {x, w} = place('storm').at;
  return <Photo name="hurricane" w={2 * HALF} h={2 * HALF} style={{left: x + w / 2 - HALF, top: 1180 - HALF, transform: `rotate(${core(f)}deg)`}} />;
};

/** On the floor. `far` and `high` are the lens: how far away the viewer is, and how far his eye is above the line of the sill. */
const DECK = {x: -1800, w: 8400, h: 2060};
const LENS = {x: 2300 - DECK.x, far: 3600, high: 980};
/** The photograph is `R` from its middle to its side, and its middle lies `OUT` from the wall. It is drawn at a third and set three times as large. */
const [R, OUT, K] = [3400, 1461, 3];
const EYE = {x: LENS.x, y: (LENS.high * LENS.far) / (LENS.far - OUT) - LENS.high};
const side = (2 * R) / K;

/** Lightning is in the cloud: three cells of it, one after the other. [x, y, reach, frames late, how bright] on the deck. */
const CELLS: readonly (readonly (readonly [number, number, number, number, number])[])[] = [
  [[2400, 720, 950, 0, 1], [3100, 420, 560, 2, 0.8], [1700, 1120, 760, 6, 0.7]],
  [[6000, 560, 1000, 0, 1], [5100, 360, 560, 2, 0.8], [6300, 1050, 800, 6, 0.7]],
];
/** How bright bolt `i` is at frame `f`: once, and again a little weaker. */
const bolt = (f: number, i: number) => {
  const at = on(storm, storm.events.bolt[i]);
  return Math.max(swell(f, at, 1.6), 0.6 * swell(f, at + 7, 3));
};
export const flash = (f: number) => Math.max(bolt(f, 0), bolt(f, 1));

export const OnTheFloor: React.FC<{f: number}> = ({f}) => {
  const come = ramp(f, COMES, COMES + 40, ease.inOut);
  const gone = ramp(f, OPENS, OPENS + 40, ease.inOut);
  // it grows out of its own eye, and it leaves by it
  const from = `at ${EYE.x}px ${EYE.y}px`;
  const mask =
    gone > 0
      ? `radial-gradient(ellipse ${1 + 11000 * gone}px ${1 + 3900 * gone}px ${from}, transparent 62%, #000 100%)`
      : come < 1
        ? `radial-gradient(ellipse ${1 + 12500 * come}px ${1 + 4200 * come}px ${from}, #000 55%, transparent 100%)`
        : undefined;
  const top = SILL + (FOOT - 120 - SILL) * ramp(f, OPENS, OPENS + 38, ease.fall);
  const inner = 'radial-gradient(circle closest-side, #000 30%, transparent 46%)';
  return (
    <div style={{position: 'absolute', left: DECK.x, top, width: DECK.w, height: DECK.h, overflow: 'hidden', isolation: 'isolate', maskImage: mask, WebkitMaskImage: mask}}>
      <div style={{position: 'absolute', inset: 0, perspective: LENS.far, perspectiveOrigin: `${LENS.x}px ${-LENS.high}px`}}>
        {/* cut before it reaches the viewer's feet */}
        <div style={{position: 'absolute', left: LENS.x - R / K, top: (OUT - R) / K, width: side, height: (R - OUT + 2700) / K, overflow: 'hidden', transformOrigin: `${R / K}px ${(R - OUT) / K}px`, transform: `rotateX(90deg) scale(${K})`}}>
          <Photo name="hurricane" w={side} h={side} style={{transform: `rotate(${arms(f)}deg)`}} />
          <Photo name="hurricane" w={side} h={side} style={{transform: `rotate(${core(f)}deg)`, maskImage: inner, WebkitMaskImage: inner}} />
        </div>
      </div>
      {/* night at the far side, under the wall */}
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(rgba(6,10,26,.6), rgba(6,10,26,.06) 9%)'}} />
      {CELLS.map((cells, i) =>
        cells.map(([x, y, r, late, much]) => {
          const k = much * bolt(f - late, i);
          return k < 0.01 ? null : <div key={x} style={{position: 'absolute', left: x - r, top: y - r * 0.42, width: 2 * r, height: r * 0.84, opacity: k, mixBlendMode: 'color-dodge', background: 'radial-gradient(closest-side, rgb(112,110,142), rgb(62,60,84) 50%, #000)'}} />;
        }),
      )}
    </div>
  );
};
