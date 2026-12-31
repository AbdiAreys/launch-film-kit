import React from 'react';
import {AbsoluteFill} from 'remotion';
import {flow, go} from '../../../src/engine/flow';
import {lerp, rand, swell} from '../../../src/engine/motion';
import {Ask, C, Ride, Fold, H, Page, TONE, W, X, Y, code, css, mix, over, tone, type Tone} from '../kit';
import {between, mark, put, SEVEN, type P, type Strip} from '../shape';
import {E} from '../timing';
import {Halves, Hem, Label, sunken, TEETH, Tooth, tooth, toothX} from './zip';

// Bars 7 and 8. The seam is the horizon, and the teeth of the zip get up from it and fly. A database migration has a number, and two people have taken the same one.

const sea = (f: number) => flow(f, [[0, Y], [E.dusk + 1, 770, 0.34]]);

/** A goose that flies to the right, from below: ">" with a neck. The same strip as every other, turned round. */
const goose = (x: number, y: number, k: number, beat: number): Strip => {
  const w = Math.sin(beat * 2 * Math.PI), lag = Math.sin((beat - 0.14) * 2 * Math.PI);
  return {x, y, u: 180 - 50 - 20 * w, ul: 104 * k, l: 180 + 50 + 20 * w, ll: 104 * k, w: 25 * k, bu: 0.16 * lag, bl: 0.16 * lag, tip: 0.9, end: 0.9, cut: 0};
};
const Body: React.FC<{x: number; y: number; k: number; grown: number; T: Tone}> = ({x, y, k, grown, T}) => (
  <g transform={`translate(${x} ${y}) scale(${k * grown} ${k})`}><path d="M74 0L56 -7L20 -5L-6 -13L-52 -9L-76 0Z" fill={T[0]} /><path d="M74 0L56 7L20 5L-6 13L-52 9L-76 0Z" fill={T[1]} /></g>
);
/** Where goose `i` of a flock is: first in its own small wedge, then as one arm of the one they all make. */
const place = (i: number, you: boolean): {alone: P; one: P} => {
  const r = Math.ceil(i / 2), s = i % 2 ? -1 : 1;
  return {alone: [(you ? 940 : 760) - 112 * r, (you ? 272 : 562) + s * 49 * r], one: [880 - 116 * i - (you ? 0 : 58), 404 + (you ? -1 : 1) * (you ? 41 * i + 6 : 41 * i + 40)]};
};
const at = (f: number, i: number, you: boolean): P => {
  const {alone, one} = place(i, you), k = go(f, E.skein, 0.3, 0.9 * i + (you ? 0 : 2));
  return [lerp(alone[0], one[0], k), lerp(alone[1], one[1], k)];
};

const Flock: React.FC<{f: number; you: boolean}> = ({f, you}) => {
  const T: Tone = you ? TONE.you : TONE.them, G: Tone = you ? ['#E24A00', '#8F2C00'] : ['#1AA9FF', '#0058AE'];
  return (
    <g filter={over('mid')}>
      {Array.from({length: TEETH}, (_, n) => {
        // every fourth tooth is a goose, the others lie down in the seam
        const i = n % 4 === 2 ? SEVEN - 1 - (n >> 2) : -1, up = you;
        const seam = sea(f), from = tooth(toothX(n, up), seam, up);
        if (i < 0 || i >= SEVEN) { const k = 1 - go(f, E.dusk + 1, 0.4, 3 * rand(n + (you ? 0 : 50))); return k < 0.02 ? null : <Tooth key={n} x={toothX(n, up)} y={seam} up={up} k={k} />; }
        const k = go(f, E.dusk + 6, 0.27, 1.1 * i + (you ? 0 : 2.5));
        const [x, y] = at(f, i, you), g = goose(x, y, 1, f / 16 - 0.13 * i + (you ? 0 : 0.4));
        // a tooth of yours points down and one of theirs up: both turn to the right on their way
        const lying: Strip = you ? {...from, u: 180 - 50 + 90, l: 180 + 50 + 90} : {...from, u: 180 - 50 - 90, l: 180 + 50 - 90};
        return <g key={n}>{k < 0.2 && <Tooth x={from.x} y={seam} up={up} k={1 - k} block={1 - 5 * k} />}<Fold s={between(lying, g, k)} tone={tone([T[1], T[0]], [G[1], G[0]], k)} lines={k > 0.5 ? 2 : 0} fine={0.2} />{k > 0.3 && <Body x={lerp(lying.x, x, k)} y={lerp(lying.y, y, k)} k={1} grown={(k - 0.3) / 0.7} T={G} />}</g>;
      })}
    </g>
  );
};

const Tag: React.FC<{f: number; you: boolean}> = ({f, you}) => {
  const k = go(f, E.same + 2, 0.4, you ? 0 : 7), [x, y] = at(f, 0, you), turn = go(f, E.renumber, 0.4);
  if (k < 0.01) return null;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${x + 96}px, ${y - 41 + (you ? -104 : 104) * go(f, E.skein - 2, 0.3) - (you ? 0 : 34 * swell(f, E.renumber, 3))}px)`, filter: css('mid')}}>
      <div style={{width: 212 * k, height: 82, overflow: 'hidden', clipPath: 'polygon(28px 0, 100% 0, 100% 100%, 28px 100%, 0 50%)', background: `linear-gradient(${TONE.ink[0]} 50%, ${TONE.ink[1]} 50%)`}}>
        <div style={{...code(56, you ? '#FF9A5C' : '#6CCBFF'), position: 'absolute', left: 52, top: 13, display: 'flex'}}>
          <span>004</span>
          <span style={{position: 'relative', width: '1ch', height: 56, overflow: 'hidden'}}>{['2', '3'].map((d, i) => <span key={d} style={{position: 'absolute', left: 0, transform: `translateY(${70 * (i - (you ? 0 : turn))}px)`}}>{d}</span>)}</span>
        </div>
      </div>
    </div>
  );
};

/** The strip that you typed on does it itself: it goes up, knocks the number on, and is the one that all fourteen fly behind. */
const lead = (f: number) => {
  const up = (t: number) => flow(t, [[0, 948], [E.renumber - 5, 562, 0.36], [E.skein, 414, 0.34]]), y = up(f);
  // it comes from the right, with its point against the number, so that nobody loses sight of the number while it changes
  const x = flow(f, [[0, 960], [E.renumber - 10, 1518, 0.34], [E.renumber - 1, 1496, 0.5], [E.skein + 6, 1446, 0.3], [E.wing - 1, 3400, 0.24]]);
  return {x, y: y + 9 * Math.sin(f / 9) * go(f, E.skein + 4, 0.3), k: flow(f, [[0, 1], [E.renumber - 10, 0.61, 0.34], [E.skein + 7, 0.68, 0.3]]), turn: -0.16 * (up(f - 1) - y)};
};

export const Dusk: React.FC<{f: number; bare?: boolean}> = ({f, bare}) => {
  const s = sea(f), cloth = 1 - go(f, E.dusk + 6, 0.3);
  const rim = (v: number, d: number) => (off: number) => `-20 ${v + d * off}L${W + 20} ${v + d * off}`;
  return (
    <AbsoluteFill>
      <Page>
        <rect width={W} height={s} fill={C.you} />
        {/* the sky opens out of the horizon, sheet after sheet, and each is lighter */}
        <clipPath id="sky"><rect x={-100} y={-100} width={W + 200} height={s + 100} /></clipPath>
        <g clipPath="url(#sky)">
          {cloth > 0.01 && <><Halves up sunk={sunken(f)} bend={([x, y]) => [x, y + s - Y]} /><Hem up rim={rim(s, -1)} k={cloth} /></>}
          {[0, 1, 2, 3, 4].map((i) => { const k = go(f, E.dusk + 4, 0.32, 1.6 * i); return <Fold key={i} s={put(mark(0, 0, 1500, 1500, 76), X + 330, s + 60 - (690 - 142 * i) * k, 1, 90)} tone={[mix(C.you, '#FFE0C6', 0.2 + 0.19 * i), mix(C.you, '#FFD2B0', 0.12 + 0.19 * i)]} lines={0} lift="high" />; })}
        </g>
        <clipPath id="sea"><rect x={-100} y={s} width={W + 200} height={H} /></clipPath>
        <rect y={s} width={W} height={H} fill={C.them} />
        <g clipPath="url(#sea)">
          {cloth > 0.01 && <><Halves up={false} sunk={sunken(f)} bend={([x, y]) => [x, y + s - Y]} /><Hem up={false} rim={rim(s, 1)} k={cloth} /></>}
          {[0, 1, 2].map((i) => { const k = go(f, E.dusk + 4, 0.32, 1.6 * i); return <Fold key={i} s={put(mark(0, 0, 1500, 1500, 82), X + 330, s - 30 + (330 - 82 * i) * k, 1, -90)} tone={[mix(C.them, '#003C86', 0.16 + 0.26 * i), mix(C.them, '#003C86', 0.26 + 0.26 * i)]} lines={0} />; })}
          {/* what glints on the water is "=" */}
          {Array.from({length: 26}, (_, i) => { const k = go(f, E.dusk + 12, 0.36, 9 * rand(i + 3)); const y = 24 + 250 * rand(i * 3 + 1) ** 1.3, w = (34 + 0.42 * y) * k; return <g key={i} opacity={0.75} fill="#8FD6FF">{[0, 1].map((q) => <rect key={q} x={W * rand(i * 7 + 2) - w / 2} y={s + y + q * (7 + 0.045 * y)} width={w} height={2.5 + 0.018 * y} />)}</g>; })}
        </g>
        <Flock f={f} you={false} />
        <Flock f={f} you />
      </Page>
      <Label f={f} y={s} />
      <Tag f={f} you /><Tag f={f} you={false} />
      {!bare && <Ride {...lead(f)}><Ask f={f} at={E.dusk + 8} text="we both made migration 42" from={E.dusk + 13} to={E.same + 25} sent={E.renumber - 14} left={[47, 46]} settled={E.renumber} /></Ride>}
    </AbsoluteFill>
  );
};

/** One of them flies past, close to us. It is as large as the frame, and what is behind it is another place. x is the point of its beak. */
export const passing = (f: number) => flow(f, [[0, -900], [E.wing + 2, W + 3600, 0.21]]);
export const Near: React.FC<{f: number}> = ({f}) => {
  const x = passing(f);
  const T: Tone[] = [['#8F2C00', '#4A1400'], ['#E24A00', '#8F2C00'], ['#FF7E36', '#CC4000'], ['#4A2878', '#2A1246'], ['#0070D0', '#00479B'], ['#46BEFF', '#0070D0']];
  return <Page>{T.map((t, i) => <Fold key={i} s={mark(-(x - 330 * i), Y + 40, 1500, 330, 52 - 2 * i)} flip tone={t} lines={7} fine={0.2} lift="far" />).reverse()}</Page>;
};
/** What has already gone past: the part of the frame behind the last of its feathers. */
export const behindNear = (f: number) => { const x = passing(f) - 330 * 5.6; return `polygon(-100px -400px, ${x - 640}px -400px, ${x}px ${Y + 40}px, ${x - 640}px ${H + 400}px, -100px ${H + 400}px)`; };
