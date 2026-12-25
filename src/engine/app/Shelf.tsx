// A very large wheel of result cards with only its top in view. Every place on the wheel is filled by repeating cards around each set, its middle card faces the frame, and the wheel turns 9 steps to the next set.
// Needs its arrival and turn frames, its sets of goods and each good's art component; optional wheel centre y, pick frame for the spotlight on the middle card, and exit frame.

import React from 'react';
import {Icon, Txt, useSkin} from './core';
import {cl, go, land, tint} from './skin';

export type Good = {title: string; line: string; note?: string; score?: number; Art: React.FC<{w: number; h: number}>};

const SPEEDS = [0.88, 1.6, 2.6, 3.75, 5.37, 7.56, 10.47, 14, 17, 17, 14, 10.42, 7.47, 5.32, 3.75, 2.57, 1.6, 0.88] as const;
const SUM = SPEEDS.reduce((a, b) => a + b, 0);
const CUM = SPEEDS.reduce<number[]>((a, b) => {
  a.push((a[a.length - 1] ?? 0) + b);
  return a;
}, [0]);
const STEPS = 9;
const FRAMES = 18;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const spin = (x: number, way: number) => {
  if (x <= 0) return 0;
  if (x >= FRAMES) return way;
  const i = Math.min(FRAMES - 1, Math.floor(x));
  return ((CUM[i] + SPEEDS[i] * (x - i)) / SUM) * way;
};
const speed = (x: number, way: number) => (x >= 0 && x < FRAMES ? (SPEEDS[Math.floor(x)] / SUM) * way : 0);

const Card: React.FC<{g: Good; w: number; h: number; x: number; y: number; phi: number; scale: number; below: number; dim: number; edgeW: number; edgeA: number; edgeAccent: number; blur: number; o: number; z: number}> = ({
  g,
  w,
  h,
  x,
  y,
  phi,
  scale,
  below,
  dim,
  edgeW,
  edgeA,
  edgeAccent,
  blur,
  o,
  z,
}) => {
  const k = useSkin();
  const artH = h * 0.56;
  const rest = h - artH;
  const pad = 20;
  const inner = w - pad * 2;
  const titleY = artH + rest * 0.3;
  const lineY = artH + rest * 0.54;
  const rowY = artH + rest * 0.82;
  const starS = 16;
  const starGap = 2;
  const starsW = 5 * starS + 4 * starGap;
  const score = g.score === undefined ? undefined : cl(g.score, 0, 5);
  const noteX = pad + (score === undefined ? 0 : starsW + 8);
  const noteRoom = w - pad - noteX;
  const Art = g.Art;
  const inkEdge = tint(k.ink, edgeA);
  const edgeCol = edgeAccent <= 0 ? inkEdge : edgeAccent >= 1 ? k.accent : `color-mix(in oklab, ${k.accent} ${(edgeAccent * 100).toFixed(1)}%, ${inkEdge})`;

  return (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        zIndex: z,
        opacity: o,
        transform: `translateY(${below}px) rotate(${phi}deg) scale(${scale})`,
        transformOrigin: '50% 50%',
        filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
      }}
    >
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, borderRadius: k.corner, background: k.panel, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: w, height: artH, overflow: 'hidden'}}>
          <Art w={w} h={artH} />
        </div>
        <Txt x={pad} y={titleY} s={24} c={k.ink} room={inner}>
          {g.title}
        </Txt>
        <Txt x={pad} y={lineY} s={18} c={k.soft} room={inner}>
          {g.line}
        </Txt>
        {score !== undefined &&
          [0, 1, 2, 3, 4].map((i) => {
            const fill = cl((score ?? 0) - i);
            return (
              <div key={i} style={{position: 'absolute', left: pad + i * (starS + starGap), top: rowY - starS + 3, width: starS, height: starS}}>
                <Icon n="star" s={starS} c={tint(k.ink, 0.18)} sw={1.5} />
                {fill > 0 && (
                  <div style={{position: 'absolute', left: 0, top: 0, width: starS * fill, height: starS, overflow: 'hidden'}}>
                    <Icon n="star" s={starS} c={k.accent} sw={1.5} style={{fill: k.accent}} />
                  </div>
                )}
              </div>
            );
          })}
        {g.note && noteRoom > 0 && (
          <Txt x={noteX} y={rowY} s={15} kind="detail" c={k.soft} room={noteRoom}>
            {g.note}
          </Txt>
        )}
        <div style={{position: 'absolute', inset: 0, background: k.ground, opacity: dim}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: k.corner, boxShadow: `inset 0 0 0 ${edgeW}px ${edgeCol}`}} />
      </div>
    </div>
  );
};

/** Cards of results on a very large wheel whose top is in view; it turns to the next set. */
export const Shelf: React.FC<{
  f: number;
  /** Frame from which the cards arrive, from the middle outward. */
  from: number;
  /** Each set has 7 or more goods; the 4th (index 3) is the middle one. */
  sets: readonly (readonly Good[])[];
  /** Frames at which the wheel turns to the next set, over 18 frames. */
  turns: readonly number[];
  cy?: number;
  w?: number;
  h?: number;
  radius?: number;
  step?: number;
  /** Frame from which the middle card grows to 1.12 with an accent edge while the others drop to 35% strength over 8 frames. */
  pick?: number;
  /** Frame from which the shelf rises 80 px and fades out over 7 frames. */
  out?: number;
}> = ({f, from, sets, turns, cy = 410, w = 324, h = 271, radius = 1458, step = 14, pick, out}) => {
  const away = out === undefined ? 0 : go(f, out, out + 7);
  if (away >= 1 || !sets.length) return null;

  const way = STEPS * step;
  let angle = 0;
  let v = 0;
  for (const t of turns) {
    const x = f - t;
    angle += spin(x, way);
    v += speed(x, way);
  }
  const blur = v > 1.2 ? Math.min(15, (v - 0.6) * 1.05) : 0;
  const grow = pick === undefined ? 0 : land(f, pick, pick + 8);
  const drop = pick === undefined ? 0 : go(f, pick, pick + 8);

  const len = sets.length;
  const rot = angle / step;
  const span = 62 / step;
  const first = Math.floor((rot - span - 5) / STEPS) - 1;
  const last = Math.ceil((rot + span + 3) / STEPS) + 1;
  const cards: React.ReactNode[] = [];
  for (let sec = first; sec <= last; sec++) {
    const set = sets[((sec % len) + len) % len];
    if (!set || !set.length) continue;
    for (let p = 0; p < STEPS; p++) {
      const g = set[p % set.length];
      if (!g) continue;
      const theta = (sec * STEPS + p - 3) * step - angle;
      if (Math.abs(theta) > 62) continue;
      const delay = Math.abs(p - 3) * 2;
      const a = land(f, from + delay, from + delay + 10);
      if (a <= 0) continue;
      const phi = theta * (0.7 + 0.3 * a);
      const rad = (phi * Math.PI) / 180;
      const d = Math.abs(theta) / step;
      const size = d <= 1 ? mix(1, 0.945, d) : d <= 2 ? mix(0.945, 0.895, d - 1) : 0.895;
      const dim = d <= 0 ? 0 : d <= 1 ? 0.2 * d : Math.min(0.62, 0.2 + 0.16 * (d - 1));
      const middle = cl(1 - d);
      cards.push(
        <Card
          key={`${sec}-${p}`}
          g={g}
          w={w}
          h={h}
          x={960 + radius * Math.sin(rad)}
          y={cy + radius - radius * Math.cos(rad)}
          phi={phi}
          scale={size * mix(0.8, 1, a) * mix(1, 1.12, grow * middle)}
          below={40 * (1 - a)}
          dim={dim}
          edgeW={1.4 + 1.2 * middle}
          edgeA={0.13 + 0.79 * middle}
          edgeAccent={grow * middle}
          blur={blur}
          o={a * mix(1, 0.35, drop * (1 - middle))}
          z={2000 - Math.round(d * 100)}
        />,
      );
    }
  }

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', opacity: 1 - away, transform: `translateY(${-80 * away}px)`}}>
      {cards}
    </div>
  );
};
