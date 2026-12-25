import React from 'react';
import {ease, ramp} from '../../src/engine/motion';
import {fontOf, type TypeStyle} from '../../src/engine/type';
import {along, closed, downAt, homeAt, LAST, outAt, type Part, PARTS, shown, slow, wayAt, WATCH} from './movement';
import {JOB, LEFT, MAT, NAME, say, SAY, type Theme} from './product';
import {E, LONG, PRINT, TICK} from './timing';

/** How thick the mat draws. The widest view shows it at two thirds. */
const LINE = 6;

// What the mat shows. It is the product's screen, the ground and the place where the film speaks, all at once, so no word is on a layer above
// the picture. It is drawn twice, pale and dark, and a ring that opens from one part goes from one to the other (Film.tsx).

/** A line that the mat writes as it draws round a part: the outline of each letter first, one letter after the other, and then the ink in it. It
 * takes a line back the other way round and all at once. (x, y) is on the baseline. */
export const Print: React.FC<{f: number; t: Theme; text: string; style: TypeStyle; x: number; y: number; when: readonly [number, number]; right?: boolean}> = ({f, t, text, style, x, y, when: [from, to], right}) => {
  if (f < from || f >= to + LONG.unwrite) return null;
  const gone = ramp(f, to, to + LONG.unwrite, ease.inOut);
  // longer than the outline of any letter
  const round = 5.2 * style.size;
  return (
    <text x={x} y={y} textAnchor={right ? 'end' : 'start'} strokeLinejoin="round" style={{font: fontOf(style), letterSpacing: (style.tracking ?? -0.02) * style.size, whiteSpace: 'pre', fill: t.ink, stroke: t.ink}}>
      {[...text].map((ch, i) => {
        const p = ramp(f, from + i * LONG.nextLetter, from + i * LONG.nextLetter + LONG.letter, ease.linear);
        const line = Math.min(p / 0.7, 1) * (1 - ramp(gone, 0.3, 1, ease.linear));
        const ink = ramp(p, 0.55, 1, ease.inOut) * (1 - ramp(gone, 0, 0.5, ease.linear));
        return (
          <tspan key={i} fillOpacity={ink} strokeWidth={0.03 * style.size * (1 - ink)} strokeOpacity={line > 0 && ink < 1 ? 1 : 0} strokeDasharray={`${line * round} ${2 * round}`}>
            {ch}
          </tspan>
        );
      })}
    </text>
  );
};

/** The line round a part. A thick stroke of ink under a slightly thinner one of paper is an even outline of any shape, and it can be drawn. */
const Round: React.FC<{p: Part; f: number; t: Theme}> = ({p, f, t}) => {
  const [down, home] = [downAt(p), homeAt(p)];
  const wiped = p === LAST ? ramp(f, E.grip + 6, E.grip + 16, ease.inOut) : ramp(f, home, home + LONG.draw, ease.inOut);
  const drawn = ramp(f, down - 1, down - 1 + (slow(p) ? LONG.drawSlow : LONG.draw), ease.inOut);
  if (drawn <= 0 || wiped >= 1) return null;
  // it is the next one to go: its line is twice as strong
  const next = ramp(f, home - LONG.home - TICK, home - LONG.home, ease.out);
  const line = LINE * (1 + next);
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

const Number: React.FC<{p: Part; f: number; t: Theme}> = ({p, f, t}) => {
  const low = 'r' in p.shape ? p.shape.r : p.shape.low;
  const until = p === LAST ? E.flip : homeAt(p) - LONG.home;
  const when = [downAt(p) + 3, until] as const;
  // screws that lie one above the other have their numbers beside them
  if (p.kind === 'screw' && p.lay[1] > -200) return <Print f={f} t={t} text={String(p.n)} style={say(38)} x={p.lay[0] - 42} y={p.lay[1] + 14} when={when} right />;
  return <Print f={f} t={t} text={String(p.n)} style={say(38)} x={p.lay[0] - (p.n > 9 ? 21 : 10)} y={p.lay[1] + low + 54} when={when} />;
};

/** The way home, one at a time: it runs ahead of the part, from its outline into the watch, and the part uses it up as it goes. */
const Way: React.FC<{p: Part; f: number; t: Theme}> = ({p, f, t}) => {
  const home = homeAt(p);
  // the first is drawn while everything still lies there, each of the others when the one before it is in
  const from = p.n === PARTS.length ? home - LONG.home - LONG.way : home - E.everyWay;
  if (!shown(p) || f < from || f >= home) return null;
  const [tail, tip] = [along(p, f), ramp(f, from, from + LONG.way, ease.inOut)];
  if (tip <= tail) return null;
  const points = Array.from({length: 41}, (_, i) => wayAt(p, tail + ((tip - tail) * i) / 40));
  return <path d={`M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`} fill="none" stroke={t.ink} strokeWidth={2 * LINE} strokeLinejoin="round" />;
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
          {ring > 0 && <circle cx={WATCH[0]} cy={WATCH[1]} r={288} fill="none" stroke={t.ink} strokeWidth={2 * LINE} pathLength={1} strokeDasharray={ring < 1 ? `${ring} 2` : undefined} transform={`rotate(-90 ${WATCH[0]} ${WATCH[1]})`} />}
          {PARTS.map((p) => <Number key={p.n} p={p} f={f} t={t} />)}

          <Print f={f} t={t} text={JOB.who} style={say(72)} x={LEFT} y={-590} when={PRINT.job} />
          <Print f={f} t={t} text={JOB.what} style={say(72, {weight: 400})} x={LEFT + 468} y={-590} when={PRINT.job} />
          <Print f={f} t={t} text={JOB.when} style={say(72)} x={910} y={-590} when={PRINT.job} right />

          <Print f={f} t={t} text={SAY.stopped[0]} style={say(44)} x={-384} y={-14} when={PRINT.stopped} />
          <Print f={f} t={t} text={SAY.stopped[1]} style={say(44)} x={-384} y={38} when={[PRINT.stopped[0] + 8, PRINT.stopped[1]]} />
          <Print f={f} t={t} text={SAY.kept} style={say(96)} x={LEFT} y={620} when={PRINT.kept} />
          <Print f={f} t={t} text={SAY.next[0]} style={say(62)} x={LEFT} y={390} when={PRINT.next} />
          <Print f={f} t={t} text={SAY.next[1]} style={say(62)} x={LEFT} y={462} when={[PRINT.next[0] + 9, PRINT.next[1]]} />
          <Print f={f} t={t} text={SAY.looks} style={say(96)} x={LEFT} y={620} when={PRINT.looks} />
          <Print f={f} t={t} text={SAY.left} style={say(17, {tracking: -0.01})} x={LAST.lay[0] + 36} y={LAST.lay[1] - 25} when={PRINT.left} />

          <Print f={f} t={t} text={NAME} style={say(230, {tracking: -0.035})} x={-262} y={30} when={PRINT.name} />
          <Print f={f} t={t} text={SAY.line} style={say(96, {weight: 400})} x={-250} y={170} when={PRINT.line} />
          <Print f={f} t={t} text={SAY.what} style={say(72, {weight: 400})} x={-250} y={276} when={PRINT.what} />
        </svg>

        {/* how many are out of the watch: the one number a repairer wants to see at nought */}
        {out > 0 && f < E.grip && (
          <div style={{position: 'absolute', left: 630, top: -140, whiteSpace: 'pre', display: 'flex', alignItems: 'baseline', gap: 18}}>
            <span style={{font: fontOf(say(212, {weight: 400})), lineHeight: 1, letterSpacing: -8, fontVariantNumeric: 'tabular-nums'}}>{out}</span>
            <span style={{font: fontOf(say(58)), lineHeight: 1}}>{SAY.out}</span>
          </div>
        )}
      </div>
    </div>
  );
};
