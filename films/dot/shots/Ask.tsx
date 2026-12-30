import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp01, ease, lerp, pluck, press, ramp} from '../../../src/engine/motion';
import {zoomed} from '../../../src/engine/shapes';
import {Dot, Folder, type P, playSign, Sheet, Speak, useLetters} from '../kit';
import {C, H, MONO, SAY, W} from '../theme';
import {T} from '../timing';

// A play button as large as the frame shrinks until it is the dot somebody types with. It writes one line, larger than the frame, that runs
// away to the left as it grows; it is the button that sends the line, and reels all of it back in. Then the agent is at work, and the dot is
// the mark in front of each file.

const E = T.ask.events;
const FACE = {size: 330, weight: 500, track: -0.04};
const X = 132;
const LINE = {text: 'Make us a launch film for our robot arm.', y: 652, mid: 540, words: [12, 16, 20, 24, 32, 40, 44, 48, 56]};
const CARET = 76;
/** The dot writes on from here: the line runs away under it. */
const HOLD = 1530;
const BUTTON = 168;
/** Under the line at the top the frame belongs to the files, one band each. The one the dot has just landed on takes nearly all of it, and presses the ones before
 * it together to this height each. */
const TOP = 386;
const SHUT = 104;
/** Each file is read on the ground of a place the film is about to go to. */
const GROUNDS = [[C.cobalt, C.white], [C.green, C.white], [C.pink, C.wine], [C.yellow, C.ink]];
/** What the agent does first: the kit's own guide, the product's own code, and two files of the film. */
const WORK = [
  {did: 'read', file: 'launch-film-kit/AGENTS.md'},
  {did: 'read', file: 'elbow/src/Joint.tsx'},
  {did: 'made', file: 'films/elbow/timing.ts'},
  {did: 'made', file: 'films/elbow/shots/Joint.tsx'},
].map((w, i) => ({...w, i, top: TOP + SHUT * i, at: E.work[i]}));
/** The name of an open file, and of one that is pressed together. */
const [BIG, SMALL] = [100, 50];
const MARK = {x: X + 34, r: 40, up: 34};
const openLine = (i: number) => (WORK[i].top + H) / 2 + 74;
/** Where the dot is when the screenshot comes: in front of the last file. The next shot starts from here. */
export const SENT = {x: MARK.x, y: openLine(3) - MARK.up, r: MARK.r};
/** The band of the last file: the next shot turns it into the window of the screenshot. */
export const LASTBAND = {x: 0, y: WORK[3].top, w: W, h: H - WORK[3].top + 1};

const SAYS = 'Your agent reads launch film kit.';

/** The right edge of band i: when the next shot opens, they leave to the left, the last one first. */
const edgeOf = (i: number, f: number, out: number) => W * (1 - ramp(f, out + (3 - i) * 0.8, out + 7 + (3 - i) * 0.8, ease.in));
/** The first file's colour opens from the dot over the whole frame, and the line at the top stands on it. */
const flood = (f: number) => ramp(f, WORK[0].at - 2, WORK[0].at + 6, ease.inOut);

/** The agent's work, a file on every half beat, each read in a colour of its own. The dot lands, the band springs open under it, and the others give
 * way. It is still there when the next shot opens over it. */
export const Work: React.FC<{f: number; out?: number}> = ({f, out = 1e6}) => (
  <g style={{fontFamily: MONO, fontWeight: 400, whiteSpace: 'pre'}} fill={C.white}>
    {f >= WORK[0].at - 2 && <rect x={0} y={lerp(openLine(0) - MARK.up, -1, flood(f))} width={edgeOf(0, f, out)} height={lerp(0, H + 2, flood(f))} fill={GROUNDS[0][0]} />}
    <Speak f={f} at={E.says} out={out} text={SAYS} x={X - 4} y={262} face={{size: 122, track: -0.035}} fill={C.white} rate={0.28} />
    {WORK.map((w, i) => {
      if (f < w.at - 2) return null;
      const next = WORK[i + 1]?.at ?? 1e6;
      const open = ramp(f, w.at - 2, w.at + 5, ease.out);
      const shut = ramp(f, next - 2, next + 5, ease.out);
      // it is a spring: every band above gives when the dot lands, and comes back
      const give = WORK.slice(i).reduce((v, n) => v - 26 * pluck(f, n.at + 1, 2.6), 0);
      const from = w.top + SHUT * 1.6;
      const top = lerp(from, w.top + give, open);
      const foot = lerp(from, H + 1, open);
      const size = lerp(BIG, SMALL, shut);
      const line = lerp(openLine(i), w.top + give + SHUT / 2 + 17, shut);
      // the last name goes back into the dot before its band moves on
      const eaten = i === 3 ? ramp(f, out - 4, out, ease.in) : 0;
      const n = clamp01((f - w.at) / (i === 3 ? 4 : 7)) * (1 - eaten);
      return (
        <g key={w.file}>
          {i > 0 && (i < 3 || f < out) && <rect x={0} y={top} width={edgeOf(i, f, out)} height={foot - top} fill={GROUNDS[i][0]} />}
          <g opacity={i === 3 && f >= out ? 0 : 1 - ramp(f, out, out + 5, ease.in)} fill={GROUNDS[i][1]}>
            {f >= w.at && <text opacity={1 - eaten} x={X + 112} y={lerp(line - 122, line, shut)} style={{fontSize: lerp(56, SMALL, shut)}}>{w.did}</text>}
            <text x={X + 112 + 152 * Math.min(1, shut * 2.2)} y={line} style={{fontSize: size, letterSpacing: '-0.02em'}}>{w.file.slice(0, Math.ceil(n * w.file.length))}</text>
          </g>
        </g>
      );
    })}
  </g>
);

/** How many letters are out at frame f: a word leaves the dot in one go, on its own sixteenth. */
const typed = (f: number) => {
  const words = LINE.text.split(' ');
  return words.reduce((n, w, i) => n + (w.length + (i < words.length - 1 ? 1 : 0)) * ramp(f, LINE.words[i], LINE.words[i] + 5 + w.length * 0.9, ease.inOut), 0);
};
/** Nothing until v is positive, then v, without a corner between the two. */
const over = (v: number) => 70 * Math.log1p(Math.exp(Math.min(400, v / 70)));

export const Ask: React.FC = () => {
  const f = useCurrentFrame();
  const xs = useLetters(LINE.text, FACE);
  if (!xs) return null;
  const chars = [...LINE.text];
  const total = xs[chars.length];
  const pen = (t: number) => {
    const n = typed(t);
    const i = Math.min(chars.length - 1, Math.floor(n));
    return X + lerp(xs[i], xs[i + 1], n - i) + CARET + 26;
  };
  /** How far the line has run to the left; when it is sent, it is reeled in again. */
  const reel = (t: number) => total * ramp(t, E.eat, E.eat + 12, ease.in);
  const run = (t: number) => over(pen(t) - HOLD) - reel(t);

  const at = (t: number): readonly [number, number, number] => {
    const open = ramp(t, E.shrink, E.type, ease.travel);
    const start: P = [lerp(960, X + CARET + 26, open), LINE.mid];
    const x = t <= E.type ? start[0] : pen(t) - over(pen(t) - HOLD);
    const grow = ramp(t, E.send, E.send + 9, ease.out);
    const gulp = ramp(t, E.eat, E.eat + 5, ease.out) * (1 - ramp(t, E.eat + 5, E.work[0] - 1, ease.inOut));
    const r = (t < E.send ? zoomed(1260, CARET, open) : lerp(CARET, BUTTON, grow)) * (1 - 0.2 * press(t, E.press)) * (1 + 0.22 * gulp);
    // back along the line to the first file, and down from file to file
    const go = ramp(t, E.work[0] - 9, E.work[0] + 1, ease.inOut);
    if (go <= 0) return [x, LINE.mid, r];
    const line = WORK.slice(1).reduce((v, w) => lerp(v, openLine(w.i), ramp(t, w.at - 4, w.at + 1, ease.inOut)), openLine(0)) - MARK.up;
    const hit = WORK.reduce((v, w) => v + pluck(t, w.at, 3), 0);
    return [lerp(x, MARK.x, go), lerp(LINE.mid, line, go ** 2.4), lerp(r, MARK.r + 12 * hit, go)];
  };
  const dot = at(f);
  const off = run(f);
  // the line is as soft as it is fast
  const soft = Math.min(f < E.eat ? 9 : 30, Math.abs(run(f + 0.25) - run(f - 0.25)) * 0.1);
  const sign = 1 - ramp(f, 1, 10, ease.inOut);
  const arrow = ramp(f, E.send + 2, E.send + 9, ease.out) * (1 - ramp(f, E.press + 1, E.press + 6, ease.in));
  const n = typed(f);

  return (
    <AbsoluteFill style={{background: C.black}}>
      <Sheet>
        <defs>
          <filter id="ask-run" filterUnits="userSpaceOnUse" x={-300} y={260} width={2520} height={560}><feGaussianBlur stdDeviation={`${soft.toFixed(2)} 0`} /></filter>
        </defs>
        <Folder f={f} at={E.type - 2} out={E.eat} name="elbow" x={X + 10} y={318} fill={C.white} />
        {f < E.work[0] && (
          <g filter={soft > 1.5 ? 'url(#ask-run)' : undefined}>
            {chars.map((c, i) => {
              const out = clamp01((n - i) * 0.9);
              const mid = X + (xs[i] + xs[i + 1]) / 2 - off;
              // it comes out of the dot, and goes back into it
              const near = f < E.eat ? 1 : clamp01((dot[0] - mid) / 260);
              if (out <= 0 || c === ' ' || mid < -300 || near <= 0) return null;
              return (
                <text key={i} transform={`translate(${mid} ${LINE.mid}) scale(${lerp(0.2, 1, ease.out(out)) * near})`} y={LINE.y - LINE.mid} textAnchor="middle" style={{fontFamily: SAY, fontSize: FACE.size, fontWeight: lerp(300, FACE.weight, out), fill: C.white}}>
                  {c}
                </text>
              );
            })}
          </g>
        )}
        <Work f={f} out={T.ask.to - T.ask.from} />
        <Dot f={f} at={at} lean={f < E.type ? 0 : 1}>
          {sign > 0 && <path d={playSign(dot[2] * 0.42 * sign, dot[2] * 0.05)} fill={C.white} />}
          {arrow > 0 && (
            <path d={`M0 ${50 * arrow}V${-50 * arrow}M${-44 * arrow} ${-8}L0 ${-52 * arrow}L${44 * arrow} ${-8}`} fill="none" stroke="#fff" strokeWidth={21} strokeLinecap="round" strokeLinejoin="round" opacity={clamp01(arrow * 2)} />
          )}
        </Dot>
      </Sheet>
    </AbsoluteFill>
  );
};
