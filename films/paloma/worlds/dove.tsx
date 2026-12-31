import React from 'react';
import {AbsoluteFill} from 'remotion';
import {flow, go} from '../../../src/engine/flow';
import {clamp01, lerp, rand} from '../../../src/engine/motion';
import {ASK, askWide, Bird, C, Fold, H, NAME, Page, TONE, W, X, Y, mix, over, say, type Tone, LAST} from '../kit';
import {between, feather, mark, SEVEN, type Strip} from '../shape';
import {E, ROWS} from '../timing';
import {Clash} from './clash';
import {Dusk} from './dusk';
import {Knit} from './knit';
import {Lit} from './stage';
import {Yard} from './yard';
import {Zip} from './zip';

// Bars 15 to 18. "<<<<<<<", "=======", ">>>>>>>": the three lines that Git leaves in a file, put side by side in the order it writes them. They are a wing, a tail and a wing.

const PITCH = 82, HALF = 74;
/** Where the middle of letter `c` of the 21 is. */
const cell = (c: number) => X + (c - 10) * PITCH + (c < 7 ? -26 : c > 13 ? 26 : 0);
const BIRD = {x: X, y: 452, k: 0.74};
/** The mark for strip `i` of a wing as it stands in the row, in the bird's own measure. The outmost strip is the first letter of the line. */
const letter = (i: number): Strip => mark((cell(SEVEN - 1 - i) - PITCH * 0.36 - BIRD.x) / BIRD.k, (Y - BIRD.y) / BIRD.k, HALF / BIRD.k, 34 / BIRD.k, 50);

/** The order in which the seven "=" come: from the middle outwards. */
const INNER = [10, 9, 11, 8, 12, 7, 13];
/** The seven places that the film has been to, in the state in which each of them was settled. */
const PLACES: readonly ((f: number) => React.ReactNode)[] = [
  () => <Lit />,
  (f) => <Clash f={E.squeeze + 6 + f} bare />,
  () => <Clash f={E.asks - 10} bare />,
  () => <Zip f={E.dusk - 20} bare />,
  (f) => <Dusk f={E.wing - 40 + f} bare />,
  () => <Yard f={E.slack - 16} bare />,
  () => <Knit f={E.dark - 10} bare />,
];
/** How wide the strip is with the last request on it and how many are left. */
const BAR = {w: askWide(LAST.length)};
/** On every beat the two marks part in the middle of the frame, and between them is one of the seven places. A letter of each kind stays behind in the row. */
export const Row: React.FC<{f: number}> = ({f}) => {
  const off = go(f, E.off - 1, 0.5), band = go(f, E.row1 + 3, 0.3), wide = lerp(BAR.w / 2, X + 90, go(f, E.row1 + 3, 0.38)), tall = lerp(ASK.h / 2, 136, band), high = lerp(ASK.y, Y, go(f, E.row1 + 2, 0.36));
  const violet = (i: 0 | 1, dark: string) => mix(mix(TONE.ask[i], TONE.ink[i], go(f, E.row1 + 4, 0.34)), dark, off);
  const dim = (T: Tone): Tone => [mix(T[0], '#170A28', off), mix(T[1], '#0E0419', off)];
  return (
    <AbsoluteFill>
      {ROWS.map((at, n) => {
        if (!n) return f < E.row2 + 20 && f >= E.row1 + 10 ? <Lit key={n} /> : null;
        // the door: a diamond with the angle of the marks, that goes on past the edges of the frame
        const x = 2250 * go(f, at + 2, 0.25), next = ROWS[n + 1] ?? Infinity;
        if (x < 4 || f > next + 20) return null;
        const y = x * Math.tan((50 * Math.PI) / 180);
        return (
          <React.Fragment key={n}>
            <AbsoluteFill style={{clipPath: x > 2150 ? undefined : `polygon(${X - x}px ${Y}px, ${X}px ${Y - y}px, ${X + x}px ${Y}px, ${X}px ${Y + y}px)`}}>{PLACES[n](f - at)}</AbsoluteFill>
            {x < 2100 && <Page><g filter={over('high')}>{[false, true].map((flip) => <Fold key={String(flip)} s={mark(-x - 24, 0, 1300, 74, 50)} flip={flip} tone={flip ? TONE.them : TONE.you} lines={4} />).map((node, i) => <g key={i} transform={`translate(${X} ${Y})`}><clipPath id={`door-${n}-${i}`}><rect x={i ? 0 : -3000} y={-3000} width={3000} height={6000} /></clipPath><g clipPath={`url(#door-${n}-${i})`}>{node}</g></g>)}</g></Page>}
          </React.Fragment>
        );
      })}
      <AbsoluteFill style={{background: '#0A0312', opacity: off}} />
      <Page>
        {/* the strip that you typed on comes up, and is the line that the marks stand on */}
        {f >= E.row1 - 4 && <g filter={over('far')} transform={`translate(${X} ${high})`}><path d={`M${-wide} 0L${-wide + 40} ${-tall}H${wide - 40}L${wide} 0Z`} fill={violet(0, '#12061F')} /><path d={`M${-wide} 0L${-wide + 40} ${tall}H${wide - 40}L${wide} 0Z`} fill={violet(1, '#0A0312')} /></g>}
        {ROWS.map((at, n) => {
          // the two marks shoot up out of the band, and then they part
          const late = n ? 0 : 8, p = go(f, at + 1 + late, 0.36), up = go(f, at - 3 + late, 0.62);
          if (up < 0.02) return null;
          const s = between(mark(-30, 0, 420 * up, 96 * Math.min(1, 1.6 * up), 50), mark(cell(n) - X - PITCH * 0.36, 0, HALF, 34, 50), p);
          const lift = p < 0.7 ? 'high' : 'mid', q = go(f, at + 3 + late, 0.4), T = [mix('#D9C6F2', '#170A28', off), mix('#A98BD6', '#0E0419', off)];
          return (
            <g key={n} transform={`translate(${X} ${high})`}>
              <g filter={over('mid')}>{[-1, 1].map((d) => <rect key={d} x={cell(INNER[n]) - X - 30 * q} y={d * lerp(0, 21, q) - 12} width={60 * q} height={24} fill={T[d < 0 ? 0 : 1]} />)}</g>
              <Fold s={s} tone={dim(TONE.you)} lines={5} lift={lift} /><Fold s={s} flip tone={dim(TONE.them)} lines={5} lift={lift} />
            </g>
          );
        })}
      </Page>
    </AbsoluteFill>
  );
};

/** How high the wings are: up on the break, and then one stroke to a bar. */
const beat = (f: number) => flow(f, [[0, 0.66], [E.open + 15, 0.02, 0.3], [E.open + 31, 0.6, 0.26], [E.open + 47, 0.1, 0.24], [E.flock - 3, 0.66, 0.26], [E.flock + 11, -0.18, 0.28], [E.flock + 30, 0.52, 0.2]]);

/** Forty-three of them are small, and the one that asked is large: forty-four in all. */
const FLOCK = 47;
/** Where the small ones are in the air. They begin anywhere and then make room for each other, for the large one and for its name. */
const PERCH: readonly (readonly [number, number, number])[] = (() => {
  const at = Array.from({length: FLOCK}, (_, n) => { const side = n % 2 ? 1 : -1; return [X + side * (430 + 500 * rand(n * 7 + 1)), 90 + 940 * rand(n * 11 + 4), lerp(0.075, 0.13, rand(n * 5 + 1) ** 1.4)] as [number, number, number]; });
  for (let turn = 0; turn < 240; turn++) {
    at.forEach((a, i) => {
      for (let j = 0; j < i; j++) {
        const b = at[j], dx = a[0] - b[0], dy = 1.35 * (a[1] - b[1]), d = Math.hypot(dx, dy) || 1, room = 172;
        if (d < room) { const p = (0.3 * (room - d)) / d; a[0] += dx * p; b[0] -= dx * p; a[1] += dy * p; b[1] -= dy * p; }
      }
      const side = Math.sign(a[0] - X) || 1, near = a[1] < 400 ? 640 - 0.1 * a[1] : 480;
      a[0] = X + side * Math.min(X - 70, Math.max(near, Math.abs(a[0] - X))); a[1] = Math.min(H - 20, Math.max(110, a[1]));
    });
  }
  return at;
})();
const Small: React.FC<{n: number; f: number}> = ({n, f}) => {
  const [px, py, k] = PERCH[n], side = Math.sign(px - X), q = rand(n * 5 + 1);
  const t = f - E.flock - 10 * rand(n * 3 + 7) + 4;
  if (t < -6) return null;
  const rise = 1 - Math.exp(-0.06 * (t + 6));
  const x = px + 90 * side * (rise - 1), y = lerp(py + H, py + 8, rise);
  // at the end each of them stops beating and glides, and nothing in the frame is unsettled any more
  const calm = go(f, E.flock + 24 + 9 * rand(n * 13 + 2), 0.2);
  const w = lerp(0.42, 0.3, calm) + 0.55 * (1 - calm) * Math.sin((f / (12 + 5 * (1 - q)) + rand(n * 11 + 3)) * 2 * Math.PI);
  return (
    <g transform={`translate(${x} ${y}) rotate(${side * 9}) scale(${k})`} filter={over(q > 0.6 ? 'mid' : 'low')}>
      <path d="M0 -190L-52 -60L-40 170L0 380Z" fill="#fff" /><path d="M0 -190L52 -60L40 170L0 380Z" fill={side < 0 ? TONE.whiteYou[1] : TONE.whiteThem[1]} />
      {[6, 3].map((i) => <g key={i}><Fold s={{...feather(i, w), w: 100}} tone={['#FFFFFF', TONE.whiteYou[1]]} lines={0} /><Fold s={{...feather(i, w), w: 100}} flip tone={['#FFFFFF', TONE.whiteThem[1]]} lines={0} /></g>)}
    </g>
  );
};
export const Dove: React.FC<{f: number}> = ({f}) => {
  const open = go(f, E.open + 1, 0.4), up = beat(f), drag = 20 * (beat(f - 3) - up);
  const back = (y: number, tag: number) => go(f, tag, 0.38) * y;
  return (
    <AbsoluteFill>
      <Page>
        <rect width={X + 1} height={H} fill={mix('#0A0312', C.you, clamp01(open * 3))} /><rect x={X} width={X} height={H} fill={mix('#0A0312', C.them, clamp01(open * 3))} />
        {/* what the wings push away: the same marks, one behind the other */}
        {([0, 1] as const).map((side) => (
          <g key={side} clipPath={`url(#half-${side})`}>
            <clipPath id={`half-${side}`}><rect x={side ? X : -200} y={-300} width={X + 200} height={H + 600} /></clipPath>
            {[0, 1, 2, 3, 4].map((i) => { const k = go(f, E.open + 1, 0.3, 1.3 * (4 - i)); const c = side ? C.them : C.you, deep = side ? '#0069C6' : '#C63D00'; const a = 0.62 - 0.13 * i; const x = -(X - 120) * k + 60 + 178 * i * k; return <g key={i} transform={`translate(${X} 0)`}><Fold s={mark(x, 540, 1300, 260, 52)} flip={side === 1} tone={[mix(c, deep, a * 0.75), mix(c, deep, a * 1.2)]} lines={4} fine={0.1} lift="high" /></g>; })}
          </g>
        ))}
        {f > E.flock - 8 && Array.from({length: FLOCK}, (_, n) => <Small key={n} n={n} f={f} />)}
        {/* "=======" comes together and is the tail */}
        {f < E.open + 16 && <g filter={over('mid')}>{Array.from({length: SEVEN * 2}, (_, n) => {
          const c = n >> 1, d = n % 2 ? 1 : -1, k = go(f, E.open + 3, 0.36, 0.4 * Math.abs(c - 3)), fan = (c - 3) * 9 + d * 2.5;
          return <g key={n} transform={`translate(${lerp(cell(c + SEVEN), BIRD.x + 5 * (c - 3), k)} ${lerp(Y + 21 * d, BIRD.y + 215 * BIRD.k, k)}) rotate(${(c < 3 ? 1 : c > 3 ? -1 : 0) * (90 - Math.abs(fan)) * k})`}><path d={`M${-lerp(30, 90, k)} -12H${lerp(30, 90, k)}V12H${-lerp(30, 90, k)}Z`} fill={d < 0 ? '#FFFFFF' : TONE.white[1]} /></g>;
        })}</g>}
        <Bird {...BIRD} y={BIRD.y + 26 * (up - 0.5)} up={up} drag={drag} spread={go(f, E.open + 6, 0.36)} head={go(f, E.open + 6, 0.4)} white={go(f, E.open + 1, 0.42)} lift="high"
          strip={(_, i, s) => between(letter(i), s, go(f, E.open + 2, 0.36, 0.45 * (6 - i)))} />
      </Page>
      <div style={{...say(196, '#FFFFFF', 640), position: 'absolute', left: 0, width: W, textAlign: 'center', top: 752, clipPath: `inset(calc(${100 - back(100, E.name)}% + ${40 - back(40, E.name)}px) 0 -40px 0)`, transform: `translateY(${70 - back(70, E.name)}px)`}}>{NAME}</div>
      <div style={{...say(64, '#FFFFFF', 600), position: 'absolute', left: 0, width: W, textAlign: 'center', top: 944, clipPath: `inset(calc(${100 - back(100, E.line)}% + ${20 - back(20, E.line)}px) 0 -20px 0)`, transform: `translateY(${40 - back(40, E.line)}px)`}}>Merge conflicts, settled.</div>
    </AbsoluteFill>
  );
};
