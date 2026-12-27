import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {fontFacts} from '../../src/engine/fonts';
import {clamp01, grid, lerp, ramp} from '../../src/engine/motion';
import {Plate} from '../../src/engine/Plate';
import {C, COLD, H, SAY, W, WARM, X, Y, photo} from './theme';
import {E, WIND, clockAt, wound} from './timing';

// The things this film is made of. All of them take `t`, the frame of the film, because most of them live longer than one shot.

/** Starts and stops softly, with all its speed in the middle: things that belong to the frame and move in it. */
export const glide = (x: number) => x * x * x * (x * (6 * x - 15) + 10);
/** Arrives fast and settles; the larger `p`, the harder it lands. */
export const land = (p: number) => (x: number) => 1 - (1 - x) ** p;
/** Leaves from rest and is gone. */
export const go = (p: number) => (x: number) => x ** p;
const fade = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
/** A press: 1 on its frame, gone two frames either side. */
export const pressed = (t: number, at: number) => Math.exp(-(((t - at) / 1.6) ** 2));

// ---------- small things ----------
/** Words with their first line on `y`: from the left edge x, to the right edge x, or round x. */
export const Say: React.FC<{x: number; y: number; size: number; color?: string; from?: 'left' | 'right' | 'center'; opacity?: number; children: React.ReactNode}> = ({x, y, size, color = C.ink, from = 'left', opacity = 1, children}) => {
  const base = fontFacts(SAY)?.base ?? 0.1;
  const side = from === 'left' ? {left: x} : from === 'right' ? {right: W - x} : {left: x - 300, width: 600, justifyContent: 'center'};
  return <div style={{position: 'absolute', ...side, top: y - size * (1 - base), display: 'flex', whiteSpace: 'pre', fontFamily: SAY, fontWeight: 500, fontSize: size, lineHeight: 1, color, opacity}}>{children}</div>;
};
export const Caret: React.FC<{h: number}> = ({h}) => <span style={{alignSelf: 'center', width: 4, height: h, marginLeft: 3, marginRight: -7, background: C.blue}} />;

export const Disc: React.FC<{r: number; color?: string; opacity?: number; x?: number; y?: number}> = ({r, color = C.orange, opacity = 1, x = X, y = Y}) => (r > 0 && opacity > 0 ? <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, opacity}} /> : null);

/** The cobalt that rises behind the control and floods the frame: lit from above, so that it is a thing and not a fill. */
export const Cobalt: React.FC<{r: number}> = ({r}) => {
  const l = 1.04 * Math.min(r, 630);
  return <Disc r={r} color={`linear-gradient(161deg, #2C62FF calc(50% - ${l}px), #041A78 calc(50% + ${l}px))`} />;
};

/** Play: the mark on the button, drawn to its size. Its middle is the middle of the triangle's circle, so that it does not look pushed to the left. */
export const Icon: React.FC<{r: number; opacity: number}> = ({r, opacity}) => (
  <svg width={2 * r} height={2 * r} viewBox="-1 -1 2 2" style={{position: 'absolute', left: X - r, top: Y - r, opacity}}>
    <path d="M-0.2 -0.35 L0.4 0 L-0.2 0.35 Z" fill={C.white} stroke={C.white} strokeWidth={0.12} strokeLinejoin="round" />
  </svg>
);

export const Pointer: React.FC<{x: number; y: number; press?: number}> = ({x, y, press = 0}) => {
  const s = 1.5 * (1 - 0.14 * press);
  const arrow = 'M6 4 L6 36 L14 29 L19.5 41.5 L25.5 39 L20 27 L31 27 Z';
  return (
    <svg width={44 * s} height={52 * s} viewBox="0 0 44 52" style={{position: 'absolute', left: x - 6 * s, top: y - 4 * s, overflow: 'visible'}}>
      <path d={arrow} transform="translate(3 5)" fill="#000" opacity={0.28} stroke="#000" strokeWidth={5} strokeLinejoin="round" />
      <path d={arrow} fill="#101116" stroke={C.white} strokeWidth={5} strokeLinejoin="round" style={{paintOrder: 'stroke'}} />
    </svg>
  );
};

/** The product's control: one strip of cream through the middle of everything. The words on it are its children. */
export const Strip: React.FC<{w: number; h: number; shade?: number; children?: React.ReactNode}> = ({w, h, shade = 1, children}) => (
  <>
    <div style={{position: 'absolute', left: X - w / 2, top: Y - h / 2, width: w, height: h, borderRadius: Math.min(60, h / 2), background: C.cream, boxShadow: `6px 33px 70px rgba(0,0,0,${0.62 * shade}), inset 0 0 0 2px rgba(255,255,255,0.5)`}} />
    {children}
  </>
);

// ---------- the pictures ----------
/** A picture filling the frame, or cropped to a w x h window whose middle is the middle of the frame. */
export const Print: React.FC<{name: string; w?: number; h?: number; r?: number}> = ({name, w = W, h = H, r = 0}) => (
  <div style={{position: 'absolute', left: X - w / 2, top: Y - h / 2, width: w, height: h, borderRadius: r, overflow: 'hidden'}}>
    <Img src={staticFile(photo(name)?.file ?? '')} style={{position: 'absolute', left: w / 2 - W / 2, top: h / 2 - H / 2, width: W, height: H, maxWidth: 'none'}} />
  </div>
);

export const CARD = [354, 465] as const;
/** Any picture of the film as a card, with its disc in the middle, always the same size. */
export const Card: React.FC<{name: string; x: number; y: number; size?: number; turn?: number; dim?: number; shade?: number; label?: string; labelled?: number}> = ({name, x, y, size = 1, turn = 0, dim = 0, shade = 0.55, label, labelled = 1}) => {
  const [w, h] = CARD;
  const p = photo(name);
  if (!p?.width || !p.height) return null;
  // how much smaller each family is shown, so that the disc agrees: the sky's is 126, the prints' 111, and a wheel shows more of itself
  const k = name.startsWith('sky') ? 111 / 126 : name.startsWith('wheel') ? 0.38 : 1;
  const [iw, ih] = [p.width * k, p.height * k];
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${turn}deg) scale(${size})`, borderRadius: 18, overflow: 'visible', boxShadow: `9px 24px 45px rgba(0,0,0,${shade})`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 18, overflow: 'hidden', background: name === 'moon' ? C.blue : C.black}}>
        {name === 'moon' ? <Moon x={w / 2} y={h / 2} r={111} turn={0} /> : <Img src={staticFile(p.file)} style={{position: 'absolute', left: (w - iw) / 2, top: (h - ih) / 2, width: iw, height: ih, maxWidth: 'none'}} />}
        {name.startsWith('wheel') && <div style={{position: 'absolute', left: w / 2 - 82, top: h / 2 - 82, width: 164, height: 164, borderRadius: '50%', background: C.orange}} />}
        {label && (
          <>
            <div style={{position: 'absolute', inset: 0, opacity: labelled, background: 'linear-gradient(transparent 70%, rgba(0,0,0,0.62))'}} />
            <div style={{position: 'absolute', left: 26, bottom: 22, fontFamily: SAY, fontWeight: 500, fontSize: 32, lineHeight: 1, color: C.white, opacity: labelled}}>{label}</div>
          </>
        )}
        {dim > 0 && <div style={{position: 'absolute', inset: 0, background: `rgba(0,0,0,${dim})`}} />}
      </div>
    </div>
  );
};

/** The skies of four centuries. They swap in place, and one slow turn runs through all of them. */
const SKIES = ['sky-comet', 'sky-jupiter', 'sky-eclipse', 'sky-saturn', 'sky-cellarius'];
export const Sky: React.FC<{t: number}> = ({t}) => {
  const i = SKIES.reduce((n, _, k) => (grid(t) >= E[`back.sky.${k}`] ? k : n), 0);
  return <Plate photo={photo(SKIES[i])} x={X} y={Y} w={2280} turn={0.16 * Math.max(0, t - E['back.sky.0']) ** 1.45} />;
};

// ---------- the wheel ----------
// Each ring: the picture, the radii it has there as shares of the picture's width, the radius it gets here, how far it turns, and how late. The big ones lead.
export const RINGS = [
  {plate: 'wheel-dragon', from: 783 / 1840, to: 912 / 1840, r: 1116, turns: 60, late: 0},
  {plate: 'wheel-sun', from: 664 / 1826, to: 905 / 1826, r: 969, turns: 125, late: 1.2},
  {plate: 'wheel-umbra', from: 462 / 1820, to: 902 / 1820, r: 723, turns: 215, late: 2.4},
  {plate: 'wheel-sun', from: 372 / 1826, to: 662 / 1826, r: 384, turns: 330, late: 3.6},
  {plate: 'wheel-sun', from: 0, to: 374 / 1826, r: 222, turns: 520, late: 4.8},
] as const;
export const DISC = 126; // the radius of the orange disc from the click to the sentence
export const stopped = E['line.stop'];
export const Wheel: React.FC<{t: number}> = ({t}) => {
  const e = wound((t - E['back.bloom']) / WIND);
  const open = E['line.open'];
  return (
    <>
      {RINGS.map(({plate, from, to, r, turns}, i) => {
        // the small ones come out first and push the big ones ahead of them
        const out = E['back.bloom'] + (4 - i) * 1.1;
        const grow = ramp(t, out, out + 15, land(3));
        if (grow <= 0 || (i === 1 && t > open)) return null;
        const away = ramp(t, open + i, open + 12 + 1.2 * i, glide);
        const flies = i < 3 ? away : 0; // the outer rings fly past us, the inner two sink behind the moon
        const size = lerp((DISC * 0.9) / r, 1, grow) * (1 + (flies * flies * 2208) / r) * (1 - (i > 2 ? 0.1 * away : 0));
        const creep = t > stopped ? (t - stopped) * 0.055 * (i % 2 ? -1 : 1) : 0;
        if (flies >= 1) return null;
        return <Plate key={i} photo={photo(plate)} x={X} y={Y} w={r / to} rings={[{to, from, turn: -turns * (1 - e) + 24 * flies + creep, size, lift: 13 * grow * (1 - flies)}]} />;
      })}
    </>
  );
};

/** How far the second cut stands from the first, 0 to 1. */
export const apart = (t: number) => ramp(t, E['twice.split.0'], E['twice.split.0'] + 13, land(3)) * (1 - ramp(t, E['twice.merge'], E['twice.merge'] + 10, glide));

/** The ring of numbers stays round the moon, and opens when there are two. Each cut moves it on by an hour, and choosing one takes both back. */
export const Band: React.FC<{t: number}> = ({t}) => {
  const {plate, from, to, r} = RINGS[1];
  const open = E['line.open'];
  const c = ramp(t, open, open + 13, glide);
  const z = ramp(t, E['end.shrink'], E['end.shrink'] + 9, glide);
  if (z >= 1) return null;
  const hour = 15 * (ramp(t, E['twice.split.0'], E['twice.split.0'] + 5, land(3)) + ramp(t, E['twice.split.1'], E['twice.split.1'] + 5, land(3)) - 2 * ramp(t, E['twice.merge'], E['twice.merge'] + 10, glide));
  const drift = -(open - stopped) * 0.055 - (t - open) * 0.07 - 30 * c - 60 * z * z;
  return <Plate photo={photo(plate)} x={X} y={Y} w={r / to} rings={[{to, from, turn: drift + hour, size: lerp(lerp(1, 0.655, c), 0.94, apart(t)) * (1 - 0.8 * z), lift: 13}]} />;
};

// ---------- the moon ----------
const LIMB = {
  warm: 'radial-gradient(circle closest-side, transparent 45%, rgba(0,0,0,0.05) 70%, rgba(0,0,0,0.13) 90%, rgba(0,0,0,0.26) 100%)',
  cold: 'radial-gradient(circle closest-side, transparent 40%, rgba(0,0,0,0.08) 70%, rgba(0,0,0,0.2) 90%, rgba(0,0,0,0.4) 100%)',
};
const FULL = 795 / 1600;
export const Moon: React.FC<{x?: number; y?: number; r: number; turn: number; cold?: boolean; lift?: number}> = ({x = X, y = Y, r, turn, cold, lift = 0}) => (
  <>
    <Plate photo={photo('moon')} x={x} y={y} w={r / FULL} rings={[{to: FULL, turn, lift}]} ink={cold ? COLD : WARM} />
    <Disc x={x} y={y} r={r + 0.5} color={cold ? LIMB.cold : LIMB.warm} />
  </>
);
/** The first cut, and the second in blue behind it. Side by side they are plainly the same moon. The one that is pressed gives a little. */
export const Moons: React.FC<{t: number}> = ({t}) => {
  const open = E['line.open'];
  const z = ramp(t, E['end.shrink'], E['end.shrink'] + 9, glide);
  if (t < open - 1 || z >= 1) return null;
  const p = apart(t);
  const r = lerp(lerp(lerp(DISC, 393, ramp(t, open + 1, open + 15, glide)), 90, z), 321, p) * (1 - 0.02 * pressed(t, E['twice.press']));
  const turn = -0.16 * (t - open);
  return (
    <>
      {p > 0.002 && <Moon x={X + 267 * p} r={r} turn={turn} cold lift={13 * p} />}
      <Moon x={X - 267 * p} r={r} turn={turn} lift={13 * Math.min(1, 4 * p)} />
    </>
  );
};

/** The clock of the film on the disc. When the wheel has stopped it is the play button, with a cut to play. */
export const Counter: React.FC<{t: number}> = ({t}) => {
  const [bloom, open] = [E['back.bloom'], E['line.open']];
  const r = DISC * (1 - ramp(t, open, open + 6, glide));
  const on = fade(t, bloom - 4, bloom);
  if (on <= 0 || r <= 1) return null;
  const clock = `0:${String(clockAt((grid(t) - bloom) / WIND)).padStart(2, '0')}`;
  const play = fade(t, E['line.say'], E['line.say'] + 5);
  return (
    <>
      <Disc r={r + 39} color={`radial-gradient(circle closest-side, rgba(0,0,0,0.4) ${r}px, transparent)`} opacity={on * Math.min(1, r / 60) * (1 - fade(t, open, open + 5))} />
      <Disc r={r} opacity={on} />
      {r > 6 && t > bloom + 2 && (
        <div style={{position: 'absolute', left: X - 200, top: Y - 45, width: 400, display: 'flex', justifyContent: 'center', transform: `scale(${r / DISC})`, fontFamily: SAY, fontWeight: 500, fontSize: 90, lineHeight: 1, color: C.white, opacity: fade(t, bloom + 2, bloom + 6) * (1 - fade(play, 0, 0.5))}}>
          {[...clock].map((d, i) => <span key={i} style={{width: d === ':' ? 26 : 54, textAlign: 'center'}}>{d}</span>)}
        </div>
      )}
      <Icon r={0.92 * r} opacity={fade(play, 0.5, 1)} />
    </>
  );
};

export const Black: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: C.black, overflow: 'hidden'}}>{children}</AbsoluteFill>;
export {fade};
