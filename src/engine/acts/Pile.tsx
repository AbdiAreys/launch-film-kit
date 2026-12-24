import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, lerp, pluck, ramp, swell} from '../motion';
import {letterPath, share, type StretchFont} from '../stretch';
import {type Box, H, Shot, W} from './shared';

// PILE. Lines of letters that share the frame: one gets in by pushing the others, and is pushed out flat, so the frame is always
// full and nothing is cut. Each line does one thing, once, and then stands to be read.
// Takes over from: any act that ends on a plain ground (give the first line that ground), and opens out of a thin line across it.
// Hands over: with `take`, one letter alone on its line's ground, standing in `take.to`: `letterPath(font, ch, to, weight, of)`,
// which is what Opens starts from. Without it, the last lines, standing.

export type Does =
  | 'pluck' // each letter opens in turn, wide and heavy for a moment
  | 'pull' // the wide place runs along the word and back
  | 'tall' // the letters grow up from the foot of the line, the word gets narrower
  | 'wide' // the word opens from the middle to both edges
  | 'wave' // the weight runs through the word twice, and the word stands
  | 'still';

export type Row = {
  text: string;
  does: Does;
  /** The frame it has pushed its way in by, and the frame it is pushed out by. */
  at: number;
  out?: number;
  /** Its part of the height. 1 when left out. */
  h?: number;
  ground: string;
  ink: string;
  /** At rest, and at its loudest. Light at rest on a dark ground; heavy only as long as it takes. */
  weight?: readonly [number, number];
  /** An ink, or a ground, for each letter in turn. */
  inks?: readonly string[];
  grounds?: readonly string[];
  /** Frames on which letters are hit, one after the other. */
  hits?: readonly number[];
  /** The part of the frame's width the word takes when it stands. Left out, it is as wide as its letters want to be at the height of
   * its line, and never wider than the frame: a short word is not pulled out to the edges. */
  width?: number;
  /** Which side of the frame it stands on when it does not fill it. */
  stand?: 'left' | 'middle' | 'right';
  pad?: number;
  gap?: number;
};
export type Take = {row: number; letter: number; at: number; to: Box; frames?: number};

/** How wide each letter is in this font at rest, so that a line has the rhythm its designer gave it. */
const natural = (font: StretchFont, ch: string) => {
  const pts = font.letters[ch]?.at[4];
  if (!pts) return 0.42;
  let [lo, hi] = [Infinity, -Infinity];
  for (let i = 0; i < pts.length; i += 2) [lo, hi] = [Math.min(lo, pts[i]), Math.max(hi, pts[i])];
  return (hi - lo) / 700 + 0.12;
};
/** The widest a letter may be drawn, for a line one unit tall: an i, an l or a full stop pulled wide is a slab. */
const widest = (font: StretchFont, ch: string, weight: number, of: number) => {
  const [a, b, c] = font.weights;
  const wide = natural(font, ch) < 0.36 ? 1 : 2;
  const reach = (w: number) => {
    const x = font.letters[ch].at[w * 3 + wide].filter((_, i) => i % 2 === 0);
    return Math.max(...x) - Math.min(...x);
  };
  return ((wide === 1 ? 0.86 : 1.12) * (weight < b ? lerp(reach(0), reach(1), (weight - a) / (b - a)) : lerp(reach(1), reach(2), (weight - b) / (c - b)))) / of;
};
export const capsOnly = (text: string) => !/[a-z]/.test(text);

type Placed = {ch: string; x: number; w: number; weight: number; rise: number; ink: string; ground?: string};

/** From the parts of a line to its width, for a line one unit tall: about as wide as a book would set it. */
const OPEN = 0.35;

const lay = (font: StretchFont, r: Row, f: number, high: number): Placed[] => {
  const [rest, loud] = r.weight ?? [300, 700];
  const chars = [...r.text];
  const n = chars.length;
  const nth = (i: number) => chars.slice(0, i).filter((c) => c !== ' ').length;
  const sizes = chars.map((ch) => (ch === ' ' ? 0.4 : natural(font, ch)));
  // a line on its way in or out is squeezed flat: below a third of the frame its letters keep their width
  const own = OPEN * sizes.reduce((s, v) => s + v, 0) * Math.max(high, H * 0.33);
  const full = W * (r.width ?? Math.min(1, own / W));
  let width = full;
  const parts = chars.map((ch, i): Omit<Placed, 'x' | 'w'> & {part: number} => {
    const size = sizes[i];
    const step = r.does === 'pluck' ? 2.6 : 2.2;
    const p = r.at - 3 + step * nth(i);
    const hit = (r.hits ?? []).reduce((s, at, k) => s + (k % n === i ? pluck(f, at, 3.2) : 0), 0);
    const ink = r.inks ? r.inks[nth(i) % r.inks.length] : r.ink;
    const ground = r.grounds?.[i % r.grounds.length];
    const it = {ch, ink, ground, rise: 1, weight: rest, part: size};
    if (r.does === 'pluck') {
      const here = i === 0 ? 1 : ramp(f, p - 2, p + 2, ease.inOut);
      const k = pluck(f, p, 4) + hit;
      return {...it, part: here * size * (1 + 2 * k), weight: lerp(rest, loud, Math.min(1, k))};
    }
    if (r.does === 'pull') {
      const here = i === 0 ? 1 : ramp(f, p - 3, p + 3, ease.inOut);
      const k = 1.5 * pluck(f, p, 3) + 2.2 * swell(f, r.at + 12 + 2 * i, 2.8) + 1.5 * hit;
      return {...it, part: here * size * (1 + k), weight: lerp(rest, loud, Math.min(1, k / 2))};
    }
    if (r.does === 'tall') {
      const k = swell(f, r.at + 9 + 2.6 * i, 3) + hit;
      return {...it, part: size * (1 + 0.6 * k), weight: lerp(rest, loud, Math.min(1, k)), rise: lerp(0.12, 1, ramp(f, r.at - 5 + 1.6 * i, r.at + 8 + 1.6 * i, ease.arrive))};
    }
    if (r.does === 'wide') {
      const k = swell(f, r.at + 2 + 1.6 * Math.abs(i - (n - 1) / 2) * 2, 3) + hit;
      return {...it, part: size * (1 + 0.5 * k), weight: lerp(rest, loud, Math.min(1, k))};
    }
    if (r.does === 'wave') {
      const w = (0.5 + 0.5 * Math.sin(((f - r.at) / 24) * Math.PI * 2 - i * 0.9)) * (1 - ramp(f, r.at + 26, r.at + 54, ease.inOut));
      return {...it, part: size * (1 + 0.8 * w), weight: lerp(rest, loud, w)};
    }
    return {...it, part: size * (1 + hit), weight: lerp(rest, loud, Math.min(1, hit))};
  });
  if (r.does === 'pluck') width = lerp(Math.min(full, 260), full, ramp(f, r.at - 4, r.at + 6 + 2 * n, ease.inOut));
  if (r.does === 'tall') width = lerp(W, full, ramp(f, r.at, r.at + 14, ease.inOut));
  if (r.does === 'wide') width = lerp(20, full, ramp(f, r.at - 4, r.at + 10, ease.inOut));
  const side = r.grounds ? 0 : Math.min(36, width * 0.02);
  const placed = share(parts.map((p) => p.part), r.stand === 'left' ? side : r.stand === 'right' ? W - width + side : (W - width) / 2 + side, width - 2 * side);
  return parts.map(({part: _part, ...p}, i) => ({...p, x: placed[i].at, w: placed[i].size}));
};

const push = (f: number, at: number) => ramp(f, at - 7, at + 6, ease.inOut);
/** How much of the frame each line has at a frame. */
export const heights = (rows: readonly Row[], f: number) => share(rows.map((r) => (r.h ?? 1) * ((r.at <= 0 ? 1 : push(f, r.at)) - push(f, r.out ?? 1e6))), 0, H);

export const Pile: React.FC<{font: StretchFont; rows: readonly Row[]; take?: Take; children?: React.ReactNode}> = (p) => (
  <Shot>
    <Scene {...p} />
  </Shot>
);

const Scene: React.FC<{font: StretchFont; rows: readonly Row[]; take?: Take; children?: React.ReactNode}> = ({font, rows, take, children}) => {
  const f = useCurrentFrame();
  const out = take ? ramp(f, take.at, take.at + (take.frames ?? 16), ease.inOut) : 0;
  const tops = heights(rows, f);
  // the line it is taken from pushes everything else out of the frame, and then its other letters
  const all = share(tops.map((t, i) => (take && i !== take.row ? t.size * (1 - out) : t.size * (1 + 3 * out))), 0, H);
  return (
    <AbsoluteFill style={{background: rows[take?.row ?? 0].ground, overflow: 'hidden'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}} data-word={rows.filter((r) => f >= r.at && f < (r.out ?? 1e6)).map((r) => r.text).join(' ')}>
        {rows.map((r, i) => {
          const {at: y, size: h} = all[i];
          if (h < 0.5) return null;
          const of = capsOnly(r.text) ? font.cap : font.tall;
          const mine = take?.row === i;
          const boxes = lay(font, r, f, tops[i].size);
          // the others are pushed off both sides by the one that stays
          const chosen = mine ? boxes[take.letter] : null;
          const off = (b: Placed, k: number) => (chosen ? (k < (take as Take).letter ? -1 : 1) * out * W * 1.1 : 0) + b.x;
          const pad = Math.min(r.pad ?? 56, h * 0.13);
          const drop = capsOnly(r.text) || !/[gjpqy,]/.test(r.text) ? 0 : h * 0.13;
          return (
            <g key={i}>
              <rect x={0} y={y} width={W} height={H - y + 2} fill={r.ground} />
              {r.grounds && boxes.map((b, k) => b.w > 0.3 && <rect key={`g${k}`} x={off(b, k)} y={y} width={W * 1.2} height={h + 2} fill={b.ground} />)}
              {boxes.map((b, k) => {
                const gap = Math.min(r.gap ?? 14, b.w * 0.16);
                const tall = (h - 2 * pad - drop) * b.rise;
                if (b.ch === ' ' || b.w - 2 * gap < 1.5 || tall < 3) return null;
                const room = b.w - 2 * gap;
                const w = Math.min(room, widest(font, b.ch, b.weight, of) * Math.max(tall, H * 0.2));
                const box = {x: off(b, k) + gap + (room - w) / 2, y: y + h - pad - drop - tall, w, h: tall};
                if (mine && k === take.letter) {
                  const t = take.to;
                  const now = {x: lerp(box.x, t.x, out), y: lerp(box.y, t.y, out), w: lerp(box.w, t.w, out), h: lerp(box.h, t.h, out)};
                  return <path key={k} d={letterPath(font, b.ch, now, lerp(b.weight, (r.weight ?? [300, 700])[0], out), of)} fill={b.ink} />;
                }
                return <path key={k} d={letterPath(font, b.ch, box, b.weight, of)} fill={b.ink} />;
              })}
            </g>
          );
        })}
      </svg>
      {children}
    </AbsoluteFill>
  );
};
