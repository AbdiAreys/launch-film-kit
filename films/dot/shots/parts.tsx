import React from 'react';
import {ease, keyed, knock, lerp, ramp} from '../../../src/engine/motion';
import {link, mixP, type P} from '../kit';
import {C, H} from '../theme';
import {T} from '../timing';
import {arm, GAP, REAL} from './arm';

// The four sliders of the product's screen, and the arm they become. They are called base, shoulder, elbow and wrist, and that is what they turn into:
// each folds at its own knob like a compass, the knob is the joint, and its two halves are what the joint moves. Two shots draw it, so its frames are
// counted from the start of the first.

const G = T.grey.events;
const E = T.elbow.events;
/** The second shot starts here. */
export const NEXT = T.grey.to - T.grey.from;
/** What the elbow's slider says when it lets go is what the arm's elbow says when it takes over. */
const LAST = Math.round(arm(E.real).bend);
export const turn = (f: number) => keyed(f, [[G.slide, 24], [G.slide + 13, 104, ease.inOut], [G.slide + 25, 40, ease.inOut], [G.slide + 41, 116, ease.inOut], [G.fold - 4, 62, ease.inOut], [G.fold + 5, LAST, ease.inOut]]);

export const TRACK = {x0: 150, x1: 1770, thick: 44};
export const KNOB = 74;
export type Row = {name: string; small: number; big: number; hero?: boolean; v: (f: number) => number; from: number; to: number; at: number};
export const ROWS: Row[] = [
  {name: 'base', small: 290, big: 100, from: 0, to: 180, v: (f) => 88 + 66 * Math.sin(f / 9 + 3), at: G.fold - 6},
  {name: 'shoulder', small: 400, big: 256, from: 0, to: 180, v: (f) => 100 + 58 * Math.sin(f / 7 + 2), at: G.fold - 2},
  {name: 'elbow', small: 510, big: 572, hero: true, from: 0, to: 120, v: turn, at: G.fold + 5},
  {name: 'wrist', small: 620, big: 776, from: 0, to: 180, v: (f) => 84 + 60 * Math.sin(f / 6 + 4), at: G.fold + 2},
];
const LONG = 22;

const {S, E: K, W: B, r: THICK} = REAL;
const deg = (a: P, b: P) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
const far = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** Where a slider's knob goes, and the angle, the length and the thick end of each half when it is there. */
const ENDS = [
  {knob: [1601, 960] as P, r: 96, left: {turn: 270, long: 188, r: 94}, right: {turn: 90, long: 220, r: 96}},
  {knob: S, r: THICK.S, left: {turn: 360 + deg(S, K), long: far(S, K), r: THICK.E}, right: {turn: deg(S, K), long: far(S, K), r: THICK.E}},
  {knob: K, r: THICK.E, left: {turn: deg(K, B), long: far(K, B), r: THICK.W}, right: {turn: deg(K, B), long: far(K, B), r: THICK.W}},
];

export const knobX = (r: Row, f: number) => lerp(TRACK.x0, TRACK.x1, (r.v(f) - r.from) / (r.to - r.from));
const gone = (r: Row, f: number) => ramp(f, r.at, r.at + LONG, ease.inOut);
/** The knob of a slider on its way to its joint: it swings there, it does not take the straight way. */
const knobOf = (i: number, f: number): P => {
  const r = ROWS[i];
  const k = gone(r, f);
  const to = i === 3 ? B : ENDS[i].knob;
  const p = mixP([knobX(r, Math.min(f, r.at)), r.big], to, k);
  const arc = 90 * Math.sin(Math.PI * k);
  return [p[0] + (i === 2 ? arc : -arc * 0.6), p[1] + arc * (i === 0 ? 0 : 0.4)];
};
/** The dot is the knob of the elbow, all the way. */
export const hero = (f: number): P => knobOf(2, f);
export const PALE = '#5F74FF';
/** The forearm gives under the dot as it runs down to the hand, and lifts it when the hand has closed: degrees round the elbow. */
const sway = (f: number) => -6 * ramp(f, NEXT + E.roll + 1, NEXT + E.grip - 2, ease.inOut) * (1 - ramp(f, NEXT + E.grip - 1, NEXT + E.real, ease.inOut));
export const swung = ([x, y]: P, f: number): P => {
  const a = (sway(f) * Math.PI) / 180;
  return [K[0] + (x - K[0]) * Math.cos(a) - (y - K[1]) * Math.sin(a), K[1] + (x - K[0]) * Math.sin(a) + (y - K[1]) * Math.cos(a)];
};

/** While the real arm is wiped in over the drawing, it already gives under the ball: the drawing gives with it, so that their edges meet. */
const given = (i: number, f: number): string | undefined => {
  if (f <= NEXT + E.real) return i < 2 || !sway(f) ? undefined : `rotate(${sway(f)} ${K[0]} ${K[1]})`;
  const [a, b] = [arm(E.real), arm(f - NEXT)];
  const by = (to: 'E' | 'W') => `translate(${b[to][0] - a[to][0]} ${b[to][1] - a[to][1]})`;
  if (i === 1) return `rotate(${deg(b.S, b.E) - deg(a.S, a.E)} ${S[0]} ${S[1]})`;
  if (i === 2) return `${by('E')} rotate(${deg(b.E, b.W) - deg(a.E, a.W)} ${K[0]} ${K[1]})`;
  return i === 3 ? by('W') : undefined;
};

/** One finger of the hand, as points down from the wrist. */
const finger = (d: number, shut: number): P[] => {
  const g = GAP.r + lerp(62, 18, shut);
  const q = (a: P, b: P, c: P, t: number): P => mixP(mixP(a, b, t), mixP(b, c, t), t);
  const [p0, p1, p2] = [[B[0] + d * 4, B[1] + 40], [B[0] + d * g, B[1] + 46], [B[0] + d * g, B[1] + 168]] as P[];
  const [p3, p4]: P[] = [[B[0] + d * g, B[1] + 216], [B[0] + d * (g - 30), B[1] + 236]];
  return Array.from({length: 17}, (_, i) => (i <= 10 ? q(p0, p1, p2, i / 10) : q(p2, p3, p4, (i - 10) / 6)));
};

export const Parts: React.FC<{f: number}> = ({f}) => {
  const shut = ramp(f, NEXT + E.grip - 2, NEXT + E.grip + 3, ease.inOut);
  // the real arm is a little slimmer at the elbow and along the forearm than what is drawn: before it is wiped in, the drawing takes its measure
  const slim = 4.5 * ramp(f, NEXT + E.grip, NEXT + E.real + 1, ease.inOut);
  const foot = ramp(f, ROWS[0].at + LONG - 6, ROWS[0].at + LONG + 3, ease.out);
  return (
    <g>
      {ROWS.map((r, i) => {
        if (f < r.at) return null;
        const k = gone(r, f);
        const ink = `color-mix(in oklab, #fff ${Math.min(1, k * 1.5) * 100}%, ${PALE})`;
        const thick = (r.hero ? TRACK.thick : 20) / 2;
        const kx = knobX(r, r.at);
        const at = knobOf(i, f);
        const [long0, long1] = [kx - TRACK.x0, TRACK.x1 - kx];
        const give = given(i, f);
        const swing = 4 * knock(f, r.at + LONG - 3, 3, 9);
        if (i === 3) {
          // the wrist parts at its knob into two fingers
          return (
            <g key={r.name} transform={give} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={lerp(20, 34, k)}>
              {[-1, 1].map((d) => {
                const to = finger(d, shut);
                const long = d < 0 ? long0 : long1;
                const pts = to.map((q, j) => mixP([at[0] + (d * long * j * (1 - k * 0.6)) / 16, at[1]], q, k));
                return <path key={d} stroke={d < 0 ? C.white : ink} d={`M${pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L')}`} />;
              })}
              <circle cx={at[0]} cy={at[1]} r={lerp(40, THICK.W, k)} fill={C.white} stroke="none" />
              <circle cx={at[0]} cy={at[1]} r={lerp(17, 24, k)} fill={C.cobalt} stroke="none" />
            </g>
          );
        }
        const end = ENDS[i];
        const half = (from: number, long: number, to: (typeof end)['left'], fill: string) => {
          const a = ((lerp(from, to.turn, k) + swing) * Math.PI) / 180;
          const l = lerp(long, to.long, k);
          const [near, tip] = [i === 2 ? slim : 0, i > 0 ? slim : 0];
          return <path d={link([at[0], at[1] + near], [at[0] + l * Math.cos(a), at[1] + l * Math.sin(a) + tip], lerp(thick, end.r, k) - near, lerp(thick, to.r, k) - tip)} fill={fill} />;
        };
        return (
          <g key={r.name} transform={give}>
            {i === 0 && foot > 0 && (
              // what it stands on
              <g>
                <rect x={1602 - 145 * foot} y={H - 190 * foot} width={290 * foot} height={240} rx={34} fill={C.white} />
                <rect x={1602 - 147 * foot} y={932} width={294 * foot} height={26} rx={6} fill={C.cobalt} opacity={foot} />
              </g>
            )}
            {half(0, long1, end.right, ink)}
            {half(180, long0, end.left, C.white)}
            {!r.hero && <circle cx={at[0]} cy={at[1]} r={lerp(40, i === 0 ? 20 : end.r, k)} fill={C.white} />}
            {!r.hero && <circle cx={at[0]} cy={at[1]} r={i === 0 ? 17 * (1 - k) : lerp(17, 40, k)} fill={C.cobalt} />}
          </g>
        );
      })}
    </g>
  );
};
