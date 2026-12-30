import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp01, ease, keyed, lerp, ramp, swell} from '../../../src/engine/motion';
import {Dot, midOf, mixP, type P, railway, Sheet, Speak, useLetters, useRoom} from '../kit';
import RUN from '../run.json';
import {C, ELBOW, H, NOD, RAIL, SAY, W} from '../theme';
import {T} from '../timing';
import {LAST, mix} from './Nod';

// Five words, one on each hit. The first three are made of the place they stand in: the asker's black, the arm's slider, the railway's line. The
// last two do what they say: in "motion" the dot is moved from one key to the next along its path, and every place it was in stays drawn; in
// "design" it is the hand that pulls the word to its size. The frame is cut; the dot is not: it goes on through all five in one move. Then it goes
// back across the last word and leaves a keyboard behind it, and plays the run that ends the music.

const E = T.table.events;
const AT = [E.play, ...E.beats];
const X = 146;

/** The first word stands with its o round the dot. */
const YOUR = {text: 'Your', face: {size: 720, track: -0.035}, y: LAST[1] + 181};
const AGENT = {text: 'agent', face: {family: ELBOW, size: 800, weight: 600, track: -0.03}, y: 648};
const DOES = {text: 'does', face: {family: RAIL, size: 700, weight: 500, track: -0.02}, y: 652};
const MOTION = {text: 'motion', face: {size: 500, track: -0.02}, y: 856};
const DESIGN = {text: 'design', face: {family: NOD, size: 580, weight: 500, track: -0.02}, y: 720};
/** The full stop of the last word: how far after it, how far over its line, how large. */
const STOP = {x: 84, y: 62, r: 62};

/** The slider of the second word, and the line of the third: the same line, and the dot runs on along it. */
const TRACK = {y: 890, x0: 172, x1: 1748, thick: 44};
const WAY = railway([[-60, TRACK.y], [1772, TRACK.y], [1772, -80]], 210);

/** The path of "motion": from the first o up over the letters and down into the second, with a handle at each end. It eases out of one and into the
 * other, so the places it was in stand close together at the ends and far apart at the top. */
const HOP = [AT[3] + 3, AT[3] + 10] as const;
const RISE = 650;
type Hop = {a: P; b: P; ha: P; hb: P};
const hopOf = (a: P, b: P): Hop => ({a, b, ha: [a[0] + 60, a[1] - RISE], hb: [b[0] - 60, b[1] - RISE]});
const along = ({a, b, ha, hb}: Hop, k: number): P => {
  const [u, v] = [mixP(a, ha, k), mixP(ha, hb, k)];
  return mixP(mixP(u, v, k), mixP(v, mixP(hb, b, k), k), k);
};
const hopped = (t: number) => ramp(t, HOP[0], HOP[1], ease.inOut);

/** The frame round "design": its top left corner stands still, and the dot, which is the full stop, has hold of the right side. */
const FRAME = {x: X - 60, y: 236, foot: 842, line: 7, knob: 30};
const pulled = (t: number) => lerp(0.78, 1, ramp(t, AT[4], AT[4] + 5, ease.inOut));

// The keyboard: twelve white keys as wide as the frame, from the E above middle C; every note of the run is on a white one.
const KEY = {n: 12, w: W / 12, y: 272, gap: 6, sharp: 470};
const WHITE = [0, 2, 4, 5, 7, 9, 11];
const FIRST = 64;
const place = (midi: number) => WHITE.length * Math.floor(midi / 12) + WHITE.indexOf(midi % 12) - (WHITE.length * Math.floor(FIRST / 12) + WHITE.indexOf(FIRST % 12));
/** Between which white keys there is a black one. */
const SHARPS = [1, 2, 3, 5, 6, 8, 9, 10];
const NOTES = RUN.notes.map(([, long, midi], i) => ({at: E.run[i], long: long * 4, key: place(midi)}));
const HIT = {y: 930, r: 40};
/** How far a key goes down, and the dot on it. */
const DOWN = 34;
/** Where the dot is when the music stops: on the last key. The next shot starts from here. */
export const END: readonly [number, number, number] = [(NOTES[NOTES.length - 1].key + 0.5) * KEY.w, HIT.y, HIT.r];
const held = (f: number, key: number) => NOTES.reduce((v, n) => (n.key === key ? Math.max(v, ramp(f, n.at - 1, n.at + 1, ease.out) * (1 - ramp(f, n.at + n.long, n.at + n.long + 10, ease.inOut))) : v), 0);

/** Every note paints the whole frame, key by key, outwards from the key it is on: a world for each, [ground, what is written on it]. */
const WORLDS = [[C.pink, C.wine], [C.yellow, C.ink], [C.green, C.white], [C.cobalt, C.white], [C.yellow, C.ink], [C.pink, C.wine], [C.cobalt, C.white], [C.green, C.white], [C.paper, C.ink]] as const;
const SPREAD = 0.62;
/** When the paint of note `j` is on key `i`. */
const reached = (j: number, i: number) => NOTES[j].at + Math.abs(i - NOTES[j].key) * SPREAD;
const world = (f: number, i: number) => WORLDS[NOTES.reduce((v, _, j) => (f >= reached(j, i) ? j + 1 : v), 0)];
/** A key gives a little as the paint goes by. */
const shiver = (f: number, i: number) => NOTES.reduce((v, n, j) => v + (n.key === i ? 0 : 20 * swell(f, reached(j, i) + 1, 1.7)), 0);

/** The dot, from the o to the slider, along the line, from one o to the next, to the full stop, and over the keys. `stop` is where the last word ends. */
const path = (hop: Hop, stop: number) => (t: number): readonly [number, number, number] => {
  const rail = WAY.walk(keyed(t, [[AT[2] - 1, 1700], [AT[3], 2720, ease.linear]]));
  const knob = keyed(t, [[AT[1] - 3, LAST[0]], [AT[1] + 2, 330, ease.out], [AT[2] - 1, 1640, ease.inOut]]);
  let p: P = [knob, lerp(LAST[1], TRACK.y, ramp(t, AT[1] - 3, AT[1] + 1, ease.inOut))];
  if (t >= AT[2] - 1) p = rail;
  p = mixP(p, hop.a, ramp(t, AT[3] - 1, AT[3] + 3, ease.out));
  if (t > HOP[0]) p = along(hop, hopped(t));
  const s = pulled(t);
  p = mixP(p, [FRAME.x + (stop - FRAME.x) * s, FRAME.y + (DESIGN.y - STOP.y - FRAME.y) * s], ramp(t, AT[4] - 2, AT[4] + 1, ease.inOut));
  let r = keyed(t, [[AT[0], LAST[2]], [AT[0] + 4, 88, ease.out], [AT[1] - 3, 88], [AT[1] + 2, 74, ease.out], [AT[2], 74], [AT[2] + 3, 62, ease.out], [AT[4] - 2, 62], [AT[4], STOP.r * 0.78], [AT[4] + 5, STOP.r, ease.inOut]]);
  let dip = 0;
  NOTES.forEach((n, i) => {
    const since = i === 0 ? n.at - 7 : NOTES[i - 1].at;
    const k = clamp01((t - since) / (n.at - since));
    if (k <= 0) return;
    const to: P = [(n.key + 0.5) * KEY.w, HIT.y];
    // it glides from key to key at one height, and goes down with each
    p = mixP(p, to, i === 0 ? sweep(k) : lerp(k, ease.inOut(k), 0.6));
    r = lerp(r, HIT.r, k);
    dip = Math.max(dip, ramp(t, n.at - 1, n.at + 1, ease.out) * (1 - ramp(t, n.at + 1, n.at + 4, ease.inOut)));
  });
  return [p[0], p[1] + DOWN * dip, r];
};
const sweep = (k: number) => lerp(k, ease.inOut(k), 0.5);

type Word = {text: string; face: {family?: string; size: number; weight?: number; track?: number}; y: number};
/** A word whose letters stand still while their weight jumps on the hit and settles. The dot goes by under them, and they lean their weight on it:
 * `near` is where it is, and `pull` how much they feel it. A heavy letter pushes the others along, and letter `keep` stays where it is; without it
 * they all stay. */
const Hit: React.FC<{word: Word; xs: number[]; x: number; since: number; keep?: number; from?: number; fill?: string; near?: number; pull?: number}> = ({word, xs, x, since, keep, from = 0, fill = C.white, near = 0, pull = 0}) => {
  const base = word.face.weight ?? 500;
  const room = useRoom(word.text, word.face);
  const mid = (i: number) => x + midOf(xs, i, word.face);
  const weight = (i: number) => Math.max(200, Math.min(900, base - 0.45 * pull + from * Math.exp(-Math.max(0, since - i * 0.6) / 3) + pull * 1.45 * Math.exp(-(((mid(i) - near) / 330) ** 2))));
  const over = keep === undefined ? xs.map(() => 0) : room((i) => weight(i) - base, keep);
  return (
    <g>
      {[...word.text].map((c, i) => (
        <text key={i} x={mid(i) + over[i]} y={word.y} textAnchor="middle" style={{fontFamily: word.face.family ?? SAY, fontSize: word.face.size, fontWeight: weight(i), fill}}>
          {c}
        </text>
      ))}
    </g>
  );
};

export const Table: React.FC = () => {
  const f = useCurrentFrame();
  const your = useLetters(YOUR.text, YOUR.face);
  const agent = useLetters(AGENT.text, AGENT.face);
  const does = useLetters(DOES.text, DOES.face);
  const motion = useLetters(MOTION.text, MOTION.face);
  const design = useLetters(DESIGN.text, DESIGN.face);
  if (!your || !agent || !does || !motion || !design) return null;
  const n = AT.filter((t) => f >= t).length - 1;
  const mx = (W - motion[6]) / 2;
  const o = (i: number): P => [mx + midOf(motion, i, MOTION.face), MOTION.y - 125];
  const hop = hopOf(o(1), o(4));
  const at = path(hop, X + design[6] + STOP.x);
  const dot = at(f);
  const over = f >= E.stop;
  const ground = over ? C.black : [C.black, C.cobalt, C.green, C.yellow, C.pink][n];
  const since = f - AT[n];
  // the frame round the last word, as large as it has been pulled
  const [right, foot] = [FRAME.x + (X + design[6] + STOP.x - FRAME.x) * pulled(f), FRAME.y + (FRAME.foot - FRAME.y) * pulled(f)];
  // how much of the last word is left: up to the dot on its way back, and nothing once the dot is on the first key
  const edge = f < E.swell - 7 ? W : f < E.swell ? dot[0] * (1 - ramp(f, E.swell - 2, E.swell, ease.in)) : 0;
  return (
    <AbsoluteFill style={{background: ground}}>
      <Sheet>
        <defs>
          <clipPath id="table-word"><rect x={0} y={0} width={Math.max(0, edge)} height={H} /></clipPath>
          <clipPath id="table-keys"><rect x={edge} y={0} width={W} height={H} /></clipPath>
        </defs>
        {n === 0 && <Hit word={YOUR} xs={your} x={LAST[0] - (your[1] + your[2] - YOUR.face.track * YOUR.face.size) / 2} since={since % 8} keep={1} from={300} />}
        {n === 1 && (
          <g strokeLinecap="round" strokeWidth={TRACK.thick}>
            <Hit word={AGENT} xs={agent} x={X} since={since} keep={2} from={120} near={dot[0]} pull={300 * ramp(since, 0, 4)} />
            <path d={`M${TRACK.x0} ${TRACK.y}H${TRACK.x1}`} stroke="#5F74FF" />
            <path d={`M${TRACK.x0} ${TRACK.y}H${Math.max(TRACK.x0, dot[0])}`} stroke={C.white} />
          </g>
        )}
        {n === 2 && (
          <g>
            <Hit word={DOES} xs={does} x={X} since={since} keep={1} from={120} near={dot[0]} pull={300 * ramp(since, 0, 3)} />
            <path d={WAY.d} fill="none" stroke={C.white} strokeWidth={26} />
            {[340, 860, 1380].map((x) => <circle key={x} cx={x} cy={TRACK.y} r={38} fill={C.green} stroke={C.white} strokeWidth={18} />)}
          </g>
        )}
        {n === 3 && (
          <g fill="none" stroke={C.ink}>
            <Hit word={MOTION} xs={motion} x={mx} since={since} from={120} fill={C.ink} near={dot[0]} pull={200 * swell(f, (HOP[0] + HOP[1]) / 2, 3)} />
            <path d={`M${hop.a.join(' ')}C${[...hop.ha, ...hop.hb, ...hop.b].join(' ')}`} strokeWidth={7} />
            {([[hop.a, hop.ha], [hop.b, hop.hb]] as const).map(([p, h]) => (
              <g key={p[0]} strokeWidth={5}>
                <path d={`M${p.join(' ')}L${h.join(' ')}`} opacity={0.55} />
                <rect x={h[0] - 17} y={h[1] - 17} width={34} height={34} fill={C.yellow} strokeWidth={7} />
              </g>
            ))}
            {/* every place the dot was in, a frame apart */}
            {Array.from({length: Math.max(0, Math.min(f, HOP[1]) - HOP[0] + 1)}, (_, i) => {
              const [x, y] = along(hop, hopped(HOP[0] + i));
              return <circle key={i} cx={x} cy={y} r={62} strokeWidth={6} />;
            })}
          </g>
        )}
        {n === 4 && !over && (
          <g>
            {/* left of the dot the word still stands, right of it there are keys */}
            {f < E.swell && (
              <g clipPath="url(#table-word)">
                <g transform={`translate(${FRAME.x} ${FRAME.y}) scale(${pulled(f)}) translate(${-FRAME.x} ${-FRAME.y})`}>
                  <Hit word={DESIGN} xs={design} x={X} since={since} keep={5} from={120} fill={C.wine} />
                </g>
                <g fill={C.pink} stroke={C.wine} strokeWidth={FRAME.line}>
                  <rect x={FRAME.x} y={FRAME.y} width={right - FRAME.x} height={foot - FRAME.y} fill="none" />
                  {[[FRAME.x, FRAME.y], [right, FRAME.y], [FRAME.x, foot], [right, foot]].map(([x, y]) => (
                    <rect key={`${x} ${y}`} x={x - FRAME.knob / 2} y={y - FRAME.knob / 2} width={FRAME.knob} height={FRAME.knob} />
                  ))}
                </g>
              </g>
            )}
            {f > E.swell - 8 && (
              <g clipPath="url(#table-keys)">
                {Array.from({length: KEY.n}, (_, i) => <rect key={i} x={i * KEY.w - 0.5} y={0} width={KEY.w + 1} height={KEY.y} fill={world(f, i)[0]} />)}
                {/* the wood under the keys: it shows between them, and under the edge of one that is down */}
                <rect x={0} y={KEY.y} width={W} height={H - KEY.y} fill={C.ink} />
                {Array.from({length: KEY.n}, (_, i) => {
                  const down = held(f, i);
                  const deep = DOWN * down + shiver(f, i);
                  return <rect key={i} x={i * KEY.w + KEY.gap / 2} y={KEY.y} width={KEY.w - KEY.gap} height={H - KEY.y - deep + 20 * (1 - Math.min(1, deep / 4))} rx={10} fill={mix(world(f, i)[0], C.white, down)} />;
                })}
                {SHARPS.map((i) => <rect key={i} x={i * KEY.w - 47} y={KEY.y - 20} width={94} height={KEY.sharp + 20 - 0.5 * shiver(f, i)} rx={10} fill={C.ink} />)}
                <rect x={0} y={KEY.y - 16} width={W} height={16} fill={C.ink} />
              </g>
            )}
            {/* what is written over the keys is in the ink of each key's world */}
            {[C.ink, C.wine, C.white].map((ink, k) => {
              const keys = Array.from({length: KEY.n}, (_, i) => i).filter((i) => world(f, i)[1] === ink);
              return keys.length === 0 ? null : (
                <g key={ink} clipPath={`url(#table-ink-${k})`}>
                  <clipPath id={`table-ink-${k}`}>{keys.map((i) => <rect key={i} x={i * KEY.w} y={0} width={KEY.w} height={KEY.y} />)}</clipPath>
                  <Speak f={f} at={E.swell - 6} text="And writes the music." x={118} y={184} face={{size: 138}} fill={ink} rate={0.4} />
                </g>
              );
            })}
          </g>
        )}
        <Dot f={f} at={at} lean={0.9} />
      </Sheet>
    </AbsoluteFill>
  );
};
