import React from 'react';
import {brake, clamp01, ease, lerp, ramp} from '../../src/engine/motion';
import {bend, bendable, centreline, curved, type Eye, eyeBetween, insideAt, lengthAtX, longOf, rounded, strung, waitingIn} from '../../src/engine/stroke';
import {Ribbon, Seen} from '../../src/engine/Ribbon';
import type {Point} from '../../src/engine/stretch';
import {BERTH, clockOf, DAY, NAME, SAID, STOPS, WAKE} from './trip';
import {T} from './timing';

// One line, 120 thick, from the first frame to the last. Two places: the night (green ground, vermilion line) and the morning, which waits
// inside the line's pink end (pink ground, green line).
const C = {night: '#0D3B31', band: '#17493E', line: '#FF5A2C', dawn: '#F9C3CF', pale: '#F6EBDC'};
const LINE = 120;
const SAY = 84;

const E = {
  back: [T.evening.events.back, T.evening.events.rest + 4],
  rest: T.evening.events.rest,
  shut: T.evening.events.shut,
  lie: [T.sleep.from + T.sleep.events.bend, T.sleep.from + T.sleep.events.lie],
  last: T.sleep.from + T.sleep.events.last,
  leave: T.sleep.from + T.sleep.events.leave,
  pull: T.night.from + T.night.events.pull,
  land: T.night.events.land.map((v) => T.night.from + v),
  run: [T.night.from + T.night.events.depart, T.night.from + T.night.events.arrive],
  dive: [T.morning.from, T.morning.from + T.morning.events.inside],
  rest2: T.morning.from + T.morning.events.rest,
  leave2: T.morning.from + T.morning.events.leave,
  write: [T.morning.from + T.morning.events.write, T.morning.from + T.morning.events.written],
  tour: [T.morning.from + T.morning.events.tour, T.morning.from + T.morning.events.stand],
};
/** the stretches that need an open shutter */
export const FAST: [number, number][] = [[0, E.back[1]], [E.lie[0] + 1, E.lie[1] + 6], [E.leave, E.pull + 30], [E.dive[0], E.rest2], [E.leave2, E.tour[1]]];

// ---- the night

const FLOOR = 770;
const CLOSE: Eye = {x: 960, y: FLOOR, zoom: 4.6};
const NEAR: Eye = {x: 960, y: 540, zoom: 1};
const FAR: Eye = {x: 960, y: 540, zoom: 0.42};
/** a place on the product's screen, in the night's own coordinates */
const onScreen = (x: number, y: number): Point => [FAR.x + (x - 960) / FAR.zoom, FAR.y + (y - 540) / FAR.zoom];
const HALF = 2900;

const xOf = (hours: number) => 530 + (hours - STOPS[0].out) * 97.2;
const yOf = (km: number) => 300 + km * 0.533;
const route = rounded(
  [onScreen(-150, yOf(0)), ...STOPS.flatMap((s) => (s.in === s.out ? [onScreen(xOf(s.in), yOf(s.km))] : [onScreen(xOf(s.in), yOf(s.km)), onScreen(xOf(s.out), yOf(s.km))])), onScreen(2080, yOf(STOPS[STOPS.length - 1].km))],
  150,
);
const FLAT = bendable([[960 - HALF, FLOOR], [960 + HALF, FLOOR]]);
/** The rows of windows on both sides of the sentence, counted from its middle. The first one after the sentence is the last to go to sleep. */
const AWAKE = 1;
const WINDOWS = Array.from({length: 26}, (_, i) => i - 6);
const windowAt = (i: number) => (i < 1 ? -455 + i * 132 : 455 + (i - 1) * 132);

/** head, shoulder, waist, hip, knees, feet. `up` is a breath, 0 to 1 */
const sleeper = (up: number) =>
  bendable(
    curved([
      [960 - HALF, FLOOR],
      [20, FLOOR],
      [180, FLOOR - 24],
      [480, FLOOR - 246],
      [690, FLOOR - 176],
      [990, FLOOR - 392 - 46 * up],
      [1290, FLOOR - 300 - 30 * up],
      [1510, FLOOR - 262],
      [1750, FLOOR - 70],
      [1960, FLOOR],
      [960 + HALF, FLOOR],
    ]),
  );
const ROUTE = bendable(route);
const LONG = longOf(ROUTE.pts);
const along = (hours: number) => lengthAtX(ROUTE.pts, onScreen(xOf(hours), 0)[0]);
const DAWN = along(WAKE) / LONG;
const INSIDE = insideAt(ROUTE.pts, lengthAtX(ROUTE.pts, onScreen(1850, 0)[0]), LINE);

/** One breath, in and out, that ends as the camera leaves. */
const breath = (f: number) => 0.5 - Math.cos(clamp01((f - E.lie[1] + 6) / (E.pull - E.lie[1] + 6)) * 2 * Math.PI) / 2;

const nightLine = (f: number): Point[] => {
  const down = (u: number) => ramp(f, E.lie[0] + 5 * u, E.lie[1] - 5 + 5 * u, ease.inOut);
  if (f < E.pull) return bend(FLAT, sleeper(breath(f)), down);
  return bend(sleeper(0), ROUTE, (u) => ramp(f, E.pull + 6 * u, E.pull + 22 + 6 * u, ease.inOut));
};

const hoursAt = (f: number) => lerp(STOPS[0].out, STOPS[STOPS.length - 1].in, ramp(f, E.run[0], E.run[1], ease.sway));

/** What is read in the product: capitals of 34. One stop is lit, the next one, from the moment the train leaves the one before it. The others are pale. */
const READ = 48;
const nextStop = (i: number, now: number) => {
  const [from, to] = [i ? STOPS[i - 1].out : -Infinity, i < STOPS.length - 1 ? STOPS[i].out : Infinity];
  return clamp01((now - from) * 1.6 + (i === 1 ? 0 : 0.5)) * clamp01((to - now) * 1.6 + (i ? 0.5 : 1));
};

/** The product: the whole screen is its page. Each station's strip runs out from where the line has landed on it, and what is written there is on the strip. */
const Timetable: React.FC<{f: number; font: string; id: string}> = ({f, font, id}) => {
  const now = hoursAt(f);
  const head = ramp(f, E.land[0] - 6, E.land[0] + 8);
  const type = (size: number, ink = C.pale): React.CSSProperties => ({fontFamily: font, fontSize: size, fontWeight: 500, letterSpacing: '-0.015em', color: ink});
  return (
    <g transform={waitingIn(FAR)}>
      <g transform={`translate(0 ${lerp(-260, 0, head)})`}>
        <text x={90} y={116} fill={C.pale} style={type(READ)}>{DAY}</text>
        <text x={90} y={176} fill={C.pale} style={type(READ)}>{BERTH}</text>
        <text x={1830} y={176} textAnchor="end" fill={C.pale} style={{...type(132), letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums'}}>{clockOf(now)}</text>
      </g>
      {STOPS.map((s, i) => {
        const p = ramp(f, E.land[i], E.land[i] + 16);
        if (p <= 0) return null;
        const mid = xOf((s.in + s.out) / 2);
        const [x0, x1, y] = [lerp(mid, 0, p), lerp(mid, 1920, p), yOf(s.km)];
        const lit = lerp(0.5, 1, nextStop(i, now));
        const wake = i === STOPS.length - 1;
        return (
          <g key={s.name}>
            <clipPath id={`${id}${i}`}>
              <rect x={x0} y={y - 36} width={x1 - x0} height={72} />
            </clipPath>
            <g clipPath={`url(#${id}${i})`}>
              <rect x={0} y={y - 36} width={1920} height={72} fill={C.band} />
              {i > 0 && (
                <g opacity={lit}>
                  <text x={90} y={y + 17} fill={C.pale} style={type(READ)}>{s.name}</text>
                  <text x={372} y={y + 17} fill={C.pale} style={type(READ)}>{s.clock}</text>
                </g>
              )}
              <text x={wake ? 548 : 1830} y={y + 17} textAnchor={wake ? 'start' : 'end'} opacity={wake ? 1 : lit} fill={wake ? C.dawn : C.pale} style={type(READ)}>{s.note}</text>
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** Five carriages, counted from the first. Their lamps come on one after the other, and they are green on the pink, where it is morning. */
const carriages = (d: number, lamps: (at: number) => string, grow: (i: number) => number, size = 1) =>
  Array.from({length: 5}, (_, i) => {
    const from = d - (62 + i * 74) * size;
    return {from, to: from + 54 * size * grow(i), ink: lamps(from), weight: 34 * size};
  });

/** The train on the timetable. When it has arrived it runs on into the morning: the first carriage goes ahead, the gaps close, and it thins to what will be a line of 120 inside. */
const train = (f: number) => {
  const on = ramp(f, E.dive[0] - 3, E.dive[1] - 5, ease.inOut);
  const cars = carriages(along(hoursAt(f)), (d) => (d > DAWN * LONG ? C.night : C.pale), (i) => ramp(f, E.run[0] - 14 + 2 * i, E.run[0] - 6 + 2 * i));
  return cars.map((car, i) => ({...car, to: lerp(car.to, i ? cars[i - 1].from + 1 : car.to + 640, on), weight: lerp(car.weight, LINE / INSIDE.zoom, on)}));
};

/** They shut from the far ends to the middle, and then the one that is still awake. */
const windows = (f: number, middle: number) =>
  WINDOWS.flatMap((i) => {
    const at = i === AWAKE ? E.last : E.shut[Math.max(0, i < 1 ? 7 + 2 * i : 10 - 2 * i)];
    const shut = ramp(f, at, at + 5, ease.inOut);
    const d = middle + windowAt(i);
    return shut < 1 ? [{from: d - 41, to: d + 41, ink: C.pale, weight: 58 * (1 - shut)}] : [];
  });

const Night: React.FC<{f: number; font: string; id: string}> = ({f, font, id}) => {
  const pts = nightLine(f);
  const long = longOf(pts);
  // the train brakes: the windows and the sentence between them move as one thing
  const said = f < E.pull + 14;
  const left = 1500 * (1 - brake(f, -1, E.rest, 2));
  const away = 2600 * ramp(f, E.leave, E.pull + 14, ease.in);
  const words = long / 2 - left + away + 170 * ramp(f, E.lie[0], E.lie[1] + 6, ease.inOut);
  const pull = ramp(f, E.pull, E.pull + 26, ease.inOut);
  const paris = ramp(f, E.land[0], E.land[0] + 14);
  return (
    <>
      {f >= E.land[0] - 6 && <Timetable f={f} font={font} id={id} />}
      <Ribbon
        pts={pts}
        weight={LINE}
        ink={C.line}
        runs={[
          {from: long * lerp(0.97, DAWN, pull), to: long, ink: C.dawn},
          ...(said ? windows(f, words) : []),
          ...(f > E.run[0] - 14 ? train(f) : []),
        ]}
        riders={[
          ...(said ? [{text: SAID.evening, at: words, size: SAY, ink: C.night, font, tracking: -0.02}] : []),
          ...(f >= E.land[0] ? [{text: `${STOPS[0].name}  ${STOPS[0].clock}`, at: lengthAtX(pts, onScreen(lerp(-180, 222, paris), 0)[0]), size: READ / FAR.zoom, ink: C.night, font, tracking: -0.015}] : []),
        ]}
      />
    </>
  );
};

// ---- the morning

// each letter starts and ends on the line, going right
const LETTERS: Record<string, Point[]> = {
  e: centreline('M0 0 C84 0 236 -74 236 -158 C236 -214 202 -240 164 -240 C114 -240 86 -194 86 -134 C86 -50 132 0 214 0'),
  l: centreline('M0 0 C90 0 226 -170 226 -352 C226 -424 200 -460 166 -460 C122 -460 96 -404 96 -326 L96 -134 C96 -46 136 0 214 0'),
};
const SIZE = 2.5;
const ROAD = 540;
const NAMED: Eye = {x: 1290, y: -14, zoom: 0.56};

const WAY = strung([...NAME].map((ch) => ({pts: LETTERS[ch], size: SIZE})), {from: -3000, x: 0, to: 5200, y: ROAD});
/** how far behind the end of the line its words ride */
const BEHIND = 1100;
/** where the last words stop, and how far the line that carries them has run by then */
const LAST = lengthAtX(WAY.pts, 2345);
/** The line has one end. It comes in from the right, runs back until it stands where the first letter begins, turns, and writes. */
const HEAD: [number, number, number] = [5100, 2960, LAST + BEHIND];
const headAt = (f: number) => (f < E.write[0] ? lerp(HEAD[0], HEAD[1], ramp(f, E.leave2, E.write[0], ease.inOut)) : lerp(HEAD[1], HEAD[2], ramp(f, E.write[0], E.write[1], ease.inOut)));
/** the part of each letter that passes over its own first stroke */
const OVER: Record<string, [number, number]> = {e: [0.66, 0.97], l: [0.74, 0.92]};
const LAPS = WAY.at.map(([a, b], i): [number, number] => [lerp(a, b, OVER[NAME[i]][0]), lerp(a, b, OVER[NAME[i]][1])]);

const STRAIGHT: Point[] = [[-3000, ROAD], [9200, ROAD]];

/** One train on one road. It brings its sentence, backs out with it to where the name begins, and comes again with the last words through the name.
 * The words change while they are outside the picture. */
const Morning: React.FC<{f: number; font: string}> = ({f, font}) => {
  const head = headAt(f);
  const writes = f >= E.write[0];
  if (!writes) {
    const left = 1650 * (1 - brake(f, E.dive[1] - 1, E.rest2, 2));
    return <Ribbon pts={STRAIGHT} weight={LINE} ink={C.night} to={f < E.leave2 ? undefined : head} riders={[{text: SAID.morning, at: 3960 - left + head - HEAD[0], size: SAY, ink: C.dawn, font, tracking: -0.02}]} />;
  }
  return (
    <Ribbon
      pts={WAY.pts}
      weight={LINE}
      ink={C.night}
      ground={C.dawn}
      to={head}
      over={LAPS.filter(([a]) => head > a + 1).map(([a, b]): [number, number, number] => [a, Math.min(b, head), 19])}
      runs={f > E.tour[0] ? carriages(lerp(WAY.at[0][0] + 700, WAY.at[2][1] + 120, ramp(f, E.tour[0], E.tour[1], ease.sway)), () => C.line, (i) => ramp(f, E.tour[0] + i, E.tour[0] + 6 + i), 1.4) : []}
      riders={[{text: SAID.end, at: head - BEHIND, size: 104, ink: C.dawn, font, tracking: -0.015}]}
    />
  );
};

/** The whole film: what it looks like at frame `f`, which may lie between two frames. */
export const Picture: React.FC<{f: number; font: string}> = ({f, font}) => {
  const id = React.useId().replace(/\W/g, ''); // an open shutter draws this many times in one frame
  const inside = f >= E.dive[1];
  const back = ramp(f, E.pull, E.pull + 24, ease.inOut);
  const eye = f < E.lie[0] ? eyeBetween(CLOSE, NEAR, ramp(f, E.back[0], E.back[1], ease.inOut)) : f < E.dive[0] ? eyeBetween(NEAR, FAR, back) : eyeBetween(FAR, INSIDE, ramp(f, E.dive[0], E.dive[1], ease.sway));
  const name = ramp(f, E.leave2, E.write[0], ease.inOut); // there before the line turns, so that its end never leaves the picture
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, background: inside ? C.dawn : C.night}}>
      {inside ? (
        <Seen eye={eyeBetween(NEAR, NAMED, name)}>
          <Morning f={f} font={font} />
        </Seen>
      ) : (
        <Seen eye={eye}>
          <Night f={f} font={font} id={id} />
        </Seen>
      )}
    </svg>
  );
};
