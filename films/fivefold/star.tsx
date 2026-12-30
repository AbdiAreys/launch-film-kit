import React from 'react';
import {pathOf, word, wordWidth, type Outlines} from '../../src/engine/letters';
import {clamp01, lerp} from '../../src/engine/motion';
import {moved, rgb, sheet, strip, type Layer, type Mesh, type XY} from '../../src/engine/puppet';
import heavy from './heavy.json';
import outlines from './outlines.json';
import shape from './star.json';
import {C, H, W, skin} from './kit';

// The sea star. Five arms, each a photograph laid along a line that can bend, and the disc they grow from. All lengths are in its own pixels: an arm is about 800 long and 150 wide.

const FONT = outlines as unknown as Outlines;
const HEAVY = heavy as unknown as Outlines;
export const ARMS = ['a', 'b', 'c', 'd', 'e'] as const;
export type Arm = (typeof ARMS)[number];
/** Which place each arm is. Arms that go to the left are read from the tip inwards, so no name stands on its head. */
export const PLACE: Record<Arm, {name: string; back: boolean; mid: number}> = {
  a: {name: 'Oregon', back: true, mid: 0.62}, b: {name: 'Frankfurt', back: false, mid: 0.55}, c: {name: 'São Paulo', back: false, mid: 0.52}, d: {name: 'Sydney', back: true, mid: 0.34}, e: {name: 'Tokyo', back: true, mid: 0.52},
};
const N = 40;
const EM = 100;
/** The photograph's own pose, as steps along the arm: how long, and which way. */
const REST = Object.fromEntries(ARMS.map((a) => {
  const l = shape[a].line; const step: number[] = []; const way: number[] = [];
  for (let i = 0; i < N; i++) { const [dx, dy] = [l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]]; step.push(Math.hypot(dx, dy)); let w = Math.atan2(dy, dx); if (i) { while (w - way[i - 1] > Math.PI) w -= 2 * Math.PI; while (w - way[i - 1] < -Math.PI) w += 2 * Math.PI; } way.push(w); }
  return [a, {root: l[0] as unknown as XY, step, way, half: shape[a].half, long: step.reduce((s, v) => s + v, 0)}];
})) as unknown as Record<Arm, {root: XY; step: number[]; way: number[]; half: number[]; long: number}>;
/** Which way an arm points, for what pushes it off. */
export const aim = (a: Arm) => REST[a].way[12];

/** Where the star lies: its disc is at (x, y), `k` times its size, turned by `r` radians. */
export type Lie = {x: number; y: number; k: number; r: number};
/** One arm, or a piece that was one. `grow` 0 to 1. `curl` bends it, most at the tip. `white` is how far it has turned, from the tip. `off` moves it away and turns it about its middle. `say` is what stands on it, `ride` what runs along it, behind its edge, so that it can come up and go down there. */
export type Piece = {arm: Arm; grow?: number; curl?: number; white?: number; off?: {x: number; y: number; r: number}; say?: Words; ride?: Words[]};
/** Words that stand on an arm: `em` their size in the star's own pixels, `from` where they begin on the arm, or end with `end`. `see` how much of them is there, `then` of all but the first word. `lift` keeps what hangs below the line off the name on the arm. */
export type Words = {text: string; em: number; from: number; end?: boolean; see?: number; then?: number; lift?: number};

const bent = (p: Piece, lie: Lie) => {
  const R = REST[p.arm]; const g = p.grow ?? 1; const curl = p.curl ?? 0;
  const near = lerp(0.3, 1, g); const pts: [number, number][] = [[R.root[0] * near, R.root[1] * near]];
  for (let i = 0; i < N; i++) { const s = (i + 0.5) / N; const w = R.way[i] + curl * s * s; const l = pts[i]; pts.push([l[0] + R.step[i] * g * Math.cos(w), l[1] + R.step[i] * g * Math.sin(w)]); }
  const o = p.off; const m = pts[N / 2];
  const [ca, sa] = [Math.cos(lie.r), Math.sin(lie.r)];
  const place = ([x, y]: readonly [number, number]): [number, number] => {
    if (o) { const [dx, dy, c, s] = [x - m[0], y - m[1], Math.cos(o.r), Math.sin(o.r)]; x = m[0] + dx * c - dy * s + o.x; y = m[1] + dx * s + dy * c + o.y; }
    return [lie.x + lie.k * (x * ca - y * sa), lie.y + lie.k * (x * sa + y * ca)];
  };
  const all = pts.map(place);
  const line = (s: number): [number, number] => { const q = Math.min(N - 1e-6, Math.max(0, s * N)); const i = Math.floor(q); return [lerp(all[i][0], all[i + 1][0], q - i), lerp(all[i][1], all[i + 1][1], q - i)]; };
  const fat = lie.k * Math.pow(g, 0.62);
  const half = (s: number) => { const q = Math.min(N - 1e-6, Math.max(0, s * N)); const i = Math.floor(q); return fat * lerp(R.half[i], R.half[i + 1], q - i); };
  return {line, half, long: R.long, g};
};

const WIDE = 320 / 280; // the picture of an arm has an empty edge
const JAG = 90;
/** The white comes from the tip, bead by bead: how far it has got, in pixels of the arm. */
const front = (white: number, long: number) => white * (long + JAG + 80);

const armLayers = (p: Piece, lie: Lie): {mesh: Mesh; layer: Layer} => {
  const b = bent(p, lie); const mesh = strip(b.line, (s) => b.half(s) * WIDE, (s) => s, 72);
  const w = p.white ?? 0;
  const layer: Layer = w <= 0 ? {mesh, tex: skin('blue', p.arm)} : w >= 1 ? {mesh, tex: skin('white', p.arm)}
    : {mesh, tex: skin('blue', p.arm), to: skin('white', p.arm), q: [b.long, 175], turn: {x: b.long, y: 87, r: front(w, b.long), cell: 23, jag: JAG, soft: 60}};
  return {mesh, layer};
};
const discMesh = (lie: Lie, size: number, off?: {x: number; y: number; r: number}): Mesh => {
  const [c, s] = [Math.cos(lie.r + (off?.r ?? 0)), Math.sin(lie.r + (off?.r ?? 0))];
  const [cx, cy] = off ? [lie.x + lie.k * (off.x * Math.cos(lie.r) - off.y * Math.sin(lie.r)), lie.y + lie.k * (off.x * Math.sin(lie.r) + off.y * Math.cos(lie.r))] : [lie.x, lie.y];
  return sheet((u, v) => { const [x, y] = [(u - 0.5) * 300 * size * lie.k, (v - 0.5) * 300 * size * lie.k]; return [cx + x * c - y * s, cy + x * s + y * c]; }, 2, 2);
};

export type Body = {lie: Lie; pieces: Piece[]; top?: boolean; disc?: {size?: number; white?: number; off?: {x: number; y: number; r: number}}};
/** A star, or a part of one, as layers: its shadow, the disc, the arms, and the skin of the disc running into them. */
export const layersOf = (b: Body, shade: string): {shadow: Layer[]; body: Layer[]} => {
  const arms = b.pieces.filter((p) => (p.grow ?? 1) > 0.02).map((p) => armLayers(p, b.lie));
  const [sx, sy] = [15 * b.lie.k, 24 * b.lie.k]; const flat = rgb(shade);
  const shadow: Layer[] = arms.map((a) => ({mesh: moved(a.mesh, sx, sy), tex: a.layer.tex, flat}));
  const body: Layer[] = arms.map((a) => a.layer);
  if (b.disc && (b.disc.size ?? 1) > 0.02) {
    const m = discMesh(b.lie, b.disc.size ?? 1, b.disc.off); const w = b.disc.white ?? 0;
    const cover = (part: string): Layer => w <= 0 ? {mesh: m, tex: skin('blue', part)} : w >= 1 ? {mesh: m, tex: skin('white', part)} : {mesh: m, tex: skin('blue', part), to: skin('white', part), q: [300, 300], turn: {x: 150, y: 150, r: w * 330, cell: 23, jag: 90, soft: 60}};
    shadow.unshift({mesh: moved(m, sx, sy), tex: skin('blue', 'disc'), flat}); body.unshift(cover('disc')); body.push(cover('over'));
  }
  return {shadow, body};
};

/** The names of the places, painted on the arms: every point of every letter is bent with the arm under it. */
export const Names: React.FC<{bodies: Body[]}> = ({bodies}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>{bodies.flatMap((b, n) => {
    const see = clamp01((b.lie.k - 0.45) / 0.18);
    return see <= 0 ? [] : b.pieces.filter((p) => (p.grow ?? 1) > 0.42).map((p) => {
      const {name, back, mid} = PLACE[p.arm]; const q = bent(p, b.lie); const wide = wordWidth(FONT, name, EM, -2); const w = p.white ?? 0;
      return word(FONT, name, EM, -wide / 2, EM * 0.355, -2).map((l, i) => {
        const s = mid + ((back ? -1 : 1) * (l.x + l.w / 2)) / q.long;
        const dead = w >= 1 || front(w, q.long) > (1 - s) * q.long + JAG * 0.5 + 40;
        const d = l.pts.map((c) => `M${c.map(([x, y]) => {
          const at = mid + ((back ? -1 : 1) * x) / q.long; const [px, py] = q.line(at); const [ax, ay] = q.line(at - 0.01); const [bx, by] = q.line(at + 0.01);
          const z = Math.hypot(bx - ax, by - ay) || 1; const [tx, ty] = [(bx - ax) / z, (by - ay) / z]; const v = (y * q.half(at)) / 76 * (back ? -1 : 1);
          return `${(px - ty * v).toFixed(1)} ${(py + tx * v).toFixed(1)}`;
        }).join('L')}Z`).join('');
        return <path key={`${n}${p.arm}${p.off ? 'x' : ''}${i}`} d={d} fill={dead ? C.ink : C.mark} stroke={dead ? C.ink : C.mark} strokeWidth={5.5 * b.lie.k * Math.sqrt(q.g)} strokeLinejoin="round" fillRule="evenodd" opacity={see * clamp01((q.g - 0.42) / 0.12)} />;
      });
    });
  })}</svg>
);

/** The words that stand on the arms. Every letter is stiff and stands on the skin under it, and leans a little less than the skin does, so a word tilts with its arm, comes with it, grows with it and goes with it. */
export const Standing: React.FC<{bodies: Body[]; what: 'say' | 'ride'}> = ({bodies, what}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>{bodies.flatMap((b, n) => b.pieces.flatMap((p) => (what === 'ride' ? p.ride ?? [] : p.say ? [p.say] : []).map((say, m) => {
    const {back} = PLACE[p.arm]; const q = bent(p, b.lie); const way = back ? -1 : 1; const em = say.em; const track = -0.035 * em;
    const see = (say.see ?? 1) * clamp01((q.g - 0.5) / 0.25); if (see <= 0) return null;
    const wide = wordWidth(HEAVY, say.text, em, track); const start = say.end ? say.from - wide / q.long : say.from; const k = b.lie.k * q.g; const first = say.text.indexOf(' ');
    const [cx, cy] = q.line(start); const [ex, ey] = q.line(start + (way * wide) / q.long); const whole = Math.atan2(ey - cy, ex - cx);
    const letters = word(HEAVY, say.text, em, 0, 0, track).map((l, i) => {
      if (l.ch === ' ') return null;
      const s = start + (way * (l.x + l.w / 2)) / q.long; const [px, py] = q.line(s); const [ax, ay] = q.line(s - 0.05); const [bx, by] = q.line(s + 0.05);
      const local = Math.atan2(way * (by - ay), way * (bx - ax)); const tilt = whole + 0.3 * Math.atan2(Math.sin(local - whole), Math.cos(local - whole)); const [tx, ty] = [Math.cos(tilt), Math.sin(tilt)]; const up = q.half(s) * 0.97 + (say.lift ?? 0) * em * k;
      const [ox, oy] = [px + Math.sin(local) * up, py - Math.cos(local) * up];
      const d = pathOf(l.pts, ([x, y]) => { const [u, v] = [(x - l.x - l.w / 2) * k, y * k]; return [ox + u * tx - v * ty, oy + u * ty + v * tx]; });
      return {d, see: first > 0 && i > first ? see * (say.then ?? 1) : see};
    }).filter((l) => l !== null);
    return (
      <g key={`${n}${p.arm}${m}`}>
        {letters.map((l, i) => <path key={i} d={l.d} fill={C.ink} opacity={l.see} />)}
      </g>
    );
  })))}</svg>
);
/** Many stars on each other, in one picture: each throws its shadow on the ones below it. */
export const heap = (all: Body[], shade: string): Layer[] => all.flatMap((b) => { const {shadow, body} = layersOf(b, shade); return [...shadow.map((l): Layer => ({...l, flat: [l.flat![0], l.flat![1], l.flat![2], 0.3]})), ...body]; });
