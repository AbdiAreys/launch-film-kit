import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {grid, lerp, pulse, ramp} from '../../src/engine/motion';
import type {TypeStyle} from '../../src/engine/type';
import {C, H, SAY, SAY_TRACK, W, photo} from './theme';
import {G, T} from './timing';

// The things of this film. All of them take `t`, the frame of the film, because they live longer than one shot. The pictures, the balloon and the sky are stand-ins, made the way
// docs/taste.md says. Make yours the same way, from what your product does, and nothing here is left.

/** Gets going, flies, and stops dead: for everything that has to land on a beat. */
export const strike = (x: number) => x ** 1.9 * (1.9 - 0.9 * x);
/** Leaves fast and settles in its place. */
export const land = (x: number) => 1 - (1 - x) ** 4;

/** The words, small and of a medium weight. They are on a thing, and never beside one. */
export const say = (size: number, o: Partial<TypeStyle> = {}): TypeStyle => ({family: SAY, size, weight: 500, tracking: SAY_TRACK, color: C.net, ...o});

const X = W / 2;
/** Where the shape stands: the middle of the balloon, and half its width. The same in all the pictures of the burst (npm run photos -- place). Once, when it is picked, it makes room. */
const SHAPE = {y: H / 2, r: 515};
const ROOM = {y: 450, r: 412};
/** The balloon in the sky picture, in the picture's own pixels. It is the one picture that is larger than the frame, because it opens out. */
const SKY = {x: 1126, y: 548, r: 462};
const BURST = ['plate-barrels', 'plate-globe', 'plate-sky'];

const Whole: React.FC<{name: string; style: React.CSSProperties}> = ({name, style}) => {
  const p = photo(name);
  return p ? <Img src={staticFile(p.file)} style={{position: 'absolute', maxWidth: 'none', ...style}} /> : null;
};

/** The picture that fills the frame, whichever it is now. */
export const World: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => {
  const name = BURST[T.find.events.plate.filter((p) => grid(t) >= p).length - 1];
  const open = 0.86 * ramp(t, T.ask.from, T.ask.from + 14, strike) + 0.14 * ramp(t, T.ask.from + 10, T.ask.from + T.ask.events.press, (x) => x); // most of the way at once, and the rest while somebody types
  const k = lerp(SHAPE.r, ROOM.r, open) / SKY.r;
  const p = photo(name);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {name === 'plate-sky' ? <Whole name={name} style={{left: X - SKY.x * k, top: lerp(SHAPE.y, ROOM.y, open) - SKY.y * k, width: (p?.width ?? 0) * k}} /> : <Whole name={name} style={{left: 0, top: 0, width: W}} />}
      {children}
    </AbsoluteFill>
  );
};

/** Whoever comes when it is asked for: each from below the frame, each to a place that was waiting for it, on a beat of its own. */
const COMPANY = [
  {name: 'balloon-globe', x: 268, y: 440, w: 430},
  {name: 'balloon-lyon', x: 1668, y: 318, w: 350},
  {name: 'balloon-stripes', x: 1492, y: 862, w: 262},
] as const;
export const Company: React.FC<{t: number}> = ({t}) => (
  <>
    {COMPANY.map(({name, x, y, w}, i) => {
      const at = T.done.from + T.done.events.up[i];
      const p = photo(name);
      const h = p?.width && p.height ? (w * p.height) / p.width : w;
      const up = ramp(t, at - 1.8 * G.beat, at, strike);
      // in the air nothing is quite still: all of them climb a little on every beat, and lean into it
      const beats = pulse((t - at) / G.beat);
      return up > 0 && <Whole key={name} name={name} style={{left: x - w / 2, top: lerp(H + 40, y - h / 2, up) - 12 * beats, width: w, transform: `rotate(${2.6 * Math.sin(beats * 0.8 + i * 2) * up}deg)`, transformOrigin: '50% 30%'}} />;
    })}
  </>
);

/** The product's control, and the only new thing in the picture. It hangs in the balloon's own ropes, so it has a place there. `open` 0..1. */
export const BAR = {w: 940, h: 128, y: 918};
export const Control: React.FC<{open: number; press: number; children?: React.ReactNode}> = ({open, press, children}) =>
  open > 0 ? (
    <div style={{position: 'absolute', left: X - (BAR.w * open) / 2, top: BAR.y - BAR.h / 2, width: BAR.w * open, height: BAR.h, borderRadius: 22, background: C.cloud, overflow: 'hidden', boxShadow: '0 16px 26px rgba(29,25,33,0.45)'}}>
      <div style={{position: 'absolute', left: (BAR.w * open) / 2 - BAR.w / 2, top: 0, width: BAR.w, height: BAR.h}}>
        {children}
        <div style={{position: 'absolute', right: 20, top: 20, width: 88, height: 88, borderRadius: 14, background: C.dusk, transform: `scale(${1 - 0.1 * press})`}}>
          <svg viewBox="-44 -44 88 88" width={88} height={88}><path d="M0 19V-19M-16 -3L0 -19L16 -3" fill="none" stroke={C.net} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
    </div>
  ) : null;

export const Pointer: React.FC<{x: number; y: number; press?: number}> = ({x, y, press = 0}) => (
  <svg width={66} height={78} viewBox="0 0 44 52" style={{position: 'absolute', left: x - 9, top: y - 6, transform: `scale(${1 - 0.14 * press})`, transformOrigin: '9px 6px', overflow: 'visible'}}>
    <path d="M6 4 L6 36 L14 29 L19.5 41.5 L25.5 39 L20 27 L31 27 Z" fill={C.net} stroke={C.cloud} strokeWidth={5} strokeLinejoin="round" style={{paintOrder: 'stroke'}} />
  </svg>
);
export {BURST, X};
