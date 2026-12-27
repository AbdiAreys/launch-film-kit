import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, keyed, lerp, pluck, ramp} from '../../../src/engine/motion';
import {outline} from '../../../src/engine/shapes';
import {Dot, Folder, Letter, midOf, mixP, type P, railway, Sheet, Speak, useLetters, useWide} from '../kit';
import {C, H, MONO, RAIL, W} from '../theme';
import {T} from '../timing';
import {GAP} from './arm';
import {LINE} from './Elbow';
import {along, KNOB, NAME, PILL, TITTLE} from './monorail';
import {flown, type Line, OTHERS, pulled, PX, ROAD, sag, Strings} from './strings';

// The dot stands on a line, and the next request stands on it too, word by word, with the dot in it. It leans on the line until the whole sentence hangs
// in it, lets go, and throws the letters off. Then it is a deploy on its way: round the whole frame, one station on every beat, other people's work running
// beside it. All of them pass, and the line it has drawn swells until the whole frame is green. The line it draws there is the product's name, trains go by
// above and below it, and the dot jumps back to be the dot on its i.

const E = T.rail.events;
const Y = GAP.y;
/** The way round: out along the line it stood on, up, back across the top and down the other side. */
const WAY = railway([[PX, Y], [1390, Y], [1620, 560], [1620, 300], [1480, 160], [330, 160], [NAME.x - 90, 370], [NAME.x - 90, NAME.y], [NAME.x, NAME.y]], 90);
const STOPS = [
  {name: 'build', note: '41 s', s: 0.148, at: E.stops[0], label: [1206, 650] as P},
  {name: 'test', note: '412 passed', s: 0.468, at: E.stops[1], label: [1052, 312] as P},
  {name: 'review', note: 'looks good', s: 0.8935, at: E.stops[2], label: [NAME.x + 62, 372] as P},
];
/** The dashes of a line's trains, three to a gap and running, and only on the part of it that is there. */
const trains = (l: Line, f: number, from: number, to: number) => {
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
/** How much of the name is written, in pixels of line; then the line runs on, and its end comes after it. */
const wrote = (f: number) => keyed(f, [[E.word, 0], [E.second - 7, NAME.end, (t) => 0.25 * t + 0.75 * ease.inOut(t)], [E.curl - 5, NAME.end], [E.curl + 11, NAME.total, ease.inOut]]);
const left = (f: number) => (NAME.total - NAME.loop) * ramp(f, E.curl - 4, E.curl + 13, ease.inOut);
/** The sentence stands on the line, and the dot is a word in it. */
const ORDER = [{text: 'Now one for', at: 1}, {text: 'deploys.', at: 11}];
const ASK = {family: RAIL, track: -0.03};
const ROOM = 100;
/** When the line goes, it throws the letters: those over the dot go fastest. */
const thrown = (f: number, x: number) => {
  const t = Math.max(0, f - E.go + 1);
  const near = Math.exp(-(((x - PX) / 520) ** 2));
  return {up: t * (62 + 74 * near), turn: ((x - PX) / 100) * t * 0.9};
};

/** The trains that go by while the name is read, two lines of them above it and two below, each line its own way and speed. */
const CAR = {long: 430, gap: 16, n: 5};
const LANES = [{y: 20, v: 74, way: 1, at: 7}, {y: 142, v: -96, way: -1, at: 12}, {y: 872, v: 104, way: 1, at: 9}, {y: 996, v: -82, way: -1, at: 4}];
const PAINT = [[C.yellow, C.ink], [C.ink, C.yellow], [C.pink, C.wine], [C.white, C.cobalt], [C.cobalt, C.white]];
export const Trains: React.FC<{f: number}> = ({f}) => {
  const long = CAR.n * (CAR.long + CAR.gap);
  const every = long + 260;
  return (
    <g>
      {LANES.map((l, k) => {
        const run = Math.abs(l.v) * (f - E.word - l.at);
        if (run <= 0) return null;
        return [0, 1, 2, 3, 4, 5].map((j) => {
          const head = run - j * every;
          if (head <= 0 || head - long > W) return null;
          const [body, glass] = PAINT[(j * 2 + k) % PAINT.length];
          return (
            <g key={`${k}-${j}`} transform={`translate(${l.way > 0 ? head : W - head} ${l.y}) scale(${l.way} 1)`}>
              {Array.from({length: CAR.n}, (_, c) => {
                const x = -(c + 1) * (CAR.long + CAR.gap);
                if (head + x > W || head + x + CAR.long < 0) return null;
                return (
                  <g key={c}>
                    <path d={c ? `M${x + 14} 0h${CAR.long - 28}a14 14 0 0 1 14 14v76a14 14 0 0 1 -14 14h${28 - CAR.long}a14 14 0 0 1 -14 -14v-76a14 14 0 0 1 14 -14Z` : `M${x + 14} 0h${CAR.long - 100}q86 6 86 104h${14 - CAR.long}a14 14 0 0 1 -14 -14v-76a14 14 0 0 1 14 -14Z`} fill={body} />
                    {[0, 1, 2, 3].map((w) => <rect key={w} x={x + 28 + w * (c ? 97 : 78)} y={24} width={c ? 82 : 62} height={36} rx={8} fill={glass} />)}
                  </g>
                );
              })}
            </g>
          );
        });
      })}
    </g>
  );
};

/** Deploys on the line of the name, one after the other, as fast as it is written. */
const RUNS = [C.ink, '#FFD23F', C.cobalt, C.pink, '#6A35F2'].map((c, i) => ({c, at: E.word + 17 + i * 9}));
const FAST = 118;

export const Rail: React.FC = () => {
  const f = useCurrentFrame();
  // the first half of the sentence is as long as the way from the edge to the dot
  const unit = useWide(ORDER[0].text, {...ASK, size: 100});
  const size = unit ? ((PX - ROOM - 112) / unit) * 100 : 150;
  const face = {...ASK, size};
  const first = useLetters(ORDER[0].text, face);
  const second = useLetters(ORDER[1].text, face);
  const at = (t: number): readonly [number, number, number] => {
    const stand = lerp(GAP.x, PX, ramp(t, 0, 12, ease.inOut));
    if (t < E.go) return [stand, Y + sag(stand, t), 62 - 8 * ramp(t, E.press, E.go - 4, ease.inOut)];
    const p = WAY.walk(gone(t));
    if (t < E.word) return [p[0], p[1] + sag(PX, t) * Math.exp(-(t - E.go) / 3), lerp(54, 40, ramp(t, E.go, E.go + 8))];
    // the name, then back over the l to the i, then into the switch
    const pen = along(wrote(Math.min(t, E.second - 7)));
    const hop = ramp(t, E.second - 7, E.second, ease.inOut);
    const q = mixP(pen, TITTLE, hop);
    const k = ramp(t, E.curl - 4, E.curl + 13, ease.inOut);
    const [x, y] = mixP([q[0], q[1] - 70 * Math.sin(Math.PI * hop)], [KNOB.x, PILL.y], k);
    return [x, y, lerp(lerp(40, 46, hop), KNOB.r, k)];
  };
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
  const thick = lerp(lerp(LINE, 52, ramp(f, E.word, E.word + 10)), PILL.line, ramp(f, E.curl - 4, E.curl + 8));

  return (
    <AbsoluteFill style={{background: C.black}}>
      <Sheet>
        {/* the other lines: strings first, then a map */}
        <Strings f={f} />
        {OTHERS.map((l, i) => {
          return f < flown(i) || leave >= 1 ? null : (
            <g key={i}>
              <path d={l.way.d} fill="none" stroke={l.c} strokeWidth={ROAD} strokeDasharray={`${l.way.total * (1 - leave)} ${l.way.total * 2}`} strokeDashoffset={-l.way.total * leave} strokeLinecap="round" />
              {/* the trains lie on the line and take its bends */}
              <path d={l.way.d} fill="none" stroke={C.black} strokeWidth={ROAD * 0.44 * ramp(f, flown(i), flown(i) + 5)} strokeDasharray={trains(l, f, l.way.total * leave, l.way.total)} strokeLinecap="round" />
            </g>
          );
        })}
        {f >= E.go - 1 && leave < 1 && (
          <g fill="none" strokeLinecap="round">
            {map > 0.01 && <path d={WAY.d} stroke="#4A4A4A" strokeWidth={own} strokeDasharray={`${WAY.total * map} ${WAY.total * 2}`} opacity={1 - leave} />}
            {s > 0.002 && <path d={WAY.d} stroke={C.white} strokeWidth={own} strokeDasharray={`${WAY.total * Math.max(0, s - leave * s)} ${WAY.total * 2}`} strokeDashoffset={-WAY.total * leave * s} />}
          </g>
        )}
        {/* all three stations are passed, and the way goes green: the line swells until it is the ground. At the end the green closes into a switch */}
        {f >= E.word - 3 && swell < 1 && <path d={WAY.d} fill="none" stroke={C.green} strokeWidth={lerp(ROAD, 1500, swell)} strokeLinecap="round" strokeLinejoin="round" />}
        {swell >= 1 && <rect x={lerp(-10, PILL.x - PILL.w / 2, close)} y={lerp(-10, PILL.y - PILL.h / 2, close)} width={lerp(W + 20, PILL.w, close)} height={lerp(H + 20, PILL.h, close)} rx={(PILL.h / 2) * Math.min(1, close * 1.4)} fill={`color-mix(in oklab, ${C.black} ${ramp(f, E.curl + 9, E.curl + 15) * 100}%, ${C.green})`} />}
        {f > E.word && (
          <g clipPath="url(#rail-ground)">
            <clipPath id="rail-ground"><rect x={lerp(-10, PILL.x - PILL.w / 2, close)} y={lerp(-10, PILL.y - PILL.h / 2, close)} width={lerp(W + 20, PILL.w, close)} height={lerp(H + 20, PILL.h, close)} rx={(PILL.h / 2) * Math.min(1, close * 1.4)} /></clipPath>
            {f < E.curl + 12 && <Trains f={f} />}
          </g>
        )}
        {/* the line it stood on, with the bend it leaves in it */}
        {tail < 1 && <path d={outline(pulled(f, ax, bx), false)} fill="none" stroke={C.white} strokeWidth={own} strokeLinecap="round" strokeLinejoin="round" />}
        <Folder f={f} at={E.ask} out={E.press - 4} name="monorail" x={116} y={Y - size * 1.12} fill={C.white} />
        {first && second && ORDER.map((part, k) => {
          const xs = k ? second : first;
          const x0 = k ? PX + ROOM : 112;
          return [...part.text].map((c, i) => {
            const mid = x0 + midOf(xs, i, face);
            const t = part.at + i * 0.6;
            const fly = thrown(f, mid);
            const y = Y - LINE / 2 - 4 + sag(mid, Math.min(f, E.go - 1)) - fly.up;
            // a letter leans with the line under it
            const lean = (Math.atan((sag(mid + 30, Math.min(f, E.go - 1)) - sag(mid - 30, Math.min(f, E.go - 1))) / 60) * 180) / Math.PI;
            return y < -size ? null : <Letter key={`${k}-${i}`} c={c} mid={mid} y={y} face={face} fill={C.white} open={ramp(f, t, t + 8, ease.out)} dot={ramp(f, i * 0.12, 3 + i * 0.12)} turn={lean + fly.turn} />;
          });
        })}
        {STOPS.map((st, i) => {
          const p = WAY.walk(WAY.total * st.s);
          const up = ramp(f, st.at - 11, st.at - 3, ease.out);
          const hit = f < st.at ? 0 : Math.exp(-(f - st.at) / 7);
          const go = ramp(f, E.word - 4 + i * 2, E.word + 4 + i * 2, ease.in);
          const last = i === STOPS.length - 1;
          const text = up * (1 - (last ? ramp(f, E.word + 11, E.word + 17) : ramp(f, E.word - 1, E.word + 5)));
          const lit = ramp(f, st.at - (last ? 4 : 1), st.at + (last ? 0 : 3));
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

