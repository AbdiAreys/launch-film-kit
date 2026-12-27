import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, keyed, lerp, ramp, rand} from '../../../src/engine/motion';
import {Dot, mixP, type P, Say, Sheet, Speak, useWide} from '../kit';
import {C, H, MONO, Photo, W} from '../theme';
import {T} from '../timing';
import {END} from './Table';

// The quiet part. The music has stopped. One night of somebody's work, a dot for every minute of it, and all of them go into the
// last one. Then the sun comes up: the dot is the sun of a photograph.

const E = T.days.events;
const PITCH = 32;
const X0 = 960 - 25.5 * PITCH;
const TOPS = [172, 456];
const COUNT = 728;
const place = (d: number): P => [X0 + Math.floor((d % 364) / 7) * PITCH, TOPS[Math.floor(d / 364)] + (d % 7) * PITCH];
const LAST = place(COUNT - 1);
/** How much was done in a minute: nothing for a while after it broke, and more and more towards the morning. From ten to eight in the evening. */
const MINUTES = Array.from({length: COUNT}, (_, d) => {
  const col = Math.floor(d / 7);
  const away = (col > 27 && col < 30) || col === 71;
  const busy = 0.27 + 0.4 * (d / COUNT) + (col > 94 ? 0.3 : 0);
  const v = away ? 0 : rand(d * 1.7 + 3) < busy + 0.16 ? 0.3 + 0.7 * rand(d + 91) : 0;
  return {d, p: place(d), v};
});
/** Five moments somebody remembers. `y` is the line it is written on: over the first half of the night, or under the second. The last is still to
 * come: it is the dot's own, and the others make room for its name. */
const NOTES = [
  {d: 0, t: '7:50 pm. first prompt', y: 126},
  {d: 195, t: '11:05 pm. it broke', y: 126},
  {d: 442, t: '3:12 am. it works', y: 722},
  {d: 602, t: '5:52 am. ship it', y: 722},
  {d: COUNT - 1, t: 'launch day', y: 722},
];
const NOTE = 60;
/** A remembered moment is felt in the whole night: a ring goes out from it through the dots. On the bad one they flinch instead. */
const RINGS = [0, -1, 1, 0.8].map((much, i) => ({much, p: place(NOTES[i].d), i})).filter((r) => r.much);
const felt = (f: number, [x, y]: P) => {
  let sum = 0;
  for (const {much, p, i} of RINGS) {
    const t = f - E.named[i];
    if (t < 0 || t > 34) continue;
    const off = (Math.hypot(x - p[0], y - p[1]) - t * 44) / (much < 0 ? 170 : 74);
    sum += much * Math.exp(-off * off) * Math.exp(-t / 22);
  }
  return sum;
};
/** The sun of the photograph, and the round thing in every photograph of the next shot. */
export const SUN: readonly [number, number, number] = [960, 540, 250];
const clock = (f: number) => keyed(f, [[E.count, 0], ...NOTES.slice(1, -1).map(({d}, i) => [E.named[i + 1], d, ease.linear] as const), [E.last - 6, 686, ease.linear], [E.last + 1, COUNT, ease.inOut]]);

const at = (f: number): readonly [number, number, number] => {
  const p = mixP([END[0], END[1]], LAST, ramp(f, E.fall, E.fall + 14, ease.inOut));
  const go = ramp(f, E.last + 2, E.dawn + 5, ease.inOut);
  const q = mixP(p, [SUN[0], SUN[1]], go);
  // the last minute takes in all the others
  return [q[0], q[1], lerp(lerp(END[2], 13, ramp(f, E.fall, E.fall + 14)), SUN[2], ramp(f, E.last + 4, E.dawn + 5, ease.inOut))];
};

const ONE = 'You built it in one night.';
const TWO = 'Give it one good day.';
const FACE = {size: 96};

export const Days: React.FC = () => {
  const f = useCurrentFrame();
  const one = useWide(ONE, FACE);
  const two = useWide(TWO, FACE);
  if (!one || !two) return null;
  const now = clock(f);
  const [dx, dy, dr] = at(f);
  const dawn = ramp(f, E.dawn, E.dawn + 26, ease.inOut);
  const reach = lerp(SUN[2] - 520, 1240, ramp(f, E.dawn, E.dawn + 44, (t) => t * (0.45 + 0.55 * t)));
  const rise = ramp(f, E.dawn + 6, T.days.to - T.days.from + 2, (t) => t ** 1.3);
  const glow = (a: number) => `rgba(255,${Math.round(lerp(60, 128, rise))},${Math.round(lerp(10, 48, rise))},${(a * rise).toFixed(3)})`;
  return (
    <AbsoluteFill style={{background: C.black}}>
      <Sheet>
        {MINUTES.map(({d, p, v}) => {
          if (d === COUNT - 1) return null;
          const far = Math.hypot(p[0] - LAST[0], p[1] - LAST[1]);
          const here = ramp(f, E.fall + 2 + far / 190, E.fall + 9 + far / 190, ease.out);
          const lit = v * ramp(now, d, d + 22, ease.out);
          // each minute goes on its own, the near ones first
          const t0 = E.last + 1 + (far / 1650) * 9 + rand(d * 3.1 + 7) * 9;
          const go = ramp(f, t0, t0 + 13, ease.in);
          if (here <= 0 || go >= 1) return null;
          const way = mixP(p, [dx, dy], go);
          const side = (rand(d * 5.3 + 1) - 0.5) * 420 * Math.sin(Math.PI * go);
          const q: P = [way[0] + (side * (p[1] - dy)) / 900, way[1] + (side * (dx - p[0])) / 900];
          // the minutes that have just gone by are still large
          const near = lit > 0 ? Math.max(0, 1 - (now - d) / 64) : 0;
          const feel = felt(f, p);
          const r = lerp(3.4, 6.5 + 6.5 * v, lit > 0 ? lit / v : 0) * (1 + 0.55 * near * v) * here * lerp(1, 0.55, go) * (1 + 0.75 * feel);
          const g = Math.round(Math.min(255, lerp(64, 110 + 145 * v, lit > 0 ? lit / v : 0) * (1 + 0.9 * feel)));
          return <circle key={d} cx={q[0]} cy={q[1]} r={r} fill={`rgb(${g},${g},${g})`} />;
        })}
        {NOTES.map(({d, t, y}, i) => {
          const own = i === NOTES.length - 1;
          const out = own ? E.last + 3 : y === NOTES[NOTES.length - 1].y ? E.named[NOTES.length - 1] - 7 : E.last - 2;
          const k = ramp(f, E.named[i], E.named[i] + 5, ease.out) * (1 - ramp(f, out, out + 7, ease.in));
          return k <= 0 ? null : <Say key={d} x={place(d)[0] + (own ? 9 : -7)} anchor={own ? 'end' : 'start'} y={y} size={NOTE} family={MONO} weight={400} track={-0.02} fill={C.white} o={k}>{t}</Say>;
        })}
        <Speak f={f} at={E.says} out={E.last - 4} text={ONE} x={960 - one / 2} y={904} face={FACE} fill={C.white} rate={0.9} />
        <Dot f={f} at={at} lean={0.5} />
      </Sheet>
      {/* the light goes out from the sun, and it goes on rising until the frame is full of it */}
      {dawn > 0 && (
        <AbsoluteFill style={{maskImage: `radial-gradient(circle at ${SUN[0]}px ${SUN[1]}px, #000 ${reach}px, transparent ${reach + 520}px)`, filter: `brightness(${lerp(0.78, 1.14, rise)})`}}>
          <Photo name="sun" w={W} h={H} />
          <AbsoluteFill style={{mixBlendMode: 'screen', background: `radial-gradient(circle at ${SUN[0]}px ${SUN[1]}px, ${glow(0.2)} ${SUN[2] * 0.93}px, ${glow(0.95)} ${SUN[2] * 1.01}px, ${glow(0.62)} ${lerp(SUN[2], 480, rise)}px, ${glow(0.34)} ${lerp(SUN[2] * 1.5, 860, rise)}px, ${glow(0.12)} ${lerp(SUN[2] * 2, 1300, rise)}px)`}} />
        </AbsoluteFill>
      )}
      {dawn > 0 && dawn < 1 && <Sheet><circle cx={dx} cy={dy} r={dr} fill={C.dot} opacity={1 - ramp(f, E.dawn + 5, E.dawn + 26, ease.inOut)} /></Sheet>}
      <Sheet>
        <Speak f={f} at={E.give} text={TWO} x={960 - two / 2} y={944} face={FACE} fill={C.white} rate={0.9} />
      </Sheet>
    </AbsoluteFill>
  );
};
