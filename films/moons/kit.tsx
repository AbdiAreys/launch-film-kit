import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {fontFacts} from '../../src/engine/fonts';
import {clamp01, grid, lerp, pulse, ramp} from '../../src/engine/motion';
import {Plate} from '../../src/engine/Plate';
import {BLUSH, C, FLOOD, H, RED, SAY, W, X, Y, photo} from './theme';
import {E, G, WIND, clockAt, wound} from './timing';

// The things this film is made of. All of them take `t`, the frame of the film, because most of them live longer than one shot.

/** Starts and stops softly, with all its speed in the middle: things that belong to the frame and move in it. */
export const glide = (x: number) => x * x * x * (x * (6 * x - 15) + 10);
/** Arrives fast and settles; the larger `p`, the harder it lands. */
export const land = (p: number) => (x: number) => 1 - (1 - x) ** p;
/** Leaves from rest and is gone. */
export const go = (p: number) => (x: number) => x ** p;
const fade = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
/** A press: 1 on its frame, gone two frames either side. */
export const pressed = (t: number, at: number, width = 1.6) => Math.exp(-(((t - at) / width) ** 2));
/** Gets going, flies, and stops dead: for everything that has to land on a beat. */
export const strike = wound;

// ---------- small things ----------
/** Words with their first line on `y`: from the left edge x, to the right edge x, or round x. */
export const Say: React.FC<{x: number; y: number; size: number; color?: string; from?: 'left' | 'right' | 'center'; opacity?: number; children: React.ReactNode}> = ({x, y, size, color = C.ink, from = 'left', opacity = 1, children}) => {
  const base = fontFacts(SAY)?.base ?? 0.1;
  const side = from === 'left' ? {left: x} : from === 'right' ? {right: W - x} : {left: x - 300, width: 600, justifyContent: 'center'};
  return <div style={{position: 'absolute', ...side, top: y - size * (1 - base), display: 'flex', whiteSpace: 'pre', fontFamily: SAY, fontWeight: 500, fontSize: size, lineHeight: 1, color, opacity}}>{children}</div>;
};
export const Caret: React.FC<{h: number}> = ({h}) => <span style={{alignSelf: 'center', width: 4, height: h, marginLeft: 3, marginRight: -7, background: C.wine}} />;

export const Disc: React.FC<{r: number; color?: string; opacity?: number; x?: number; y?: number}> = ({r, color = C.cherry, opacity = 1, x = X, y = Y}) => (r > 0 && opacity > 0 ? <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, opacity}} /> : null);

/** The wine that rises behind the control and floods the frame: lit from above, so that it is a thing and not a fill. */
export const Flood: React.FC<{r: number}> = ({r}) => {
  const l = 1.04 * Math.min(r, 630);
  return <Disc r={r} color={`linear-gradient(161deg, ${FLOOD[0]} calc(50% - ${l}px), ${FLOOD[1]} calc(50% + ${l}px))`} />;
};

/** The ring that runs out from the button when it is pressed. */
export const Ripple: React.FC<{t: number; at: number; r: number}> = ({t, at, r}) => {
  const w = t - at;
  return w > 0 && w < 9 ? <div style={{position: 'absolute', left: X - r - 24 * w, top: Y - r - 24 * w, width: 2 * r + 48 * w, height: 2 * r + 48 * w, borderRadius: '50%', boxShadow: `inset 0 0 0 4px ${C.white}`, opacity: 0.55 * (1 - w / 9)}} /> : null;
};

/** The length of the film as a ring of light round the control, with a dot going round it. */
export const Hours: React.FC<{turn: number; opacity: number}> = ({turn, opacity}) =>
  opacity > 0 ? (
    <svg width={1080} height={1080} viewBox="-540 -540 1080 1080" style={{position: 'absolute', left: X - 540, top: 0, opacity}}>
      <circle r={477} fill="none" stroke="#FF9DB1" strokeOpacity={0.55} strokeWidth={2} />
      {Array.from({length: 60}, (_, i) => <circle key={i} cx={498} r={i % 5 ? 1.7 : 2.9} fill={C.white} opacity={i % 5 ? 0.4 : 0.8} transform={`rotate(${i * 6})`} />)}
      <circle cx={477} r={12} fill={C.cherry} transform={`rotate(${turn})`} />
    </svg>
  ) : null;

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
export const Strip: React.FC<{w: number; h: number; round?: number; shade?: number; children?: React.ReactNode}> = ({w, h, round = 60, shade = 1, children}) => (
  <>
    <div style={{position: 'absolute', left: X - w / 2, top: Y - h / 2, width: w, height: h, borderRadius: Math.min(round, h / 2), background: C.cream, boxShadow: `6px 33px 70px rgba(0,0,0,${0.62 * shade}), inset 0 0 0 2px rgba(255,255,255,0.5)`}} />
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
// How each family is shown on a card: how much smaller, and the radius of the button on the pictures that have none of their own. The sky's is 126 and the prints' 111, and a wheel shows more of itself.
const SHOWN: Record<string, {k: number; disc?: number}> = {sky: {k: 111 / 126}, night: {k: 1}, wheel: {k: 0.38, disc: 82}, waltz: {k: 0.212, disc: 54}, score: {k: 0.56, disc: 70}};
/** Any picture of the film as a card, with its disc in the middle. */
export const Card: React.FC<{name: string; x: number; y: number; size?: number; turn?: number; dim?: number; shade?: number; label?: string; labelled?: number}> = ({name, x, y, size = 1, turn = 0, dim = 0, shade = 0.55, label, labelled = 1}) => {
  const [w, h] = CARD;
  const p = photo(name);
  if (!p?.width || !p.height) return null;
  const {k, disc} = SHOWN[name.split('-')[0]] ?? {k: 1};
  const [iw, ih] = [p.width * k, p.height * k];
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${turn}deg) scale(${size})`, borderRadius: 18, overflow: 'visible', boxShadow: `9px 24px 45px rgba(0,0,0,${shade})`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 18, overflow: 'hidden', background: name === 'moon' || name === 'heart' ? C.wine : C.black}}>
        {name === 'moon' ? <Moon x={w / 2} y={h / 2} r={132} turn={0} pink /> : name === 'heart' ? <Heart x={w / 2} y={h / 2} size={0.4} /> : <Img src={staticFile(p.file)} style={{position: 'absolute', left: (w - iw) / 2, top: (h - ih) / 2, width: iw, height: ih, maxWidth: 'none', clipPath: name === 'waltz' ? `circle(${iw * WALTZ.to}px)` : undefined}} />}
        {disc && <Disc x={w / 2} y={h / 2} r={disc} />}
        {name === 'heart' && <Disc x={w / 2} y={h / 2} r={44} />}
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

/** Round pictures of four centuries. They swap in place, and one slow turn runs through all of them. */
const SKIES = ['sky-camellia', 'sky-cellarius', 'sky-lotus', 'sky-peony'];
export const Sky: React.FC<{t: number}> = ({t}) => {
  const i = SKIES.reduce((n, _, k) => (grid(t) >= E[`back.sky.${k}`] ? k : n), 0);
  return <Plate photo={photo(SKIES[i])} x={X} y={Y} w={2280} turn={0.12 * Math.max(0, t - E['back.sky.0']) ** 1.45} />;
};

// ---------- the wheel ----------
// Each ring: the picture, the radii it has there as shares of the picture's width, the radius it gets here, how far it turns, and how late. The big ones lead.
export const RINGS = [
  {plate: 'wheel-dragon', from: 783 / 1840, to: 912 / 1840, r: 1116, turns: 60, late: 0},
  {plate: 'wheel-sun', from: 664 / 1826, to: 905 / 1826, r: 969, turns: 125, late: 1.2},
  {plate: 'wheel-venus', from: 345 / 1800, to: 884 / 1800, r: 723, turns: 215, late: 2.4},
  {plate: 'wheel-sun', from: 372 / 1826, to: 662 / 1826, r: 384, turns: 330, late: 3.6},
  {plate: 'wheel-sun', from: 0, to: 374 / 1826, r: 222, turns: 520, late: 4.8},
] as const;
export const DISC = 126; // the radius of the button from the click to the moon
export const stopped = E['line.stop'];
/** Beats since a frame of the film, pushed on each one: everything that goes on turning turns by this. */
export const beats = (t: number, from: number) => pulse((t - from) / G.beat);
const creep = (t: number) => 2.5 * beats(t, stopped);
export const Wheel: React.FC<{t: number}> = ({t}) => {
  const e = wound((t - E['back.bloom']) / WIND);
  const send = E['move.send'];
  return (
    <>
      {RINGS.map(({plate, from, to, r, turns}, i) => {
        // the small ones come out first and push the big ones ahead of them
        const out = E['back.bloom'] + (4 - i) * 1.1;
        const grow = ramp(t, out, out + 15, land(3));
        if (grow <= 0 || (i === 1 && t > send)) return null;
        const away = ramp(t, send, E['move.lock'] - 1 + (i > 2 ? 0 : i / 2), strike);
        const flies = i < 3 ? away : 0; // the outer rings fly past us, the inner two sink behind the button
        if (flies >= 1 || (i > 2 && away >= 1)) return null;
        const size = lerp((DISC * 0.9) / r, 1, grow) * (1 + (flies * flies * 2208) / r) * lerp(1, i > 2 ? (DISC * 0.9) / r : 1, away);
        return <Plate key={i} photo={photo(plate)} x={X} y={Y} w={r / to} rings={[{to, from, turn: -turns * (1 - e) + 24 * flies + creep(t) * (i % 2 ? -1 : 1), size, lift: 13 * grow * (1 - flies)}]} />;
      })}
    </>
  );
};

/** How far the second cut stands from the first, 0 to 1. */
export const apart = (t: number) => ramp(t, E['twice.split.0'], E['twice.split.0'] + 15, land(3)) * (1 - ramp(t, E['twice.merge'], E['twice.one'], strike));

/** The ring of numbers stays when the others have flown. It turns round the dance and the song, makes room for the heart, and comes back to close round the moon. It opens when there are two of them:
 * each beat moves it on, each cut by an hour, and choosing one takes both back. */
export const Band: React.FC<{t: number}> = ({t}) => {
  const {plate, from, to, r} = RINGS[1];
  const {'move.send': send, 'song.halves': halves, 'pink.part': part, 'end.shut': shut, 'twice.split.0': s0, 'twice.split.1': s1, 'twice.merge': merge} = E;
  if (t <= send) return null;
  const z = ramp(t, shut - 1, shut + 9, land(3));
  const out = ramp(t, halves - 1, halves + 13, land(2));
  const c = ramp(t, part, part + 16, land(3));
  if (z >= 1 || (out >= 1 && c <= 0)) return null;
  const hour = 15 * (ramp(t, s0, s0 + 7, land(3)) + ramp(t, s1, s1 + 7, land(3)) - 2 * ramp(t, merge, E['twice.one'], strike));
  const drift = -creep(t) - 5 * beats(t, send) - 60 * z * z;
  const size = c > 0 ? lerp(lerp(1.7, 0.655, c), 0.94, apart(t)) : 1 + 0.7 * out;
  return <Plate photo={photo(plate)} x={X} y={Y} w={r / to} rings={[{to, from, turn: drift + hour, size: size * (1 - 0.8 * z), lift: 13}]} />;
};

/** The carved peonies that were in the burst, now the table the dance and the song are laid on. It comes out of the button before them and goes back in after them. */
export const Table: React.FC<{t: number}> = ({t}) => {
  const {'move.send': send, 'move.lock': lock, 'song.halves': halves} = E;
  const k = ramp(t, send, lock, strike) * (1 - ramp(t, halves - 1, halves + 11, land(2.5)));
  return k > 0 ? <Plate photo={photo('sky-peony')} x={X} y={Y} w={(722 * 2280) / 894} rings={[{to: 893 / 2280, turn: 5 * beats(t, send), size: lerp((DISC * 0.85) / 722, 1, k)}]} /> : null;
};

// ---------- the dance ----------
/** The disc of 1893. `to` is its paper as a share of the picture's width, `r` its radius here. */
export const WALTZ = {to: (1416 * 0.76) / 2160, r: 513, drawings: 13};
const STEP = 360 / WALTZ.drawings;
/** From one round thing to the next when both roll through the frame, rim against rim. */
const GAP = 1040;
const rolled = (t: number) => ramp(t, E['song.roll'] - 1, E['song.dock'], strike);
const DEG = 180 / Math.PI;
/** It spins up from behind the button and is caught on the beat. From then on it goes on by one couple on every beat, so that whichever place you look at takes the next step of the waltz. It turns and never jumps: a drawing that is
 * swapped for the next one every other frame stutters beside everything else in the frame. */
export const Waltz: React.FC<{t: number}> = ({t}) => {
  const {'move.send': send, 'move.lock': lock, 'song.roll': roll} = E;
  if (t < send + 2 || t >= E['song.dock']) return null;
  const grow = ramp(t, send + 2, lock, strike);
  const e = rolled(t);
  const turn = t < lock ? -240 * (1 - ramp(t, send, lock, strike)) : STEP * beats(Math.min(t, roll), lock);
  return <Plate photo={photo('waltz')} x={X - GAP * e} y={Y} w={WALTZ.r / WALTZ.to} rings={[{to: WALTZ.to, turn: turn - ((GAP * e) / WALTZ.r) * DEG, size: lerp((DISC * 0.9) / WALTZ.r, 1, grow), lift: 13}]} />;
};

// ---------- the song ----------
const SONG = 1080; // the width of its picture, and here
/** The love song that is written as a circle. Its rings turn, and a hand reads it: the notes it has just passed are still lit. */
export const Score: React.FC<{t: number}> = ({t}) => {
  const {'song.roll': roll, 'song.dock': dock, 'song.halves': halves} = E;
  const away = ramp(t, halves - 1, halves + 11, land(2.5));
  if (t < roll - 1 || away >= 1) return null;
  const e = rolled(t);
  const x = X + GAP * (1 - e);
  const lean = ((GAP * (1 - e)) / 516) * DEG;
  const play = 16 * beats(t, dock);
  const size = lerp(1, (DISC * 0.9) / 516, away);
  const hand = -90 + 45 * pulse((t - dock) / (G.beat / 2)); // round in four beats, a push on every half
  const lit = fade(t, dock, dock + 4) * (1 - fade(t, halves - 6, halves));
  return (
    <div style={{position: 'absolute', inset: 0, isolation: 'isolate'}}>
      <Plate photo={photo('score')} x={x} y={Y} w={SONG} rings={[
        {to: 516 / SONG, from: 296 / SONG, turn: lean - 0.42 * play - 50 * away, size, lift: 13},
        {to: 297 / SONG, from: 186 / SONG, turn: lean + 0.95 * play + 40 * away, size, lift: 5},
        {to: 187 / SONG, turn: lean - 0.42 * play, size, lift: 4},
      ]} />
      {lit > 0 && (
        <>
          {/* light, not a layer: only what is darker than it takes it, so the notes turn red and the paper stays paper */}
          <div style={{position: 'absolute', left: X - 515, top: Y - 515, width: 1030, height: 1030, borderRadius: '50%', mixBlendMode: 'lighten', opacity: lit, background: `conic-gradient(from ${hand + 90}deg, transparent 0deg, transparent 210deg, ${C.cherry} 358deg, transparent 360deg)`}} />
          <svg width={1080} height={1080} viewBox="-540 -540 1080 1080" style={{position: 'absolute', left: X - 540, top: 0, opacity: lit}}>
            <g transform={`rotate(${hand})`}><line x1={DISC} x2={516} y1={0} y2={0} stroke={C.cherry} strokeWidth={4} /><circle cx={516} r={13} fill={C.cherry} /></g>
          </svg>
        </>
      )}
    </div>
  );
};

const PAGE = 1.6; // how much larger the heart's picture is than the page it is written on
/** The line the heart is cut along: one half, in pixels of that page, measured from its middle. The other half is the same line the other way round. */
const LINE = [[0, -318], [22, -392], [94, -441], [187, -441], [311, -441], [386, -340], [386, -206], [386, 114], [210, 274], [0, 442]] as const;
const half = (side: number, w: number, h: number) => {
  const [first, ...rest] = LINE.map(([a, b]) => `${w / 2 + side * a} ${h / 2 + b}`);
  return `path("M${first}C${rest.join(' ')}Z")`;
};
/** The love song that is written as a heart, in two halves. `open` is how far each one stands from the middle, in pixels, and `lean` how far it is turned away. */
export const Heart: React.FC<{x?: number; y?: number; size?: number; open?: number; lean?: number}> = ({x = X, y = Y, size = 1.13, open = 0, lean = 0}) => {
  const p = photo('heart');
  if (!p?.width || !p.height) return null;
  const [w, h] = [p.width / PAGE, p.height / PAGE];
  // closed, the halves lie a hair over each other, so that no line of ground shows between them
  return (
    <>
      {[-1, 1].map((side) => (
        <div key={side} style={{position: 'absolute', left: x + side * (open - 0.4) - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${size}) rotate(${side * lean}deg)`, filter: open > 0 ? 'drop-shadow(0 9px 14px rgba(0,0,0,0.5))' : undefined}}>
          <div style={{position: 'absolute', inset: 0, clipPath: half(side, w, h)}}>
            <Img src={staticFile(p.file)} style={{position: 'absolute', width: w, height: h, maxWidth: 'none'}} />
          </div>
        </div>
      ))}
    </>
  );
};
/** A heart: a beat on every beat of the music and a softer one after it, from the moment it is whole until it opens. */
export const throb = (t: number) => ['song.throb', 'pink.throb.0', 'pink.throb.1'].reduce((sum, at) => sum + pressed(t, E[at], 2) + 0.45 * pressed(t, E[at] + 6, 2), 0);
export const Halves: React.FC<{t: number}> = ({t}) => {
  const {'song.halves': halves, 'song.meet': meet, 'pink.part': part} = E;
  if (t < halves || t >= part + 15) return null;
  const far = (1 - ramp(t, halves, meet, strike)) + 1.3 * ramp(t, part - 1, part + 15, land(2));
  return <Heart size={1.13 * (1 + 0.035 * throb(t))} open={1420 * far} lean={24 * Math.min(1, far)} />;
};

// ---------- the moon ----------
const LIMB = {
  red: 'radial-gradient(circle closest-side, transparent 45%, rgba(0,0,0,0.05) 70%, rgba(0,0,0,0.13) 90%, rgba(0,0,0,0.26) 100%)',
  pink: 'radial-gradient(circle closest-side, transparent 45%, rgba(70,0,30,0.05) 70%, rgba(70,0,30,0.15) 90%, rgba(70,0,30,0.32) 100%)',
};
const FULL = 795 / 1600;
export const Moon: React.FC<{x?: number; y?: number; r: number; turn: number; pink?: boolean; lift?: number}> = ({x = X, y = Y, r, turn, pink, lift = 0}) => (
  <>
    <Plate photo={photo('moon')} x={x} y={y} w={r / FULL} rings={[{to: FULL, turn, lift}]} ink={pink ? BLUSH : RED} />
    <Disc x={x} y={y} r={r + 0.5} color={pink ? LIMB.pink : LIMB.red} />
  </>
);
/** The moon at the end, as a share of what it was: it makes room for the pictures, beats while they go round, holds its breath while they are drawn in, and stands in its own light. There it never quite stops growing. */
const size = (t: number) => {
  const {'end.shut': shut, 'end.home': home, 'end.dawn': dawn, 'end.gem': gem} = E;
  if (t < shut - 1) return 1;
  const near = (((t + G.beat / 2) % G.beat) + G.beat) % G.beat - G.beat / 2; // frames to the nearest beat
  const beat = t > shut + G.beat / 2 && t < home + G.beat / 2 ? 0.035 * pressed(near, 0, 2.4) : 0;
  const lit = lerp(RIM, RIM + 30, ramp(t, dawn, gem + 4 * G.beat, land(1.6)));
  return lerp(lerp(lerp(393, 300, ramp(t, shut - 1, shut + 9, land(3))) * (1 + beat), 262, ramp(t, home, dawn - 1, glide)), lit, ramp(t, dawn - 1, dawn + 6, land(3))) / 393;
};
/** The radius of the moon that was picked, for what stands round it. */
export const limb = (t: number) => 393 * size(t);

/** The first cut, and the second in pink behind it. Side by side they are plainly the same moon. The one that is pressed gives a little. */
export const Moons: React.FC<{t: number}> = ({t}) => {
  const part = E['pink.part'];
  if (t < part - 1) return null;
  const p = apart(t);
  const r = lerp(lerp(DISC, 393, ramp(t, part - 1, part + 14, land(3))), 321, p) * (1 - 0.03 * pressed(t, E['twice.press'])) * size(t);
  const turn = -3 * beats(t, part);
  return (
    <>
      {p > 0.002 && <Moon x={X + 267 * p} r={r} turn={turn} pink lift={13 * p} />}
      <Moon x={X - 267 * p} r={r} turn={turn} lift={13 * Math.max(Math.min(1, 4 * p), ramp(t, E['end.shut'], E['end.shut'] + 9) * (t < E['end.dawn'] ? 1 : 0))} />
    </>
  );
};

/** The clock of the film on the disc. When the wheel has stopped it is the play button, with a cut to play. It gives when something is sent, and beats with the heart. */
export const Counter: React.FC<{t: number}> = ({t}) => {
  const [bloom, part] = [E['back.bloom'], E['pink.part']];
  const r = DISC * (1 - ramp(t, part, part + 6, glide)) * (1 - 0.1 * (pressed(t, E['move.send']) + pressed(t, E['song.roll'])) + 0.09 * throb(t));
  const on = fade(t, bloom - 4, bloom);
  if (on <= 0 || r <= 1) return null;
  const clock = `0:${String(clockAt((grid(t) - bloom) / WIND)).padStart(2, '0')}`;
  const play = fade(t, E['line.say'], E['line.say'] + 5);
  return (
    <>
      <Disc r={r + 39} color={`radial-gradient(circle closest-side, rgba(0,0,0,0.4) ${r}px, transparent)`} opacity={on * Math.min(1, r / 60) * (1 - fade(t, part, part + 5))} />
      <Disc r={r} opacity={on} />
      {r > 6 && t > bloom + 2 && play < 0.5 && (
        <div style={{position: 'absolute', left: X - 200, top: Y - 45, width: 400, display: 'flex', justifyContent: 'center', transform: `scale(${r / DISC})`, fontFamily: SAY, fontWeight: 500, fontSize: 90, lineHeight: 1, color: C.white, opacity: fade(t, bloom + 2, bloom + 6) * (1 - fade(play, 0, 0.5))}}>
          {[...clock].map((d, i) => <span key={i} style={{width: d === ':' ? 26 : 54, textAlign: 'center'}}>{d}</span>)}
        </div>
      )}
      <Icon r={0.92 * r} opacity={fade(play, 0.5, 1)} />
    </>
  );
};

// ---------- the light ----------
/** The radius of the dark moon in the painting of the eclipse, as it was prepared for this film: the moon that was picked covers it exactly. */
export const RIM = 324;
/** A picture of light on the middle of the frame, or at x, y: it only ever adds. */
const Shine: React.FC<{name: string; x?: number; y?: number; size: number; turn?: number; flip?: boolean; opacity: number}> = ({name, x = X, y = Y, size: k, turn = 0, flip, opacity}) => {
  const p = photo(name);
  if (!p?.width || !p.height || opacity <= 0) return null;
  return <Img src={staticFile(p.file)} style={{position: 'absolute', left: x - p.width / 2, top: y - p.height / 2, width: p.width, height: p.height, maxWidth: 'none', opacity, mixBlendMode: 'screen', transform: `rotate(${turn}deg) scale(${flip ? -k : k}, ${k})`}} />;
};
/** A wave of light that runs out through the painted sky from the edge of the moon, one for every beat. It lights the paint and lays nothing over it. */
const Wave: React.FC<{age: number; from: number; strong: number}> = ({age, from, strong}) => {
  const [r, a] = [from + 40 + 58 * age, strong * (1 - age / 20) ** 1.4];
  return age < 0 || age >= 20 ? null : <div style={{position: 'absolute', inset: 0, mixBlendMode: 'color-dodge', background: `radial-gradient(circle at ${X}px ${Y}px, transparent ${Math.max(0, r - 300)}px, rgba(178,140,158,${0.6 * a}) ${r - 110}px, rgba(178,140,158,${a}) ${r}px, rgba(178,140,158,${0.45 * a}) ${r + 80}px, transparent ${r + 210}px)`}} />;
};
/** The eclipse: the painter's sky opens from the edge of the moon outwards, and the rays that were in it go round it in two directions, leap on every beat and reach further all the time. */
export const Corona: React.FC<{t: number}> = ({t}) => {
  const {'end.dawn': dawn, 'end.gem': gem} = E;
  if (t < dawn) return null;
  const p = photo('eclipse');
  if (!p?.width || !p.height) return null;
  const k = limb(t) / RIM;
  const open = lerp(300, 1500, ramp(t, dawn - 2, dawn + 10, land(2)));
  const hit = (at: number, long: number) => (t < at ? 0 : Math.exp(-(t - at) / long)); // light goes on at once and dies away
  const beat = Math.min(gem, dawn + G.beat * Math.floor((t - dawn) / G.beat)); // the last beat there was: after the last chord there are none
  const leap = 0.2 * hit(beat, 6);
  const flare = 0.55 * hit(dawn, 9) + 0.5 * hit(gem, 11);
  const on = t - dawn;
  const late = Math.max(0, t - gem); // it goes on growing while the last chord rings
  return (
    <div style={{position: 'absolute', inset: 0, isolation: 'isolate', background: C.black}}>
      <div style={{position: 'absolute', inset: 0, maskImage: `radial-gradient(circle at ${X}px ${Y}px, #000 ${open - 230}px, transparent ${open}px)`}}>
        <Img src={staticFile(p.file)} style={{position: 'absolute', left: X - p.width / 2, top: Y - p.height / 2, width: p.width, height: p.height, maxWidth: 'none', transform: `scale(${k})`, filter: `brightness(${1 + 0.9 * flare + 0.7 * leap + 0.32 * ramp(t, gem, G.total, (x) => x)})`}} />
        <Shine name="corona" size={k * (1 + 0.0014 * on + 0.0016 * late + 0.5 * leap + 0.16 * flare)} turn={0.3 * on} opacity={Math.min(1, 0.72 + flare + leap)} />
        <Shine name="corona" flip size={k * (1.12 + 0.0032 * on + 0.0034 * late + leap + 0.3 * flare)} turn={-0.42 * on} opacity={Math.min(1, 0.5 + flare + 1.6 * leap)} />
        {[beat, beat - G.beat].filter((at) => at >= dawn).map((at) => <Wave key={at} age={t - at} from={limb(t)} strong={at === dawn || at === gem ? 0.8 : 0.5} />)}
      </div>
    </div>
  );
};
/** The sun, as it comes round the edge of the moon on the last chord. */
export const Gem: React.FC<{t: number}> = ({t}) => {
  const {'end.gem': gem} = E;
  if (t < gem - 1) return null;
  const on = t - gem;
  const k = limb(t) / RIM;
  const [flash, grow] = [Math.exp(-Math.max(0, on) / 7), ramp(t, gem - 1, gem + 4, land(2))];
  const [x, y] = [X + 240 * k, Y - 218 * k];
  return (
    <div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', isolation: 'isolate'}}>
      <Shine name="diamond" x={x} y={y} size={k * grow * (0.8 + 0.013 * on + 0.8 * flash)} turn={0.25 * on} opacity={1} />
      <Shine name="diamond" x={x} y={y} size={k * grow * (0.55 + 0.014 * on + 1.2 * flash)} turn={40 - 0.35 * on} opacity={0.85} />
    </div>
  );
};

export const Black: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: C.black, overflow: 'hidden'}}>{children}</AbsoluteFill>;
export {fade};
