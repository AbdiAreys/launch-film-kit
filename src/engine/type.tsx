import React from 'react';
import {useCurrentFrame} from 'remotion';
import {fontFacts} from './fonts';
import {useWidths} from './measure';
import {brake, ease, gather, grid, lerp, ramp, rand} from './motion';

// How words arrive, stay and leave, built from what 39 launch films do (docs/craft-motion.md, "Type moves").
// What the films do: a word is cut in, or it rises a little out of nothing, or it clears from a blur, or it is typed.
// Lines are laid out where they will end and words appear in place. A sentence that changes keeps its stable words
// and slides to stay centred while its ending rolls out and the new one rolls in. Headlines never bounce, never
// overshoot and never fall in from above the frame. These components have no look: font, size and colour come from
// the film's theme.

export type TypeStyle = {
  /** CSS font family, from the film's theme */
  family: string;
  /** px at 1080 lines */
  size: number;
  weight?: number;
  italic?: boolean;
  /** letter-spacing in em; tight on anything large, -0.01 to -0.04 */
  tracking?: number;
  /** extra room between words in em: display cuts of book faces set them very close */
  space?: number;
  color?: string;
  /** where the baseline sits above the bottom of a line box as tall as the type, in em. Leave it out: it is read from
   * the font's own file (fonts.ts). Only a family loaded some other way needs it. */
  base?: number;
};

/** The CSS font of a style. A weight the film did not bring stops the render: a browser would draw a fake one. */
export const fontOf = (s: TypeStyle) => {
  const facts = fontFacts(s.family);
  if (facts && !facts.offers(s.weight ?? 400, !!s.italic)) {
    throw new Error(`${s.family} has no ${s.weight ?? 400}${s.italic ? ' italic' : ''} in this film (it has ${facts.has}). Add it with npm run fonts -- use, or pick another weight.`);
  }
  return `${s.italic ? 'italic ' : ''}${s.weight ?? 400} ${s.size}px ${s.family}`;
};
/** How far the baseline sits above the bottom of a line box as tall as the type, in em. */
export const baseOf = (s: TypeStyle) => s.base ?? fontFacts(s.family)?.base ?? 0.1;
const spacing = (s: TypeStyle) => (s.tracking ?? -0.02) * s.size;

/** How a unit (a word, or a letter) comes in.
 * cut   on its frame, all at once. The most common move in the films: a new word every 3 to 15 frames.
 * rise  from 18% opacity and a little low to its place: the travel is 9 frames of `ease.out` (most of it in the first
 *       4), the darkening a few frames longer. The rise is small: 0.25 em, 2.5 to 3.5% of the frame height.
 * blur  from a blur and nothing to sharp, 7 to 8 frames.
 * mask  up from behind its own baseline, clipped to the line: the line's own edge hides where it came from. */
export type Enter = 'cut' | 'rise' | 'blur' | 'mask';

/** How a line goes. Most films cut it. When it moves, it leaves faster than it came (`ease.leave`). */
export type Leave = {at: number; how?: 'cut' | 'rise' | 'blur' | 'mask'; frames?: number};

export type EnterOpts = {how?: Enter; frames?: number; rise?: number; blur?: number};

/** One unit's look at frame f, arriving at `at` and maybe leaving. Pure, so shots can use it on anything. */
export const arrival = (f: number, at: number, o: EnterOpts = {}, leave?: Leave) => {
  const how = o.how ?? 'rise';
  const frames = o.frames ?? (how === 'blur' ? 8 : 9);
  if (f < at) return {shown: false, y: 0, opacity: 0, blur: 0};
  let y = 0;
  let opacity = 1;
  let blur = 0;
  if (how !== 'cut') {
    const p = ramp(f, at, at + frames, ease.out);
    if (how === 'rise') {
      y = (1 - p) * (o.rise ?? 0.25);
      // measured: a rising word starts at 15 to 20% opacity, has done its travel in about 4 frames, and keeps
      // darkening for several frames after it has stopped
      opacity = lerp(0.18, 1, ramp(f, at, at + frames * 1.3, ease.linear));
    } else if (how === 'blur') {
      blur = (1 - p) * (o.blur ?? 0.14);
      opacity = ramp(f, at, at + frames * 0.7, ease.linear);
    } else if (how === 'mask') {
      y = (1 - p) * 1.05;
    }
  }
  if (leave && f >= leave.at) {
    const lh = leave.how ?? 'cut';
    if (lh === 'cut') return {shown: false, y, opacity: 0, blur};
    const lf = leave.frames ?? 10;
    const q = ramp(f, leave.at, leave.at + lf, ease.leave);
    if (q >= 1) return {shown: false, y, opacity: 0, blur};
    if (lh === 'rise') {
      y -= q * (o.rise ?? 0.25);
      opacity *= 1 - q;
    } else if (lh === 'blur') {
      blur += q * (o.blur ?? 0.14);
      opacity *= 1 - q;
    } else if (lh === 'mask') {
      y -= q * 1.05;
    }
  }
  return {shown: true, y, opacity, blur};
};

/** A line of words that arrive one after another and stand where the finished line will stand. `at` is one frame per
 * word, or the first word's frame with `stagger` frames between words (5 to 6 in the films). `x` is the centre (or
 * the left edge with align="left"), `y` the baseline. `color` per word gives the one emphasised word its colour. */
export const Line: React.FC<{
  words: readonly string[];
  at: number | readonly number[];
  stagger?: number;
  style: TypeStyle;
  x: number;
  y: number;
  align?: 'center' | 'left' | 'right';
  enter?: EnterOpts;
  leave?: Leave;
  colors?: readonly (string | undefined)[];
}> = ({words, at, stagger = 5, style, x, y, align = 'center', enter, leave, colors}) => {
  const f = useCurrentFrame();
  const font = fontOf(style);
  const m = useWidths([...words, ' '].map((text) => ({text, font, spacing: spacing(style)})));
  if (!m) return null;
  const gap = m[words.length] + (style.space ?? 0) * style.size;
  const total = words.reduce((a, _, i) => a + m[i], 0) + gap * (words.length - 1);
  let left = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  const frames = typeof at === 'number' ? words.map((_, i) => at + i * stagger) : at;
  const mask = enter?.how === 'mask';
  return (
    <>
      {words.map((word, i) => {
        const wx = left;
        left += m[i] + gap;
        const a = arrival(f, frames[i] ?? frames[frames.length - 1], enter, leave);
        if (!a.shown) return null;
        return (
          <Unit key={i} x={wx} y={y} style={style} color={colors?.[i]} a={a} mask={mask || leave?.how === 'mask'} width={m[i]}>
            {word}
          </Unit>
        );
      })}
    </>
  );
};

/** A piece of a line with its own weight, size, face or colour. `tight` puts it against the piece before, without a space. */
export type Run = Partial<TypeStyle> & {text: string; tight?: boolean};

/** One sentence whose pieces share a baseline and differ for a reason: the word that carries it is heavier or larger, a
 * name a machine wrote is in the machine's letters. `style` is what every piece starts from. It arrives as a whole,
 * `stagger` frames between pieces, then stands.
 *
 *   <Runs style={say(130, {weight: 300})} runs={[{text: 'Now it'}, {text: 'waits.', weight: 700, size: 190}]} at={12} x={110} y={600} align="left" /> */
export const Runs: React.FC<{
  runs: readonly Run[];
  style: TypeStyle;
  at: number;
  stagger?: number;
  x: number;
  y: number;
  align?: 'center' | 'left' | 'right';
  enter?: EnterOpts;
  leave?: Leave;
}> = ({runs, style, at, stagger = 1, x, y, align = 'center', enter = {how: 'mask'}, leave}) => {
  const f = useCurrentFrame();
  const styles = runs.map(({text: _text, tight: _tight, ...own}): TypeStyle => ({...style, ...own}));
  const spec = (text: string, s: TypeStyle) => ({text, font: fontOf(s), spacing: spacing(s)});
  const m = useWidths([...runs.map((r, i) => spec(r.text, styles[i])), ...styles.map((s) => spec(' ', s))]);
  if (!m) return null;
  // the space between two pieces is the smaller one's, so a large word does not push its neighbours away
  const space = (i: number) => m[runs.length + i] + (styles[i].space ?? 0) * styles[i].size;
  const gap = runs.map((r, i) => (i === 0 || r.tight ? 0 : Math.min(space(i - 1), space(i))));
  const total = runs.reduce((a, _, i) => a + gap[i] + m[i], 0);
  let left = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  return (
    <>
      {runs.map((r, i) => {
        const rx = left + gap[i];
        left = rx + m[i];
        const a = arrival(f, at + i * stagger, enter, leave);
        return a.shown ? (
          <Unit key={i} x={rx} y={y} style={styles[i]} a={a} mask={enter.how === 'mask' || leave?.how === 'mask'} width={m[i]}>
            {r.text}
          </Unit>
        ) : null;
      })}
    </>
  );
};

/** A browser puts each letter on a whole pixel, so type inside a slow zoom or drift shivers by a pixel as it goes. Any
 * perspective at all makes it draw the outlines instead, exactly where they belong; this much moves nothing you can see.
 * Put it on text a shot draws without `Line` or `Unit` when that text moves slowly. */
export const STEADY = 'perspective(20000px) rotateX(0.05deg)';

/** One run of text placed by its baseline, with an arrival applied. `mask` clips it to its own line box. */
export const Unit: React.FC<{
  x: number;
  y: number;
  style: TypeStyle;
  color?: string;
  a: {y: number; opacity: number; blur: number};
  mask?: boolean;
  width?: number;
  children: React.ReactNode;
}> = ({x, y, style, color, a, mask, width, children}) => {
  const s = style.size;
  const base = baseOf(style) * s;
  const drop = Math.max(0.25, (fontFacts(style.family)?.drop ?? 0) + 0.03) * s;
  const look: React.CSSProperties = {
    position: 'absolute',
    height: s + drop,
    font: fontOf(style),
    lineHeight: `${s}px`,
    letterSpacing: `${style.tracking ?? -0.02}em`,
    wordSpacing: style.space ? `${style.space}em` : undefined,
    color: color ?? style.color,
    whiteSpace: 'pre',
    opacity: a.opacity,
    filter: a.blur > 0.001 ? `blur(${(a.blur * s).toFixed(2)}px)` : undefined,
    transform: STEADY,
  };
  if (!mask) return <div style={{...look, left: x, top: y - s + base + a.y * s}}>{children}</div>;
  // the clip box is the line itself: from a cap height above the baseline to just under the descenders, a little wider
  // than the word so overhanging letters keep their edges
  const pad = s * 0.1;
  return (
    <div style={{position: 'absolute', left: x - pad, top: y - s, width: (width ?? s * 4) + pad * 2, height: s + drop, overflow: 'hidden'}}>
      <div style={{...look, left: pad, top: base + a.y * (s + drop)}}>{children}</div>
    </div>
  );
};

/** One word at a time on one fixed centre: each replaces the last on its frame, by a cut. The films that cut on the
 * beat never move the centre. `sizes` steps the size word by word (word, word, WORD: three steps at most). */
export const Beat: React.FC<{
  words: readonly string[];
  at: readonly number[];
  /** the frame the last word goes; leave it out to hold it to the end of the shot */
  until?: number;
  style: TypeStyle;
  sizes?: readonly number[];
  x: number;
  y: number;
  colors?: readonly (string | undefined)[];
}> = ({words, at, until, style, sizes, x, y, colors}) => {
  const f = useCurrentFrame();
  let i = -1;
  at.forEach((a, k) => {
    if (f >= a) i = k;
  });
  if (i < 0 || (until !== undefined && f >= until)) return null;
  const st = {...style, size: sizes?.[i] ?? style.size};
  return <Centered text={words[i]} style={st} x={x} y={y} color={colors?.[i]} />;
};

const Centered: React.FC<{text: string; style: TypeStyle; x: number; y: number; color?: string}> = ({text, style, x, y, color}) => {
  const m = useWidths([{text, font: fontOf(style), spacing: spacing(style)}]);
  if (!m) return null;
  return (
    <Unit x={x - m[0] / 2} y={y} style={style} color={color} a={{y: 0, opacity: 1, blur: 0}}>
      {text}
    </Unit>
  );
};

/** Frames at which each character of `text` appears when typed from `at`. `cps` 20 reads as a person, 40 and up as a
 * machine. A person's steps are uneven and pause once at `pause` (a character index), as if thinking. */
export const keystrokes = (text: string, at: number, cps = 20, pause?: number, seed = 1) => {
  const step = 30 / cps;
  const out: number[] = [];
  let t = at;
  for (let i = 0; i < text.length; i++) {
    out.push(Math.round(t));
    const human = cps <= 30 ? 0.55 + rand(seed + i * 7.3) * 0.9 : 1;
    t += step * human + (text[i] === ' ' ? step * 0.4 : 0) + (i === pause ? 9 : 0);
  }
  return out;
};

/** Typed text with a caret. The caret is solid while typing and blinks (16 on, 16 off) when idle. */
export const Typed: React.FC<{
  text: string;
  keys: readonly number[];
  style: TypeStyle;
  x: number;
  y: number;
  caret?: 'bar' | 'block' | false;
  caretColor?: string;
  /** the caret goes at this frame (the line was sent) */
  done?: number;
}> = ({text, keys, style, x, y, caret = 'bar', caretColor, done}) => {
  const f = grid(useCurrentFrame());
  let n = 0;
  keys.forEach((k) => {
    if (f >= k) n++;
  });
  const shown = text.slice(0, n);
  const m = useWidths([{text: shown || ' ', font: fontOf(style), spacing: spacing(style)}]);
  if (!m) return null;
  const w = shown ? m[0] : 0;
  const last = n > 0 ? keys[n - 1] : -99;
  const idle = f - last > 6;
  const on = !idle || Math.floor((f - last) / 16) % 2 === 0;
  const s = style.size;
  return (
    <>
      <Unit x={x} y={y} style={style} a={{y: 0, opacity: 1, blur: 0}}>
        {shown}
      </Unit>
      {caret && on && (done === undefined || f < done) && (
        <div
          style={{
            position: 'absolute',
            left: x + w + s * 0.04,
            top: y - s * 0.78,
            width: caret === 'block' ? s * 0.55 : Math.max(2, s * 0.06),
            height: s * 0.92,
            background: caretColor ?? style.color,
          }}
        />
      )}
    </>
  );
};

/** The sentence edits itself: the words it keeps stay, the line slides to stay centred while the change happens (never
 * after it), the old ending rolls up and out of the line, and the new ending rolls up in, a word every 2 frames. */
export const Edit: React.FC<{
  from: readonly string[];
  to: readonly string[];
  at: number;
  style: TypeStyle;
  x: number;
  y: number;
  /** frames for one word to roll in; the films take about 6 */
  frames?: number;
  stagger?: number;
  colors?: readonly (string | undefined)[];
}> = ({from, to, at, style, x, y, frames = 7, stagger = 2, colors}) => {
  const f = useCurrentFrame();
  let keep = 0;
  while (keep < from.length && keep < to.length && from[keep] === to[keep]) keep++;
  const font = fontOf(style);
  const all = [...from, ...to.slice(keep), ' '];
  const m = useWidths(all.map((text) => ({text, font, spacing: spacing(style)})));
  if (!m) return null;
  const gap = m[all.length - 1] + (style.space ?? 0) * style.size;
  const wOld = from.map((_, i) => m[i]);
  const wNew = to.map((_, i) => (i < keep ? m[i] : m[from.length + i - keep]));
  const width = (ws: number[]) => ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
  const slide = ramp(f, at, at + frames + stagger * (to.length - keep) + 2, ease.out);
  const left = x - lerp(width(wOld), width(wNew), slide) / 2;
  const out: React.ReactNode[] = [];
  let cx = left;
  // the words that stay
  for (let i = 0; i < keep; i++) {
    out.push(
      <Unit key={`k${i}`} x={cx} y={y} style={style} color={colors?.[i]} a={{y: 0, opacity: 1, blur: 0}}>
        {from[i]}
      </Unit>,
    );
    cx += wOld[i] + gap;
  }
  const tail = cx;
  // the old ending leaves fast, all together
  if (f < at + 5) {
    let ox = tail;
    for (let i = keep; i < from.length; i++) {
      const q = ramp(f, at, at + 5, ease.leave);
      out.push(
        <Unit key={`o${i}`} x={ox} y={y} style={style} a={{y: -q * 1.05, opacity: 1, blur: q * 0.05}} mask width={wOld[i]}>
          {from[i]}
        </Unit>,
      );
      ox += wOld[i] + gap;
    }
  }
  // the new ending rolls in behind it
  let nx = tail;
  for (let i = keep; i < to.length; i++) {
    const t0 = at + 2 + (i - keep) * stagger;
    if (f >= t0) {
      const p = ramp(f, t0, t0 + frames, ease.out);
      out.push(
        <Unit key={`n${i}`} x={nx} y={y} style={style} color={colors?.[i]} a={{y: (1 - p) * 1.05, opacity: 1, blur: (1 - p) * 0.04}} mask width={wNew[i]}>
          {to[i]}
        </Unit>,
      );
    }
    nx += wNew[i] + gap;
  }
  return <>{f < at ? <Line words={from} at={-999} style={style} x={x} y={y} enter={{how: 'cut'}} colors={colors} /> : out}</>;
};

/** Letters that resolve from noise in a few hard steps (about 18 frames over 5 steps in the films). Use it for a code,
 * a number or a name that is computed, not for a headline. */
export const Decode: React.FC<{text: string; at: number; frames?: number; steps?: number; glyphs?: string; style: TypeStyle; x: number; y: number; align?: 'center' | 'left'}> = ({
  text,
  at,
  frames = 18,
  steps = 5,
  glyphs = '#%&*+=/<>0123456789ABCDEFGHJKLMNPQRSTUVWXYZ',
  style,
  x,
  y,
  align = 'left',
}) => {
  const f = grid(useCurrentFrame());
  const m = useWidths([{text, font: fontOf(style), spacing: spacing(style)}]);
  if (!m || f < at) return null;
  const step = Math.min(steps, Math.floor(((f - at) / frames) * steps));
  const shown = [...text]
    .map((ch, i) => {
      if (ch === ' ' || step >= steps) return ch;
      const done = step / steps > rand(i * 3.1 + 0.5) * 0.9;
      return done ? ch : glyphs[Math.floor(rand(i * 11.7 + step * 5.3) * glyphs.length)];
    })
    .join('');
  return (
    <Unit x={align === 'center' ? x - m[0] / 2 : x} y={y} style={style} a={{y: 0, opacity: 1, blur: 0}}>
      {shown}
    </Unit>
  );
};

// ------------------------------------------------------------------ the joins between shots
// Pure numbers a shot applies to its own transform. The films join shots by a hard cut far more than anything else;
// these are the cuts that hide themselves (docs/craft-edit.md, "Joins").

/** The hidden-cut zoom, shot A's half: scale gathers speed into the cut, 1.00 to 1 + amount over the last `frames`. */
export const zoomOut = (f: number, cut: number, amount = 0.1, frames = 8) => 1 + amount * ramp(f, cut - frames, cut, ease.in);

/** Shot B's half: it starts already moving, `amount` short of its size, and settles with `arrive`. */
export const zoomIn = (f: number, amount = 0.1, frames = 14) => 1 - amount * (1 - ramp(f, 0, frames, ease.arrive));

/** A cut that lands on the whole result after a click: start a little large (106%) and settle by 9 frames. */
export const landIn = (f: number, from = 1.06, frames = 9) => lerp(from, 1, ramp(f, 0, frames, ease.arrive));

/** A whip: how far (in frame widths) shot A has travelled into its exit, and shot B from its entry. Cut mid-blur; the
 * next shot finishes the whip in the same direction, braking: most of the way by its 4th frame, at rest by its 8th. */
export const whipOut = (f: number, cut: number, frames = 6) => gather(f, cut - frames, cut);
export const whipIn = (f: number, frames = 8) => 1 - brake(f, 0, frames);

/** One or two frames of the picture inverted before a cut. Once an act at most. */
export const flashed = (f: number, cut: number, frames = 2) => f >= cut - frames && f < cut;
