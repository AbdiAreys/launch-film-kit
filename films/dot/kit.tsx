import React from 'react';
import {type Measure, useWidths} from '../../src/engine/measure';
import {clamp01, ease, lerp, ramp} from '../../src/engine/motion';
import {C, H, MONO, SAY, W} from './theme';

// What the shots share: the dot, letters whose places are known, and a switch.

export type P = readonly [number, number];
export const mixP = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** The dot. `at` gives its middle and its size at any frame, so it can lean into its own speed: a fast dot is longer the way it goes. */
export const Dot: React.FC<{f: number; at: (f: number) => readonly [number, number, number]; fill?: string; lean?: number; children?: React.ReactNode}> = ({f, at, fill = C.dot, lean = 1, children}) => {
  const [x, y, r] = at(f);
  const [ax, ay] = at(f - 0.3);
  const [bx, by] = at(f + 0.3);
  const [vx, vy] = [(bx - ax) / 0.6, (by - ay) / 0.6];
  const k = 1 + lean * Math.min(0.62, Math.hypot(vx, vy) / Math.max(90, r * 5));
  const turn = (Math.atan2(vy, vx) * 180) / Math.PI;
  return r <= 0 ? null : (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={r * k} ry={r / Math.sqrt(k)} fill={fill} transform={`rotate(${turn})`} />
      {children}
    </g>
  );
};

/** The whole frame as a drawing, in film pixels. */
export const Sheet: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible', ...style}}>
    {children}
  </svg>
);

export type Face = {family?: string; size: number; weight?: number; track?: number};
const css = ({family = SAY, size, weight = 500}: Face) => `${weight} ${size}px ${family}`;

/** Where every letter of a line starts, and where the line ends, in px from its left edge. Null until the fonts are in. */
export const useLetters = (text: string, face: Face): number[] | null => {
  const t = (face.track ?? -0.03) * face.size;
  const items: Measure[] = [...text].map((_, i) => ({text: text.slice(0, i + 1), font: css(face)}));
  const w = useWidths(items);
  return w ? [0, ...w.map((v, i) => v + t * (i + 1))] : null;
};
/** How wide a line is. */
export const useWide = (text: string, face: Face): number | null => {
  const w = useWidths([{text, font: css(face)}]);
  return w ? w[0] + (face.track ?? -0.03) * face.size * [...text].length : null;
};

/** Text on its baseline, inside a <Sheet>. */
export const Say: React.FC<{x: number; y: number; size: number; family?: string; weight?: number; track?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; o?: number; children: React.ReactNode}> = ({
  x, y, size, family = SAY, weight = 500, track = -0.03, fill = C.ink, anchor = 'start', o = 1, children,
}) => (
  <text x={x} y={y} textAnchor={anchor} opacity={o} style={{fontFamily: family, fontSize: size, fontWeight: weight, letterSpacing: `${track}em`, fill, whiteSpace: 'pre', fontVariantLigatures: 'none'}}>
    {children}
  </text>
);

/** A line that opens from its middle letter outwards: each letter turns up to its full weight in its own place. Nothing slides. */
export const Speak: React.FC<{f: number; at: number; out?: number; text: string; x: number; y: number; face: Face; fill?: string; rate?: number}> = ({f, at, out = 1e6, text, x, y, face, fill = C.ink, rate = 0.55}) => {
  const xs = useLetters(text, face);
  if (!xs || f < at - 1) return null;
  const words = text.split(' ');
  let i = 0;
  return (
    <g>
      {words.map((w, n) => {
        const from = i;
        i += w.length + 1;
        const t = at + from * rate;
        const p = ramp(f, t, t + 9, ease.out);
        const gone = ramp(f, out + n * 0.2, out + n * 0.2 + 6, ease.in);
        const k = p * (1 - gone);
        return k <= 0.002 ? null : (
          <text key={n} x={x + xs[from]} y={y} opacity={clamp01(k * 1.6)} style={{fontFamily: face.family ?? SAY, fontSize: face.size, fontWeight: lerp(300, face.weight ?? 500, k), letterSpacing: `${(face.track ?? -0.03) + 0.05 * (1 - p)}em`, fill, whiteSpace: 'pre'}}>
            {w}
          </text>
        );
      })}
    </g>
  );
};

/** The folder somebody is working in when they ask: each of the three products has its own. */
export const Folder: React.FC<{f: number; at: number; out: number; name: string; x: number; y: number; fill?: string}> = ({f, at, out, name, x, y, fill = C.ink}) => (
  <g opacity={0.62}>
    <Speak f={f} at={at} out={out} text={`~/${name}`} x={x} y={y} face={{family: MONO, size: 46, weight: 400, track: -0.01}} fill={fill} rate={0.5} />
  </g>
);

/** Points along a path given as corners with rounded turns: an SVG path, and a walk that says where you are after `d` pixels. */
export const railway = (pts: readonly P[], r = 70) => {
  const out: P[] = [pts[0]];
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const [la, lc] = [Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1])];
    const k = Math.min(r, la / 2, lc / 2);
    const p = mixP(b, a, k / la);
    const q = mixP(b, c, k / lc);
    d += `L${p[0]} ${p[1]}Q${b[0]} ${b[1]} ${q[0]} ${q[1]}`;
    out.push(p);
    for (let j = 1; j <= 12; j++) {
      const t = j / 12;
      out.push(mixP(mixP(p, b, t), mixP(b, q, t), t));
    }
  }
  const end = pts[pts.length - 1];
  d += `L${end[0]} ${end[1]}`;
  out.push(end);
  const len = [0];
  for (let i = 1; i < out.length; i++) len.push(len[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  const total = len[len.length - 1];
  const walk = (s: number): P => {
    const v = Math.min(total, Math.max(0, s));
    let i = 1;
    while (i < len.length - 1 && len[i] < v) i++;
    return mixP(out[i - 1], out[i], (v - len[i - 1]) / (len[i] - len[i - 1] || 1));
  };
  return {d, total, walk};
};

/** The play sign, its middle on x, y; corners softened. */
export const playSign = (R: number, x = 0, y = 0, turn = 0) => {
  const r = R * 0.2;
  const pts: string[] = [];
  for (const a0 of [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3]) {
    const a = a0 + turn;
    const [ox, oy] = [x + (R - 2 * r) * Math.cos(a), y + (R - 2 * r) * Math.sin(a)];
    for (let k = 0; k <= 10; k++) {
      const b = a - Math.PI / 3 + ((2 * Math.PI) / 3) * (k / 10);
      pts.push(`${(ox + r * Math.cos(b)).toFixed(2)} ${(oy + r * Math.sin(b)).toFixed(2)}`);
    }
  }
  return `M${pts.join('L')}Z`;
};
