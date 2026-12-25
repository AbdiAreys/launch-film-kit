import React from 'react';
import {Icon, Paint, Txt, useSkin} from '../../../src/engine/app/core';
import {cl, land, tint} from '../../../src/engine/app/skin';
import {rand} from '../../../src/engine/motion';
import {contour, height, PAST} from '../land';
import {Shot, type BirdId} from '../product';

// The map of the wood, laid out at 1920 by 1080 wherever it is used.

const LEVELS = Array.from({length: 15}, (_, i) => 0.06 + i * 0.105);
const LINES = LEVELS.map((l) => contour(l));
const PATHS = LINES.map((segs) => segs.map(([a, b, c, d]) => `M${(a * 1920).toFixed(1)} ${(b * 1080).toFixed(1)}L${(c * 1920).toFixed(1)} ${(d * 1080).toFixed(1)}`).join(''));
const WATER = 0.02;
const POND = contour(WATER).map(([a, b, c, d]) => `M${(a * 1920).toFixed(1)} ${(b * 1080).toFixed(1)}L${(c * 1920).toFixed(1)} ${(d * 1080).toFixed(1)}`).join('');
/** The recorders: number, and where. */
export const EARS = [[340, 250], [700, 180], [1010, 330], [1490, 210], [1290, 520], [930, 700], [560, 560], [240, 800], [1640, 770]] as const;
/** Who was heard where, and by which recorders. */
export const SEEN: readonly {id: BirdId; x: number; y: number; by: readonly number[]; at: string}[] = [
  {id: 'screech', x: 1420, y: 700, by: [4, 8, 5], at: '22:40'},
  {id: 'barredowl', x: 1180, y: 300, by: [2, 3, 4], at: '04:06'},
  {id: 'thrush', x: 780, y: 480, by: [2, 5, 6], at: '05:12'},
  {id: 'whip', x: 480, y: 350, by: [0, 1, 6], at: '05:31'},
];

const [LEFT, TOP, WIDE, HIGH] = [-PAST * 1920, -PAST * 1080, (1 + 2 * PAST) * 1920, (1 + 2 * PAST) * 1080];
let painted: HTMLCanvasElement | null = null;
/** The land itself, painted once: light from the north west, water, and every tree that stands there. */
const relief = () => {
  if (painted) return painted;
  const c = document.createElement('canvas');
  c.width = Math.round(WIDE);
  c.height = Math.round(HIGH);
  const g = c.getContext('2d')!;
  const [w, h] = [Math.round(WIDE / 6), Math.round(HIGH / 6)];
  const s = document.createElement('canvas');
  s.width = w;
  s.height = h;
  const q = s.getContext('2d')!;
  const d = q.createImageData(w, h);
  const at = (x: number, y: number) => height((LEFT + (x / w) * WIDE) / 1920, (TOP + (y / h) * HIGH) / 1080);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const v = at(x, y);
      const light = cl(0.42 + (at(x + 1, y + 1) - v) * -22);
      const i = (y * w + x) * 4;
      const wet = v < WATER;
      const m = wet ? 0.5 : cl(0.1 + light * 0.62 + v * 0.14);
      d.data.set(wet ? [16, 52, 50, 255] : [9 + 26 * m, 17 + 52 * m, 16 + 45 * m, 255], i);
    }
  }
  q.putImageData(d, 0, 0);
  g.drawImage(s, 0, 0, c.width, c.height);
  // trees, thick on the slopes and none in the water
  for (let i = 0; i < 15000; i++) {
    const [x, y] = [rand(i * 3 + 1) * c.width, rand(i * 3 + 2) * c.height];
    const v = height((LEFT + x) / 1920, (TOP + y) / 1080);
    const patch = Math.sin(x * 0.006 + 2) * Math.sin(y * 0.008) + 0.5 * Math.sin(x * 0.019 + y * 0.013);
    if (v < WATER + 0.05 || patch < -0.1 + 0.5 * rand(i * 3)) continue;
    const r = 4 + 6 * rand(i * 7 + 5) ** 2;
    // a pine from above: a ragged star, darker on the side away from the light
    const star = (size: number, dx: number, dy: number) => {
      g.beginPath();
      for (let n = 0; n < 14; n++) {
        const [a, q] = [(n / 14) * Math.PI * 2 + rand(i) * 6, size * (n % 2 ? 0.52 : 0.85 + 0.3 * rand(i * 14 + n))];
        g.lineTo(x + dx + Math.cos(a) * q, y + dy + Math.sin(a) * q);
      }
      g.fill();
    };
    g.fillStyle = 'rgba(2,7,6,.6)';
    star(r * 1.05, r * 0.7, r * 0.8);
    const lit = rand(i + 9);
    g.fillStyle = `rgb(${22 + 14 * lit},${50 + 24 * lit},${43 + 18 * lit})`;
    star(r, 0, 0);
    g.fillStyle = `rgba(${62 + 30 * lit},${112 + 34 * lit},${92 + 26 * lit},.7)`;
    star(r * 0.56, -r * 0.2, -r * 0.22);
  }
  painted = c;
  return c;
};

/** Where a point of the map is on screen when the map is tipped back and turned, and how much nearer or farther it is than the middle. */
export const seen = (x: number, y: number, tip: number, turn: number, near: number, drop: number, close = 1): readonly [number, number, number] => {
  const [t, r] = [(tip * Math.PI) / 180, (turn * Math.PI) / 180];
  const [a, b] = [x - 960, y - 540];
  const [px, py] = [(a * Math.cos(r) - b * Math.sin(r)) * near, (a * Math.sin(r) + b * Math.cos(r)) * near];
  // a point that would lie behind the camera is kept just in front of it
  const s = 1700 / Math.max(close, 1700 - py * Math.sin(t));
  return [960 + px * s, 367 + (540 + py * Math.cos(t) + drop - 367) * s, s];
};

export const Ground: React.FC<{f: number; from: readonly number[]; draw?: number}> = ({f, from, draw = 1}) => {
  const k = useSkin();
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: k.panel}}>
      <div style={{position: 'absolute', left: LEFT, top: TOP}}><Paint w={Math.round(WIDE)} h={Math.round(HIGH)} draw={(g) => g.drawImage(relief(), 0, 0)} /></div>
      <svg width="1920" height="1080" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {PATHS.map((d, i) => <path key={i} d={d} fill="none" stroke={tint(k.good, i % 4 === 0 ? 0.62 : 0.26)} strokeWidth={i % 4 === 0 ? 1.9 : 1.2} opacity={cl(draw * 2.4 - i * 0.09)} />)}
        <path d={POND} fill="none" stroke={k.good} strokeWidth="3" opacity={draw} />
        {SEEN.map((s, i) => {
          const p = f - from[i];
          return p <= 0 ? null : (
            <g key={i}>
              {[0, 7, 14].map((lag) => {
                const q = cl((p - lag) / 26);
                return q > 0 && q < 1 ? <circle key={lag} cx={s.x} cy={s.y} r={30 + 330 * (1 - (1 - q) ** 2)} fill="none" stroke={k.accent} strokeWidth={4.5 * (1 - q) + 0.8} opacity={1 - q * q} /> : null;
              })}
              {s.by.map((n) => {
                const q = land(f, from[i] + 5, from[i] + 15);
                const [x, y] = EARS[n];
                return <line key={n} x1={x} y1={y} x2={x + (s.x - x) * q} y2={y + (s.y - y) * q} stroke={k.accent} strokeWidth="2.600" strokeDasharray="8 6" />;
              })}
            </g>
          );
        })}
      </svg>
      {EARS.map(([x, y], i) => {
        const heard = Math.max(0, ...SEEN.map((s, j) => (s.by.includes(i) ? 1 - cl(Math.abs(f - from[j] - 10) / 12) : 0)));
        return (
          <div key={i} style={{position: 'absolute', left: x - 21, top: y - 21, width: 42, height: 42, borderRadius: 13, background: k.raised, boxShadow: `inset 0 0 0 1.600px ${heard > 0 ? k.accent : k.dim}`, transform: `scale(${1 + 0.16 * heard})`}}>
            <Icon n="mic" s={22} c={heard > 0.2 ? k.accent : k.soft} x={10} y={10} />
          </div>
        );
      })}
      {EARS.map(([x, y], i) => <Txt key={i} x={x + 30} y={y + 7} s={18} kind="detail" c={k.soft}>{`${i + 1}  ${Math.round(212 + height(x / 1920, y / 1080) * 60)} m`}</Txt>)}
    </div>
  );
};

/** A bird where it was, standing up from the map. */
export const Pin: React.FC<{f: number; from: number; id: BirdId; x: number; y: number; label: string; line: string; style?: React.CSSProperties}> = ({f, from, id, x, y, label, line, style}) => {
  const k = useSkin();
  const p = land(f, from + 9, from + 19);
  if (p <= 0) return null;
  const s = 108;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: cl(p * 2), ...style}}>
      <div style={{position: 'absolute', left: -1, top: -104 * p, width: 2, height: 104 * p, background: k.accent}} />
      <div style={{position: 'absolute', left: -5, top: -5, width: 10, height: 10, borderRadius: 5, background: k.accent}} />
      <div style={{position: 'absolute', left: -s / 2, top: -104 * p - s, width: 336, height: s, borderRadius: 18, background: k.raised, boxShadow: `inset 0 0 0 1.400px ${k.line}, 0 18px 40px rgba(0,0,0,.35)`}}>
        <Shot id={id} w={s - 16} h={s - 16} r={12} style={{left: 8, top: 8}} />
        <Txt x={s + 8} y={49} s={24} room={212}>{label}</Txt>
        <Txt x={s + 8} y={79} s={18} kind="detail" c={k.soft}>{line}</Txt>
      </div>
    </div>
  );
};
