import React from 'react';
import {ease, ramp} from '../../src/engine/motion';
import {baseOf, fontOf, type TypeStyle} from '../../src/engine/type';
import {closed, downAt, homeAt, LAST, outAt, type Part, PARTS, poseOf, seat, WATCH} from './movement';
import {JOB, LEFT, MAT, NAME, say, SAY, type Theme} from './product';
import {E, LONG, PRINT} from './timing';

// What the mat shows. It is the product's screen, the ground and the place where the film speaks, all at once, so no word is on a layer above
// the picture. It is drawn twice, pale and dark, and a ring that opens from one part goes from one to the other (Film.tsx).

/** A line of print. The paper takes ink from left to right, a word at a time, and is wiped the same way. (x, y) is on the baseline. */
export const Print: React.FC<{f: number; text: string; style: TypeStyle; x: number; y: number; when: readonly [number, number]; right?: boolean}> = ({f, text, style, x, y, when: [from, to], right}) => {
  if (f < from || f > to + 30) return null;
  return (
    <div style={{position: 'absolute', [right ? 'right' : 'left']: right ? -x : x, top: y - style.size * (1 - baseOf(style)), whiteSpace: 'pre', font: fontOf(style), lineHeight: 1, letterSpacing: (style.tracking ?? -0.02) * style.size}}>
      {text.split(' ').map((w, i) => {
        const on = ramp(f, from + i * LONG.nextWord, from + i * LONG.nextWord + LONG.word, ease.inOut);
        const off = ramp(f, to + i * 2, to + i * 2 + LONG.word, ease.inOut);
        // the room above and below is for the tails of letters
        return <span key={i} style={{display: 'inline-block', clipPath: `inset(-20% ${100 - 104 * on}% -30% ${104 * off - 4}%)`}}>{i ? ` ${w}` : w}</span>;
      })}
    </div>
  );
};

/** The line round a part. A thick stroke of ink under a slightly thinner one of paper is an even outline of any shape, and it can be drawn. */
const Round: React.FC<{p: Part; f: number; t: Theme}> = ({p, f, t}) => {
  const [down, home] = [downAt(p), homeAt(p)];
  const wiped = p === LAST ? ramp(f, E.grip + 6, E.grip + 16, ease.inOut) : ramp(f, home, home + LONG.draw, ease.inOut);
  const drawn = ramp(f, down - 2, down - 2 + LONG.draw, ease.inOut);
  if (drawn <= 0 || wiped >= 1) return null;
  // it is the next one to go: its line is twice as strong
  const next = ramp(f, home - LONG.home - LONG.way, home - LONG.home, ease.out);
  const line = 4 + 5 * next;
  const dash = drawn === 1 && wiped === 0 ? {} : {pathLength: 1, strokeDasharray: `${drawn - wiped} 2`, strokeDashoffset: -wiped};
  const [gap, s] = [9, p.shape];
  return (
    <g transform={`translate(${p.lay[0]} ${p.lay[1]})`} fill="none" strokeLinecap="butt" strokeLinejoin="round">
      {'r' in s ? (
        <circle r={s.r + gap + line / 2} stroke={t.ink} strokeWidth={line} transform="rotate(-90)" {...dash} />
      ) : (
        <>
          <path d={s.d} stroke={t.ink} strokeWidth={s.w + 2 * (gap + line)} strokeLinecap="round" {...dash} />
          <path d={s.d} stroke={t.paper} fill={closed(s.d) ? t.paper : 'none'} strokeWidth={s.w + 2 * gap} strokeLinecap="round" />
        </>
      )}
    </g>
  );
};

const Number: React.FC<{p: Part; f: number}> = ({p, f}) => {
  const low = 'r' in p.shape ? p.shape.r : p.shape.low;
  const until = p === LAST ? E.flip : homeAt(p) - LONG.home;
  const when = [downAt(p) + 3, until] as const;
  // screws that lie one above the other have their numbers beside them
  if (p.kind === 'screw' && p.lay[1] > -200) return <Print f={f} text={String(p.n)} style={say(30)} x={p.lay[0] - 34} y={p.lay[1] + 11} when={when} right />;
  return <Print f={f} text={String(p.n)} style={say(30)} x={p.lay[0] - (p.n > 9 ? 17 : 8)} y={p.lay[1] + low + 46} when={when} />;
};

/** The way home: drawn from the part to its place in the watch, and used up by the part as it goes. */
const Way: React.FC<{p: Part; f: number; t: Theme}> = ({p, f, t}) => {
  const home = homeAt(p);
  if (p === LAST || f < home - LONG.home - LONG.way || f >= home) return null;
  const at = poseOf(p, f);
  const [sx, sy] = seat(p);
  const k = ramp(f, home - LONG.home - LONG.way, home - LONG.home, ease.inOut);
  return <line x1={at.x} y1={at.y} x2={p.lay[0] + (sx - p.lay[0]) * k} y2={p.lay[1] + (sy - p.lay[1]) * k} stroke={t.ink} strokeWidth={5} />;
};

/** One face of the mat, pale or dark. (0, 0) is its middle. */
export const Face: React.FC<{f: number; t: Theme}> = ({f, t}) => {
  const out = outAt(f);
  const ring = ramp(f, E.name - 6, E.name + 12, ease.inOut);
  return (
    <div style={{position: 'absolute', left: -MAT.w / 2, top: -MAT.h / 2, width: MAT.w, height: MAT.h, background: t.paper, color: t.ink}}>
      <div style={{position: 'absolute', left: MAT.w / 2, top: MAT.h / 2}}>
        <svg width={1} height={1} style={{position: 'absolute', overflow: 'visible'}}>
          {PARTS.map((p) => <Way key={p.n} p={p} f={f} t={t} />)}
          {PARTS.map((p) => <Round key={p.n} p={p} f={f} t={t} />)}
          {ring > 0 && <circle cx={WATCH[0]} cy={WATCH[1]} r={288} fill="none" stroke={t.ink} strokeWidth={8} pathLength={1} strokeDasharray={ring < 1 ? `${ring} 2` : undefined} transform={`rotate(-90 ${WATCH[0]} ${WATCH[1]})`} />}
        </svg>
        {PARTS.map((p) => <Number key={p.n} p={p} f={f} />)}

        <Print f={f} text={JOB.who} style={say(60)} x={LEFT} y={-590} when={PRINT.job} />
        <Print f={f} text={JOB.what} style={say(60, {weight: 400})} x={LEFT + 390} y={-590} when={PRINT.job} />
        <Print f={f} text={JOB.when} style={say(60)} x={910} y={-590} when={PRINT.job} right />

        <Print f={f} text={SAY.stopped[0]} style={say(44)} x={-384} y={-14} when={PRINT.stopped} />
        <Print f={f} text={SAY.stopped[1]} style={say(44)} x={-384} y={38} when={[PRINT.stopped[0] + 6, PRINT.stopped[1]]} />
        <Print f={f} text={SAY.kept} style={say(96)} x={LEFT} y={620} when={PRINT.kept} />
        <Print f={f} text={SAY.next[0]} style={say(62)} x={LEFT} y={390} when={PRINT.next} />
        <Print f={f} text={SAY.next[1]} style={say(62)} x={LEFT} y={462} when={[PRINT.next[0] + 6, PRINT.next[1]]} />
        <Print f={f} text={SAY.looks} style={say(96)} x={LEFT} y={620} when={PRINT.looks} />
        <Print f={f} text={SAY.left} style={say(17, {tracking: -0.01})} x={LAST.lay[0] + 36} y={LAST.lay[1] - 14} when={PRINT.left} />

        {/* how many are out of the watch: the one number a repairer wants to see at nought */}
        {out > 0 && f < E.grip && (
          <div style={{position: 'absolute', left: 636, top: -110, whiteSpace: 'pre', display: 'flex', alignItems: 'baseline', gap: 18}}>
            <span style={{font: fontOf(say(170, {weight: 400})), lineHeight: 1, letterSpacing: -6, fontVariantNumeric: 'tabular-nums'}}>{out}</span>
            <span style={{font: fontOf(say(44)), lineHeight: 1}}>{SAY.out}</span>
          </div>
        )}

        <Print f={f} text={NAME} style={say(230, {tracking: -0.035})} x={-262} y={30} when={PRINT.name} />
        <Print f={f} text={SAY.line} style={say(96, {weight: 400})} x={-250} y={170} when={PRINT.line} />
        <Print f={f} text={SAY.what} style={say(60, {weight: 400})} x={-248} y={262} when={PRINT.what} />
      </div>
    </div>
  );
};
