import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, keyed, lerp, pluck, ramp} from '../../../src/engine/motion';
import {Dot, Folder, mixP, type P, railway, Sheet, Speak} from '../kit';
import {C, H, MONO, RAIL, W} from '../theme';
import {T} from '../timing';
import {GAP} from './arm';
import {LINE} from './Elbow';
import {along, KNOB, NAME, PILL, TITTLE} from './monorail';

// The dot stands on a line, and the next request stands on it too. It leans on the line like an arrow on a string, lets go, and is a deploy
// on its way: round the whole frame, one station on every beat, other people's work running beside it. All of them pass, and the line it has drawn
// swells until the whole frame is green. Then the line it draws is the product's name, all of it in one go, and the dot jumps back to be the dot on its i.

const E = T.rail.events;
const Y = GAP.y;
/** The way round: out along the line it stood on, up, back across the top and down the other side. */
const WAY = railway([[GAP.x, Y], [1390, Y], [1620, 560], [1620, 300], [1480, 160], [330, 160], [NAME.x - 90, 370], [NAME.x - 90, NAME.y], [NAME.x, NAME.y]], 90);
const STOPS = [
  {name: 'build', note: '41 s', s: 0.2, at: E.stops[0], label: [1206, 650] as P},
  {name: 'test', note: '412 passed', s: 0.5, at: E.stops[1], label: [1052, 312] as P},
  {name: 'review', note: 'looks good', s: 0.9, at: E.stops[2], label: [NAME.x + 62, 478] as P},
];
/** Other lines on the map, each as wide as a road, with its own trains on it. None of them runs through a station's name. */
const ROAD = 46;
const OTHERS = [
  {c: '#21C36B', way: railway([[1980, 300], [1700, 300], [1500, 500], [760, 500], [560, 700], [-60, 700]], 90), v: 21, gap: 420},
  {c: '#3D6BFF', way: railway([[1980, 90], [1760, 90], [1760, 720], [1980, 940]], 90), v: 17, gap: 330},
  {c: '#FF7DB8', way: railway([[120, -60], [120, 420], [420, 720], [420, 1140]], 90), v: 19, gap: 360},
  {c: '#FFD23F', way: railway([[-60, 960], [900, 960], [1120, 740], [1120, 560], [1380, 300], [1380, -60]], 90), v: 24, gap: 460},
  {c: '#8C7BFF', way: railway([[760, -60], [760, 330], [970, 540], [970, 1140]], 90), v: 18, gap: 380},
];
/** The dashes of a line's trains, three to a gap and running, and only on the part of it that is there. */
const trains = (l: (typeof OTHERS)[number], f: number, from: number, to: number) => {
  const out = [0];
  let at = 0;
  for (let j = 0, n = Math.ceil(l.way.total / l.gap) + 1; j < n; j++) {
    for (let car = 0; car < 3; car++) {
      const a = (j - 1) * l.gap + ((f * l.v) % l.gap) + car * 64;
      const [s, e] = [Math.max(a, from + ROAD / 2, 0), Math.min(a + 30, to - ROAD / 2)];
      if (e <= s) continue;
      out.push(s - at, e - s);
      at = e;
    }
  }
  return [...out, l.way.total * 2].join(' ');
};
const THIRD = (t: number) => t * t * (1.7 - 0.7 * t);
/** How far along the way the dot is. It passes a station on each beat and never stops for one. */
const gone = (f: number) => keyed(f, [[E.go, 0, ease.linear], [E.stops[0], WAY.total * STOPS[0].s, THIRD], [E.stops[1], WAY.total * STOPS[1].s, ease.linear], [E.stops[2], WAY.total * STOPS[2].s, ease.linear], [E.word, WAY.total, ease.linear]]);
const SAG = 56;
/** How far the line is pressed down under the dot, and how it swings when the dot lets go. */
const bend = (f: number) => (f < E.go ? SAG * ramp(f, E.press, E.go - 2, ease.inOut) : SAG * Math.exp(-(f - E.go) / 5) * Math.cos(((f - E.go) / 7) * Math.PI));
/** How much of the name is written, in pixels of line; then the line runs on, and its end comes after it. */
const wrote = (f: number) => keyed(f, [[E.word, 0], [E.second - 7, NAME.end, (t) => 0.25 * t + 0.75 * ease.inOut(t)], [E.curl - 5, NAME.end], [E.curl + 11, NAME.total, ease.inOut]]);
const left = (f: number) => (NAME.total - NAME.loop) * ramp(f, E.curl - 4, E.curl + 13, ease.inOut);
const ORDER = {text: 'Now one for deploys.', x: 128, y: 600, face: {family: RAIL, size: 194, track: -0.03}};

/** Deploys on the line of the name, one after the other, as fast as it is written. */
const RUNS = [C.ink, '#FFD23F', C.cobalt, C.pink, '#6A35F2'].map((c, i) => ({c, at: E.word + 17 + i * 9}));
const FAST = 118;

export const Rail: React.FC = () => {
  const f = useCurrentFrame();
  const at = (t: number): readonly [number, number, number] => {
    if (t < E.go) return [GAP.x, Y + bend(t), lerp(62, 40, ramp(t, E.press, E.go, ease.inOut))];
    const p = WAY.walk(gone(t));
    if (t < E.word) return [p[0], p[1] + bend(t) * Math.exp(-(t - E.go) / 3), 40];
    // the name, then back over the l to the i, then into the switch
    const pen = along(wrote(Math.min(t, E.second - 7)));
    const hop = ramp(t, E.second - 7, E.second, ease.inOut);
    const q = mixP(pen, TITTLE, hop);
    const k = ramp(t, E.curl - 4, E.curl + 13, ease.inOut);
    const [x, y] = mixP([q[0], q[1] - 70 * Math.sin(Math.PI * hop)], [KNOB.x, PILL.y], k);
    return [x, y, lerp(lerp(40, 46, hop), KNOB.r, k)];
  };
  const dip = bend(f);
  const map = ramp(f, E.go, E.go + 15, ease.inOut);
  const leave = ramp(f, E.word - 3, E.word + 11, ease.inOut);
  const swell = ramp(f, E.word - 3, E.word + 9, (t) => t ** 2.6);
  const close = ramp(f, E.curl - 2, E.curl + 12, ease.inOut);
  const s = gone(f) / WAY.total;
  // the line it stood on goes with it: what is behind is taken up, what is ahead has become the way
  const tail = ramp(f, E.go + 2, E.go + 18, ease.in);
  const ahead = ramp(f, E.go - 1, E.go + 9, ease.in);
  const [ax, bx] = [lerp(-20, GAP.x, tail), lerp(1940, 1390 - 90, ahead)];
  const own = lerp(LINE, ROAD, ramp(f, E.go + 2, E.go + 14, ease.inOut));
  const pen = wrote(f);
  const thick = lerp(LINE + 8 * ramp(f, E.word, E.second), PILL.line, ramp(f, E.curl - 4, E.curl + 8));

  return (
    <AbsoluteFill style={{background: C.black}}>
      <Sheet>
        {/* the other lines */}
        {OTHERS.map((l, i) => {
          const k = ramp(f, E.go - 1 + i * 2, E.go + 14 + i * 2, ease.inOut);
          return k <= 0 || leave >= 1 ? null : (
            <g key={i}>
              <path d={l.way.d} fill="none" stroke={l.c} strokeWidth={ROAD} strokeDasharray={`${l.way.total * (k - leave)} ${l.way.total * 2}`} strokeDashoffset={-l.way.total * leave} strokeLinecap="round" />
              {/* the trains lie on the line and take its bends */}
              <path d={l.way.d} fill="none" stroke={C.black} strokeWidth={ROAD * 0.44} strokeDasharray={trains(l, f, l.way.total * leave, l.way.total * k)} strokeLinecap="round" />
            </g>
          );
        })}
        {f >= E.go - 1 && leave < 1 && (
          <g fill="none" strokeLinecap="round">
            <path d={WAY.d} stroke="#4A4A4A" strokeWidth={own} strokeDasharray={`${WAY.total * map} ${WAY.total * 2}`} opacity={1 - leave} />
            <path d={WAY.d} stroke={C.white} strokeWidth={own} strokeDasharray={`${WAY.total * Math.max(0, s - leave * s)} ${WAY.total * 2}`} strokeDashoffset={-WAY.total * leave * s} />
          </g>
        )}
        {/* all three stations are passed, and the way goes green: the line swells until it is the ground. At the end the green closes into a switch */}
        {f >= E.word - 3 && swell < 1 && <path d={WAY.d} fill="none" stroke={C.green} strokeWidth={lerp(ROAD, 1500, swell)} strokeLinecap="round" strokeLinejoin="round" />}
        {swell >= 1 && <rect x={lerp(-10, PILL.x - PILL.w / 2, close)} y={lerp(-10, PILL.y - PILL.h / 2, close)} width={lerp(W + 20, PILL.w, close)} height={lerp(H + 20, PILL.h, close)} rx={(PILL.h / 2) * Math.min(1, close * 1.4)} fill={`color-mix(in oklab, ${C.black} ${ramp(f, E.curl + 9, E.curl + 15) * 100}%, ${C.green})`} />}
        {/* the line it stood on, with the bend it leaves in it */}
        {tail < 1 && <path d={`M${ax} ${Y}${ax < GAP.x - 300 ? `H${GAP.x - 340}C${GAP.x - 170} ${Y} ${GAP.x - 150} ${Y + dip} ${GAP.x} ${Y + dip}S${GAP.x + 170} ${Y} ${GAP.x + 340} ${Y}` : `H${GAP.x + 340}`}H${bx}`} fill="none" stroke={C.white} strokeWidth={own} strokeLinecap="round" strokeLinejoin="round" />}
        <Folder f={f} at={E.ask} out={E.go - 2} name="monorail" x={ORDER.x + 4} y={ORDER.y - 196} fill={C.white} />
        <Speak f={f} at={E.ask + 2} out={E.go - 2} text={ORDER.text} x={ORDER.x} y={ORDER.y} face={ORDER.face} fill={C.white} rate={0.7} />
        {STOPS.map((st, i) => {
          const p = WAY.walk(WAY.total * st.s);
          const up = ramp(f, st.at - 11, st.at - 3, ease.out);
          const hit = f < st.at ? 0 : Math.exp(-(f - st.at) / 7);
          const go = ramp(f, E.word - 4 + i * 2, E.word + 4 + i * 2, ease.in);
          const text = up * (1 - ramp(f, E.word - 1, E.word + 5));
          const lit = ramp(f, st.at - 1, st.at + 3);
          const ink = `color-mix(in oklab, #fff ${35 + 65 * lit}%, #000)`;
          return up <= 0 ? null : (
            <g key={st.name}>
              {go < 1 && <circle cx={p[0]} cy={p[1]} r={(50 + 26 * hit) * up * (1 - go)} fill={C.black} stroke={C.white} strokeWidth={16 * up * (1 - go)} />}
              {text > 0 && (
                <g opacity={text}>
                  <text x={st.label[0]} y={st.label[1]} style={{fontFamily: RAIL, fontSize: 92, fontWeight: 500, letterSpacing: '-0.02em', fill: ink}}>{st.name}</text>
                  <text x={st.label[0] + 3} y={st.label[1] + 46} style={{fontFamily: MONO, fontSize: 32, fontWeight: 400, fill: ink}} opacity={lit}>{st.note}</text>
                </g>
              )}
            </g>
          );
        })}
        {pen > 0 && <path d={NAME.d} fill="none" stroke={C.white} strokeWidth={thick} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${pen - left(f)} ${NAME.total * 2}`} strokeDashoffset={-left(f)} />}
        {RUNS.map((r) => {
          const head = Math.min(pen, (f - r.at) * FAST);
          const end = Math.max(left(f), (f - r.at) * FAST - 560);
          return head <= end + 4 ? null : <path key={r.c} d={NAME.d} fill="none" stroke={r.c} strokeWidth={thick + 0.6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${head - end} ${NAME.total * 2}`} strokeDashoffset={-end} />;
        })}
        <Speak f={f} at={E.word + 12} out={E.curl - 8} text="Every deploy, on time." x={NAME.x + 60} y={NAME.y + 144} face={{family: RAIL, size: 78, track: -0.015}} fill={C.white} rate={0.4} />
        <Dot f={f} at={at} />
      </Sheet>
    </AbsoluteFill>
  );
};

