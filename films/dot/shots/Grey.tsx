import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp01, ease, keyed, lerp, press, ramp} from '../../../src/engine/motion';
import {Dot, mixP, type P, Sheet, Speak} from '../kit';
import {C, ELBOW, H, UI, W} from '../theme';
import {T} from '../timing';
import {LASTBAND, SENT, Work} from './Ask';
import {arm, Outline} from './arm';

// A screenshot of the product opens, and the dot takes hold of its slider. Nothing in a picture moves: the whole of it comes along, and leaves
// itself behind wherever it has been. Then there is a real slider there: the dot pulls the film's colour across the frame with it, and the screen comes apart into the pieces it is made of: sliders as wide as the frame, and behind them the
// arm they move.

const E = T.grey.events;
const GREY = {win: '#3A3A3A', bar: '#4A4A4A', panel: '#2C2C2C', ink: '#A6A6A6', line: '#606060', fill: '#8C8C8C', dot: '#9A9A9A'};
const LIVE = {win: C.cobalt, bar: C.cobalt, panel: C.cobalt, ink: C.white, line: '#5F74FF', fill: C.white, dot: C.dot};
type Skin = typeof GREY;

/** The window the screenshot shows, and the four sliders in it: small and tidy there, as wide as the frame in the film. */
const WIN = {x: 420, y: 96, w: 1080, h: 720};
type Row = {name: string; small: number; big: number; hero?: boolean; v: (f: number) => number; from: number; to: number};
const turn = (f: number) => keyed(f, [[E.slide, 24], [E.slide + 13, 98, ease.inOut], [E.slide + 25, 40, ease.inOut], [E.slide + 41, 112, ease.inOut], [E.fold, 84, ease.inOut]]);
const ROWS: Row[] = [
  {name: 'base', small: 290, big: 100, from: 0, to: 180, v: (f) => 88 + 66 * Math.sin(f / 9 + 3)},
  {name: 'shoulder', small: 400, big: 256, from: 0, to: 180, v: (f) => 100 + 58 * Math.sin(f / 7 + 2)},
  {name: 'elbow', small: 510, big: 572, hero: true, from: 0, to: 120, v: turn},
  {name: 'wrist', small: 620, big: 776, from: 0, to: 180, v: (f) => 84 + 60 * Math.sin(f / 6 + 4)},
];
/** The elbow slider when it is as wide as the frame, and where its knob is at the end: the next shot bends it there. */
export const TRACK = {x0: 150, x1: 1770, y: ROWS[2].big, thick: 44};
const KNOB = 74;
export const knobAt = (f: number): P => {
  const apart = ramp(f, E.apart, E.apart + 20, ease.inOut);
  const u = ROWS[2].v(f) / 120;
  return [lerp(lerp(936, 1440, u), lerp(TRACK.x0, TRACK.x1, u), apart), lerp(ROWS[2].small, TRACK.y, apart)];
};
export const KNOB_END = KNOB;

/** The arm the sliders move. In the screenshot it is a small drawing; in the film it stands behind them as large as the frame, and ends in the
 * pose the next shot fills in. */
const Moved: React.FC<{f: number; s: Skin; live: boolean; apart: number}> = ({f, s, live, apart}) => {
  const {S, E: K, W: B} = arm(T.elbow.events.real);
  const t = live ? f : 0;
  const still = ramp(f, E.fold - 20, E.fold - 1, ease.inOut);
  const [lift, bend] = [((ROWS[1].v(t) - 100) * 0.22 * (1 - still) * Math.PI) / 180, ((turn(t) - 84) * 0.62 * Math.PI) / 180];
  const spin = (p: P, a: number): P => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  const up = spin([K[0] - S[0], K[1] - S[1]], lift);
  const out = spin([B[0] - K[0], B[1] - K[1]], lift + bend);
  const k = lerp(0.36, 1, apart);
  const base = mixP([790, 640], S, apart);
  const elbow: P = [base[0] + up[0] * k, base[1] + up[1] * k];
  const wrist: P = [elbow[0] + out[0] * k, elbow[1] + out[1] * k];
  return <Outline pose={{S: base, E: elbow, W: wrist}} thick={lerp(26, 108, apart)} ink={live ? `color-mix(in oklab, ${LIVE.line} ${apart * 100}%, #fff)` : s.fill} ground={s.panel} hollow={live ? apart : 0} foot={lerp(776, H + 20, apart)} />;
};

const Screen: React.FC<{f: number; s: Skin; live: boolean}> = ({f, s, live}) => {
  // the band of the last file draws together into the window, and what is in the window comes up in it
  const open = live ? 1 : ramp(f, E.open, E.open + 11, ease.inOut);
  const inside = live ? 1 : ramp(f, E.open + 8, E.open + 13, ease.out);
  const apart = ramp(f, E.apart, E.apart + 20, ease.inOut);
  const fold = ramp(f, E.fold, E.fold + 9, ease.in);
  const {x, y, w, h} = WIN;
  const shell = clamp01(1 - apart * 1.6);
  // the picture of the arm is squeezed out by the sliders
  const room = lerp(436, 0, apart);
  return (
    <g style={{fontFamily: live ? ELBOW : UI}}>
      {shell > 0 && !live && <rect x={lerp(LASTBAND.x, x, open)} y={lerp(LASTBAND.y, y, open)} width={lerp(LASTBAND.w, w, open)} height={lerp(LASTBAND.h, h, open)} rx={14 * open} fill={`color-mix(in oklab, ${s.win} ${ramp(f, E.open, E.open + 8, ease.inOut) * 100}%, ${C.paper})`} stroke={C.black} strokeWidth={3 * open} />}
      {shell > 0 && live && <rect x={x} y={y} width={w} height={h} rx={14} fill="none" stroke={s.line} strokeWidth={4 * shell} opacity={shell} />}
      <g opacity={inside}>
        {shell > 0 && (
          <g opacity={shell}>
            <rect x={x} y={y} width={w} height={64} rx={14} fill={live ? 'none' : s.bar} />
            {[0, 1, 2].map((i) => <circle key={i} cx={x + 32 + i * 24} cy={y + 32} r={7} fill={s.line} />)}
            <text x={x + w / 2} y={y + 41} textAnchor="middle" style={{fontSize: 24, fontWeight: 500, fill: s.ink}}>
              {live ? 'elbow' : 'screenshot.png'}
            </text>
          </g>
        )}
        {room > 8 && (
          <g>
            <rect x={452} y={196} width={room} height={580} rx={10} fill={live ? 'none' : s.panel} stroke={live ? s.line : 'none'} strokeWidth={4} />
          </g>
        )}
        <Moved f={f} s={s} live={live} apart={live ? apart : 0} />
        {ROWS.map((r, i) => {
          const u = (r.v(live ? f : 0) - r.from) / (r.to - r.from);
          const yy = lerp(r.small, r.big, apart);
          const x0 = lerp(936, TRACK.x0, apart);
          const x1 = lerp(1440, TRACK.x1, apart);
          const shut = r.hero ? 0 : ramp(f, E.fold - 6 + i * 2, E.fold + 4 + i * 2, ease.in);
          const k = lerp(x0, x1, u);
          const [a, b] = [lerp(x0, k, shut), lerp(x1, k, shut)];
          const thick = lerp(10, r.hero ? TRACK.thick : 20, apart);
          const knob = lerp(17, r.hero ? KNOB : 40, apart) * (1 - shut);
          const text = lerp(live ? 28 : 24, r.hero ? 108 : 60, apart);
          const gone = r.hero ? fold : shut;
          return (
            <g key={r.name}>
              <path d={`M${a} ${yy}H${b}`} stroke={s.line} strokeWidth={thick * (1 - shut)} strokeLinecap="round" />
              <path d={`M${a} ${yy}H${Math.max(a, Math.min(k, b))}`} stroke={s.fill} strokeWidth={thick * (1 - shut)} strokeLinecap="round" />
              {!r.hero && <circle cx={k} cy={yy} r={knob} fill={live ? C.white : s.dot} />}
              {!r.hero && live && <circle cx={k} cy={yy} r={knob * 0.42} fill={C.cobalt} />}
              <g opacity={1 - gone}>
                <text x={x0 - thick / 2 + 2} y={yy - lerp(24, r.hero ? 104 : 42, apart)} style={{fontSize: text, fontWeight: 500, letterSpacing: '-0.01em', fill: s.ink}}>
                  {r.name}
                </text>
                <text x={x1 + thick / 2 - 2} y={yy - lerp(24, r.hero ? 104 : 42, apart)} textAnchor="end" style={{fontSize: lerp(live ? 28 : 24, r.hero ? 250 : 60, apart), fontWeight: 500, letterSpacing: '-0.02em', fill: s.ink, fontVariantNumeric: 'tabular-nums'}}>
                  {Math.round(r.v(live ? f : 0))}°
                </text>
              </g>
            </g>
          );
        })}
      </g>
    </g>
  );
};

/** Where the picture has been dragged to: twice round the frame, over the words under it, and back. */
const dragged = (t: number): P => {
  const u = ramp(t, E.drag, E.wake - 1, (v) => lerp(v, ease.inOut(v), 0.8)) * Math.PI * 2;
  return [-790 * Math.sin(u), -165 * (1 - Math.cos(2 * u))];
};
/** A copy is left on every step of the way. */
const STEP = 1.2;

export const Grey: React.FC = () => {
  const f = useCurrentFrame();
  const at = (t: number): readonly [number, number, number] => {
    const go = ramp(t, E.open, E.open + 11, ease.inOut);
    const by = dragged(t);
    const knob = knobAt(t);
    const [x, y] = mixP([SENT.x, SENT.y], [knob[0] + by[0], knob[1] + by[1]], go);
    const apart = ramp(t, E.apart, E.apart + 20, ease.inOut);
    const wake = t < E.wake ? 0 : Math.exp(-(t - E.wake) / 5) * Math.sin(((t - E.wake) / 9) * Math.PI * 2 + 0.6);
    const small = lerp(26, KNOB, apart);
    const up = ramp(t, E.wake - 1, E.wake + 4, ease.out) * (1 - apart) * 14;
    return [x, y - 60 * Math.sin(Math.PI * go) * (1 - go), lerp(SENT.r, small + up, go) + 8 * wake - 3 * press(t, E.slide)];
  };
  const [kx, ky] = at(f);
  // the colour is in the filled part of the slider: that swells until it is as high as the frame, goes along with the knob, and runs on
  const lead = lerp(kx, W + 700, ramp(f, E.slide + 9, E.slide + 21, ease.in));
  const full = ramp(f, E.slide - 3, E.slide + 9, ease.inOut);
  const bulge = 260 * full;
  const [left, top, foot] = [lerp(936, -10, ease.out(full)), lerp(ky - 5, -10, full), lerp(ky + 5, H + 10, full)];
  const front = `M${left} ${top}H${lead - bulge}Q${lead + bulge} ${ky} ${lead - bulge} ${foot}H${left}Z`;
  return (
    <AbsoluteFill style={{background: C.black}}>
      <Sheet>
        <defs>
          <clipPath id="grey-front"><path d={front} /></clipPath>
        </defs>
        <Work f={f + T.ask.to - T.ask.from} out={T.ask.to - T.ask.from} />
        {Array.from({length: Math.max(1, Math.ceil((Math.min(f, E.wake) - E.drag) / STEP) + 1)}, (_, i) => {
          const [dx, dy] = dragged(Math.min(f, E.drag + i * STEP));
          return <g key={i} transform={`translate(${dx} ${dy})`}><Screen f={f} s={GREY} live={false} /></g>;
        })}
        <Speak f={f} at={E.drag - 2} out={E.slide + 6} text="Nobody falls for a screenshot." x={420} y={948} face={{size: 78}} fill={C.white} />
        {f > E.slide - 3 && (
          <g clipPath="url(#grey-front)">
            <rect x={-10} y={-10} width={W + 20} height={H + 20} fill={C.cobalt} />
            <Screen f={f} s={LIVE} live />
            <Speak f={f} at={E.says} out={E.fold + 4} text="So your agent rebuilds it, in parts that move." x={TRACK.x0 - 20} y={968} face={{family: ELBOW, size: 104, track: 0}} fill={C.white} />
          </g>
        )}
        <Dot f={f} at={at} lean={f < E.wake ? 0.5 : 1} />
      </Sheet>
    </AbsoluteFill>
  );
};
