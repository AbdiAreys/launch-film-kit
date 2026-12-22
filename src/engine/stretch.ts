// Letters that take any room they are given. A variable font with a width and a weight axis is kept as outlines that can be
// blended (npm run fonts -- stretch), so a letter fills a box exactly and its strokes stay true: it gets wider by being a wider
// letter, never by being scaled. Pure functions that return numbers and SVG paths. The film brings the colours and the timing.
// How to use them, with a scene: docs/parts.md.
import {lerp} from './motion.ts';

export type Point = [number, number];
/** What `npm run fonts -- stretch` writes: every letter at three widths and three weights, with the same points in each. */
export type StretchFont = {weights: readonly number[]; widths: readonly number[]; cap: number; tall: number; letters: Record<string, {ops: string; at: readonly (readonly number[])[]}>};
export type Box = {x: number; y: number; w: number; h: number};

const reach = (pts: readonly number[]) => {
  let [lo, hi] = [Infinity, -Infinity];
  for (let i = 0; i < pts.length; i += 2) [lo, hi] = [Math.min(lo, pts[i]), Math.max(hi, pts[i])];
  return [lo, hi];
};

/** The points of a letter that fills `box`. `of` is how many font units tall the box is: `font.cap` for capitals, `font.tall` (the
 * default) for a line with lower case in it, so that an x stays lower than an l. What hangs under the line (g, y, a comma) is drawn below the box: leave it room. Past the widest or narrowest the font goes,
 * and only there, the outline is scaled. */
export const letterPoints = (font: StretchFont, ch: string, box: Box, weight: number, of = font.tall): Point[] => {
  const g = font.letters[ch];
  if (!g) throw new Error(`"${ch}" is not in this stretch font. Make it again with every letter the film says: npm run fonts -- stretch <film> "..."`);
  const [w0, w1, w2] = font.weights;
  const [a, b, v] = weight < w1 ? [0, 1, (weight - w0) / (w1 - w0)] : [1, 2, (weight - w1) / (w2 - w1)];
  const at = [0, 1, 2].map((d) => g.at[a * 3 + d].map((p, i) => lerp(p, g.at[b * 3 + d][i], v)));
  const span = at.map((pts) => {
    const [lo, hi] = reach(pts);
    return hi - lo;
  });
  const want = (box.w / box.h) * of;
  const [d, u] = want < span[1] ? [0, Math.max(0, (want - span[0]) / (span[1] - span[0] || 1))] : [1, Math.min(1, (want - span[1]) / (span[2] - span[1] || 1))];
  const pts = at[d].map((p, i) => lerp(p, at[d + 1][i], u));
  const [lo, hi] = reach(pts);
  const [sx, sy] = [box.w / (hi - lo), box.h / of];
  return Array.from({length: pts.length / 2}, (_, i) => [box.x + (pts[2 * i] - lo) * sx, box.y + box.h - pts[2 * i + 1] * sy]);
};

/** The same letter as an SVG path, for <path d> or for a clip-path that shows a picture through it. */
export const letterPath = (font: StretchFont, ch: string, box: Box, weight: number, of?: number) => {
  const pts = letterPoints(font, ch, box, weight, of).map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`);
  let n = 0;
  return [...font.letters[ch].ops].map((o) => (o === 'Z' ? 'Z' : o === 'Q' ? `Q${pts[n++]} ${pts[n++]}` : o === 'C' ? `C${pts[n++]} ${pts[n++]} ${pts[n++]}` : `${o}${pts[n++]}`)).join('');
};

/** Things that share a length: each gets its part of it, in order. When one takes more, the others give it up, so the line is
 * always full and nothing ever jumps. Use it for letters in a line, lines in a frame, cards in a row. Negative parts count as 0. */
export const share = (parts: readonly number[], from: number, length: number): {at: number; size: number}[] => {
  const p = parts.map((v) => Math.max(0, v));
  const sum = p.reduce((s, v) => s + v, 0) || 1;
  let at = from;
  return p.map((v) => {
    const size = (v / sum) * length;
    at += size;
    return {at: at - size, size};
  });
};
