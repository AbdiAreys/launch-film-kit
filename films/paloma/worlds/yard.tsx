import React from 'react';
import {AbsoluteFill} from 'remotion';
import {go} from '../../../src/engine/flow';
import {clamp01, lerp, swell} from '../../../src/engine/motion';
import {Ask, C, CODE, Fold, Ride, H, Page, TONE, W, mix, over, type Tone} from '../kit';
import {SEVEN, line, mark, type P} from '../shape';
import {E} from '../timing';
import {behindNear} from './dusk';

// Bars 9 and 10. A yard from above: seven tracks of yours come down and seven of Jonah's come up, ">>>>>>>", and there is one way on. Two people have put a route into the same list.

const LINE = 500, SLOPE = 50 * (Math.PI / 180);
const joinX = (i: number) => 330 + i * 118;
/** Threads of the next world: where each of the 28 rails goes when the tracks go slack. */
export const ROWS_Y = (n: number) => ((Math.floor(n * 0.75) + 0.5) * H) / 21;

/** Where a thing is that has gone `s` past the place where its track meets the line (minus: still on its own track). `slack` 1: the track is a straight thread at `y`. */
const on = (i: number, up: boolean, s: number, slack = 0, y = LINE): [number, number, number] => {
  const R = 130, x0 = joinX(i), a = SLOPE * (1 - slack);
  const arm = (d: number): P => [x0 - d * Math.cos(a), LINE + (up ? -1 : 1) * d * Math.sin(a)];
  let p: P, turn: number;
  if (s <= -R) { p = arm(-s); turn = (up ? 1 : -1) * a; }
  else if (s >= R) { p = [x0 + s, LINE]; turn = 0; }
  else { const t = (s + R) / (2 * R), A = arm(R), B: P = [x0, LINE], D: P = [x0 + R, LINE]; p = [0, 1].map((k) => (1 - t) ** 2 * A[k] + 2 * t * (1 - t) * B[k] + t * t * D[k]) as P; turn = (up ? 1 : -1) * a * (1 - t); }
  return [p[0], p[1] + (y - LINE) * slack, turn];
};
const STEPS = [-1500, -900, -500, -300, -130, -95, -62, -30, 0, 30, 62, 95, 130, 700, 2200];
const rail = (i: number, up: boolean, off: number, slack: number, y: number): P[] => STEPS.map((s) => { const [x, yy, a] = on(i, up, s, slack, y); const o = off * (1 - slack); return [x - o * Math.sin(a), yy + o * Math.cos(a)]; });

const LEN = 176, PIT = 190;
const CARS = ['/coupon', '/vat', '/gift', '/rates', '/points', '/taxes'].map((name, k) => ({name, up: k % 2 === 0, track: [6, 6, 5, 4, 3, 2][k], slot: 1822 - PIT * k}));
/** The strip is the engine: it comes onto the line behind the last of them, pushes them together and then takes the whole train away. */
const ENGINE = {x: 392, k: 0.7};
const engine = (f: number, off: number) => {
  const k = go(f, E.coupled - 12, 0.3), hit = go(f, E.coupled, 0.5);
  return {x: lerp(960, ENGINE.x - 96, go(f, E.coupled - 15, 0.3)) + 96 * hit + 2900 * off, y: lerp(948, LINE, k), k: lerp(1, ENGINE.k, k), turn: 13 * Math.sin(Math.PI * k)};
};

/** The wagons are lighter than the marks, because there are words on them. */
const PAINT: {you: Tone; them: Tone} = {you: ['#FF9F68', '#FF7A2B'], them: ['#74D0FF', '#35B2FF']};
const Car: React.FC<{x: number; y: number; turn: number; T: Tone; name?: string; long?: number}> = ({x, y, turn, T, name, long = LEN}) => (
  <g transform={`translate(${x} ${y}) rotate(${(turn * 180) / Math.PI})`}>
    <g filter={over('mid')}>
      <path d={`M${-long / 2} 0V-41H${long / 2 - 12}L${long / 2} -29V0Z`} fill={T[0]} /><path d={`M${-long / 2} 0V41H${long / 2 - 12}L${long / 2} 29V0Z`} fill={T[1]} />
    </g>
    <path d={`M${-long / 2 + 12} -29H${long / 2 - 18}M${-long / 2 + 12} 29H${long / 2 - 18}`} stroke={C.ink} strokeOpacity={0.22} strokeWidth={2.5} />
    {name && <text x={-4} y={12} textAnchor="middle" style={{fontFamily: CODE, fontWeight: 500, fontSize: 35}} fill={C.ink}>{name}</text>}
  </g>
);

export const Yard: React.FC<{f: number; bare?: boolean}> = ({f, bare}) => {
  const slack = Math.min(1, 1.08 * go(f, E.slack - 1, 0.46)), off = go(f, E.slack - 2, 0.26);
  const tracks = Array.from({length: 14}, (_, n) => ({n, i: 6 - (n >> 1), up: n % 2 === 0}));
  // the push runs through the train from the back, and what stood loose is one train
  const loose = (k: number) => -(34 + 11 * k) * (1 - go(f, E.coupled + 1.1 * (CARS.length - k), 0.55));
  return (
    <AbsoluteFill style={{clipPath: f < E.yard + 16 ? behindNear(f) : undefined, background: mix('#C9AFF2', C.ink, slack)}}>
      <Page>
        <g opacity={1 - clamp01(slack * 1.6)}>
          {/* the light falls through between the roofs that we do not see: long sheets of it, with the fold of everything else */}
          {[0, 1, 2].map((k) => <Fold key={k} s={mark(-250 + 760 * k, LINE, 900, 250, 50)} flip tone={['#DCCBF6', '#C3ACE8']} lines={0} />)}
          {/* what comes out of the sheds */}
          {[0, 1, 2, 3].map((r) => <path key={r} d={`M${1120 + 70 * r} ${[96, 208, 792, 904][r]}H${W + 60}`} stroke="#A78CD6" strokeOpacity={0.9} strokeWidth={30} strokeDasharray="8 20" />)}
          {[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].slice(r % 2).map((k) => <Car key={`${r}${k}`} x={1330 + 40 * r + k * 206 + 700 * off} y={[96, 208, 792, 904][r]} turn={0} T={['#9C7FD0', '#7C5DB4']} long={188} />))}
          {/* the two sheds, seen from above: seven roofs behind each other, and each throws its shade on the next */}
          {[-1, 1].map((d) => <g key={d} transform={`translate(${900 * off} ${d * 260 * off})`}>{Array.from({length: SEVEN}, (_, r) => SEVEN - 1 - r).map((r) => <Fold key={r} s={mark(-(1590 + 104 * r), d < 0 ? 96 : 904, 205, 96, 66)} flip tone={r % 2 ? ['#F6EEFF', '#A98BDB'] : ['#E6D6FB', '#9577CB']} lines={0} lift="high" />)}</g>)}
          {tracks.map(({n, i, up}) => <path key={n} d={line(rail(i, up, 0, slack, LINE))} fill="none" stroke="#B9A0E2" strokeWidth={74} />)}
          {tracks.map(({n, i, up}) => <path key={n} d={line(rail(i, up, 0, slack, LINE))} fill="none" stroke="#7C5DB4" strokeWidth={56} strokeDasharray="11 17" />)}
        </g>
        {tracks.map(({n, i, up}) => [-1, 1].map((q) => { const m = 2 * n + (q > 0 ? 1 : 0); const T = up ? TONE.you : TONE.them; return <path key={m} d={line(rail(i, up, q * 17, slack, ROWS_Y(m)))} fill="none" stroke={T[0]} strokeWidth={lerp(6.5, 11, slack)} />; }))}
        {CARS.map(({name, up, track, slot}, k) => {
          const x0 = joinX(track), wait = -330 - 26 * (k % 3), s = lerp(wait - 900 * (1 - go(f, E.yard + 3, 0.4, 0.5 * k)), slot - x0, go(f, E.roll + 6 + 4.6 * k, 0.25)) + loose(k) + 2900 * off;
          const [x, y, turn] = on(track, up, s);
          return <Car key={name} x={x} y={y} turn={turn} T={up ? PAINT.you : PAINT.them} name={name} />;
        })}
        {/* the bridge over the line, nearer to us than everything else */}
        <g transform={`translate(${(1 - go(f, E.yard + 8, 0.3)) * 500 + 1300 * go(f, E.slack - 1, 0.24)} 0)`}><Fold s={{...mark(1330, LINE, 720, 46, 80)}} tone={['#4A2878', '#2A1246']} lines={3} fine={0.3} lift="far" /></g>
      </Page>
      {!bare && <Ride {...engine(f, off)}><Ask f={f} at={E.yard + 12} text="keep both routes" from={E.routes + 1} to={E.routes + 11} sent={E.roll - 2} left={[42, 41]} settled={E.coupled} /></Ride>}
    </AbsoluteFill>
  );
};
