import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp01, ease, keyed, lerp, ramp, swell} from '../../../src/engine/motion';
import {Dot, Folder, mixP, type P, Sheet, Speak} from '../kit';
import {C, NOD} from '../theme';
import {T} from '../timing';
import {KNOB, PILL} from './monorail';

// The switch goes over and the light is on. It is the first of three requests, and every yes changes the whole room: the switch that has gone over grows until
// it is the ground. Then it is one of a wall of nine hundred, and the wall says the product's name and does what it says.

const E = T.nod.events;
const ROWS = [
  {who: 'Priya', what: 'a new laptop', n: '$1,420', y: 440},
  {who: 'Omar', what: 'three days off', n: '9 – 11 March', y: 696},
  {who: 'June', what: 'the Lisbon lease', n: '14 pages', y: 952},
];
const SX = 1650;
const [SW, SH] = [208, 108];
const KR = 40;
export const OFF = '#FFE9F0';
/** How fast the pink runs out of the last switch, in pixels a frame. */
const FLOOD = 180;
/** When a switch has gone over it grows, in its own shape and colour, until the room is that colour: wine, pink, wine. */
const YES = E.pours;
const FULL = 9;
const grown = (f: number, i: number) => {
  const k = ramp(f, YES[i], YES[i] + FULL, ease.in);
  const h = lerp(SH, 2300, k);
  const w = lerp(SW, 5200, k);
  return {k, x: SX - w / 2, y: ROWS[i].y - h / 2, w, h, r: h / 2};
};
/** The room by day and by night: its ground, what is written, and a switch that is off, its knob, one that is on, its knob. */
const ROOMS = [
  {ground: C.pink, ink: C.wine, off: '#FFE9F0', idle: '#F79DB8', on: C.wine, knob: C.pink},
  {ground: C.wine, ink: C.pink, off: '#5A1B37', idle: '#96426A', on: C.pink, knob: C.wine},
];

// the wall: 41 by 23 switches, the middle one in the middle of the frame
export const CELL = 48;
const COLS = 41;
const LINES = 23;
export const cell = (c: number, r: number): P => [960 + (c - 20) * CELL, 540 + (r - 11) * CELL];
export const CELLS = Array.from({length: COLS * LINES}, (_, i) => ({c: i % COLS, r: Math.floor(i / COLS)}));
/** The middle of the o, counted in cells from the middle of the frame. */
const DROP = 1;
/** From this row down the wall makes room for a line of words. */
const CLEAR = 19;

export const ring = (u: number, v: number, x: number, R: number, w: number) => Math.abs(Math.hypot(u - x, v) - (R - w / 2)) - w / 2;
export const bar = (u: number, v: number, a: number, b: number, top: number, end: number) => Math.max(a - u, u - b, top - v, v - end);
/** How far a cell is from the word, in cells: less than nothing inside it. u and v are cells from the middle of the o. */
const off = (u: number, v: number) => {
  const [R, w] = [5.4, 2.7];
  const n = Math.min(bar(u, v, -17.4, -14.7, -R, R), bar(u, v, -9.3, -6.6, -0.4, R), Math.max(ring(u, v, -12, R, w), v));
  const d = Math.min(ring(u, v, 12, R, w), bar(u, v, 14.7, 17.4, -10.6, R));
  return Math.min(n, ring(u, v, 0, R, w), d);
};
/** How much of a cell the word covers, 0 to 1. */
const word = (u: number, v: number) => clamp01(0.5 - off(u, v) * 1.3);

/** Where the dot is at the end, in the middle of the only letter left. The next shot starts from here. */
export const LAST: readonly [number, number, number] = [960, 540 + DROP * CELL, 62];

/** How far the rings have run, in cells: out for two beats, held for a moment, and back faster. */
const away = (f: number) => keyed(f, [[E.waves[0], 0], [E.waves[1], 13, (t) => 1 - (1 - t) ** 1.4], [E.word, -13, ease.in]]);
const bob = (f: number) => E.nods.reduce((s, n) => s + 1.5 * swell(f, n + 1, 3.1), 0);

const at = (f: number): readonly [number, number, number] => {
  // over, up into the first row, and down from row to row, a switch on every beat
  const over = ramp(f, E.light - 3, E.light + 4, ease.inOut);
  const small = ramp(f, E.row, E.row + 12, ease.inOut);
  const big: P = [lerp(KNOB.x, 2 * PILL.x - KNOB.x, over), PILL.y];
  const [l, r] = [SX - SW / 2 + SH / 2, SX + SW / 2 - SH / 2];
  let p = mixP(big, [r, ROWS[0].y], small);
  E.flips.forEach((t, i) => {
    const hop = ramp(f, t - 9, t - 1, ease.inOut);
    p = mixP(p, [l, ROWS[i + 1].y], hop);
    p = [p[0] + 70 * Math.sin(Math.PI * hop), p[1]];
    p = mixP(p, [r, ROWS[i + 1].y], ramp(f, t, t + 6, ease.inOut));
  });
  const go = ramp(f, E.many - 11, E.many, ease.inOut);
  const down = ramp(f, E.word - 4, E.word + 8, ease.inOut);
  p = mixP(p, [960, 540 + CELL * (DROP * down + bob(f))], go);
  return [p[0], p[1], lerp(lerp(lerp(KNOB.r, KR, small), 26, go), LAST[2], down)];
};

export const mix = (a: string, b: string, t: number) => (t <= 0 ? a : t >= 1 ? b : `color-mix(in oklab, ${b} ${(t * 100).toFixed(1)}%, ${a})`);

const Wall: React.FC<{f: number}> = ({f}) => {
  const shift = DROP + bob(f);
  return (
    <g>
      {CELLS.map(({c, r}) => {
        const [x, y] = cell(c, r);
        const far = Math.hypot(c - 20, r - 11);
        // behind the edge of the pink
        const seen = E.many - 11 + (Math.hypot(x - SX, y - ROWS[2].y) + 40) / FLOOD;
        const up = ramp(f, seen, seen + 7, ease.out);
        if (up <= 0) return null;
        // rings run out from the dot, eight cells to a beat, and then the wall breathes in and draws them back
        const reach = clamp01((f - E.waves[0]) * 1.5 - far + 1) * (1 - ramp(f, E.word - 12, E.word - 2, ease.in));
        let on = reach * clamp01(0.5 - 2.4 * Math.cos((far - away(f)) * ((Math.PI * 2) / 9.5)));
        const say = ramp(f, E.word - 4 + far * 0.3, E.word + 3 + far * 0.3, ease.inOut);
        on = lerp(on, word(c - 20, r - 11 - shift), say);
        // it nods: the word goes down and up, and each time a ring runs out from the dot through every switch that is not in the word
        const wide = Math.hypot(c - 20, r - 11 - shift);
        const clear = clamp01((off(c - 20, r - 11 - shift) - 0.9) / 1.1);
        on = Math.max(on, clear * E.nods.reduce((v, n) => v + swell(wide, (f - n) * 1.9, 1.5), 0));
        // at the end only the letter round the dot stays on
        const alone = ramp(f, E.alone + (17 - Math.min(17, far)) * 0.35, E.alone + 5 + (17 - Math.min(17, far)) * 0.35, ease.inOut);
        on = lerp(on, clamp01(0.5 - ring(c - 20, r - 11 - shift, 0, 5.4, 2.7) * 1.3), alone);
        const here = r < CLEAR ? 1 : 1 - ramp(f, E.word - 10 + far * 0.2, E.word - 3 + far * 0.2, ease.in);
        const w = 40 * here * up;
        const h = 23 * here * up;
        const k = 8.6 * up * here;
        return (
          <g key={`${c}-${r}`}>
            <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={mix(OFF, C.wine, on)} />
            {k > 0.2 && <circle cx={x + lerp(-9.5, 9.5, on) * up} cy={y} r={k} fill={mix('#F79DB8', C.pink, on)} />}
          </g>
        );
      })}
    </g>
  );
};

/** The three requests in one of the two lights. */
const Asks: React.FC<{f: number; room: (typeof ROOMS)[number]}> = ({f, room}) => {
  const small = ramp(f, E.row, E.row + 12, ease.inOut);
  const first = {x: lerp(PILL.x, SX, small), y: lerp(PILL.y, ROWS[0].y, small), w: lerp(PILL.w + PILL.line, SW, small), h: lerp(PILL.h + PILL.line, SH, small)};
  // a yes runs back through what was asked, letter by letter, away from the switch
  const yes = (i: number) => (x: number) => 330 * swell(f, YES[i] - 2 + (SX - x) / 190, 2.4);
  return (
    <g>
      <rect width={1920} height={1080} fill={room.ground} />
      <Folder f={f} at={E.row - 6} out={E.many + 6} name="nod" x={154} y={104} fill={room.ink} />
      <Speak f={f} at={E.row - 5} out={E.many + 6} text="And one for approvals." x={150} y={226} face={{family: NOD, size: 130}} fill={room.ink} rate={0.4} extra={(x) => YES.reduce((v, _, i) => v + 0.7 * yes(i)(x - 300), 0)} />
      {ROWS.map((row, i) => {
        const t = i === 0 ? -9 : E.flips[i - 1];
        const on = ramp(f, t, t + 6, ease.inOut);
        const here = f >= t - 2 && f < (i < 2 ? E.flips[i] - 9 : E.many - 11);
        const come = i === 0 ? 1 : ramp(f, E.row + 5 + i * 3, E.row + 14 + i * 3, ease.out);
        const {x, y, w, h} = i === 0 ? first : {x: SX, y: row.y, w: SW * come, h: SH * come};
        const said = E.row + 2 + i * 2;
        return (
          <g key={row.who}>
            <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={mix(room.off, room.on, on)} />
            {!here && <circle cx={x + lerp(-1, 1, on) * (w / 2 - h / 2)} cy={y} r={KR * come} fill={mix(room.idle, room.knob, on)} />}
            <g opacity={lerp(0.55, 1, on)}>
              <Speak f={f} at={said} text={row.who} x={150} y={row.y + 40} face={{family: NOD, size: 142}} fill={room.ink} extra={yes(i)} />
              <Speak f={f} at={said + 2} text={row.what} x={590} y={row.y + 40} face={{family: NOD, size: 64, weight: 400, track: -0.01}} fill={room.ink} rate={0.4} extra={yes(i)} />
              <Speak f={f} at={said + 4} text={row.n} x={1112} y={row.y + 40} face={{family: NOD, size: 64, weight: 400, track: -0.01}} fill={room.ink} rate={0.4} extra={yes(i)} />
            </g>
          </g>
        );
      })}
    </g>
  );
};

export const Nod: React.FC = () => {
  const f = useCurrentFrame();
  const lit = f >= E.light;
  // the last switch goes over, and pink pours out of it over the whole room; the wall is on it
  const flood = (f - E.many + 11) * FLOOD;
  // the light the room is in, and the next one growing over it
  const done = YES.filter((t) => f >= t + FULL).length;
  const next = done < YES.length && f > YES[done] ? grown(f, done) : null;
  return (
    <AbsoluteFill style={{background: lit ? C.pink : C.black}}>
      <Sheet>
        {!lit && <rect x={PILL.x - PILL.w / 2} y={PILL.y - PILL.h / 2} width={PILL.w} height={PILL.h} rx={PILL.h / 2} fill={C.black} stroke={C.white} strokeWidth={PILL.line} />}
        {lit && <g>
          {f < E.many + 1 && <Asks f={f} room={ROOMS[done % 2]} />}
          {next && (
            <g clipPath="url(#nod-yes)">
              <clipPath id="nod-yes"><rect x={next.x} y={next.y} width={next.w} height={next.h} rx={next.r} /></clipPath>
              <Asks f={f} room={ROOMS[(done + 1) % 2]} />
            </g>
          )}
          {flood > 0 && <circle cx={SX} cy={ROWS[2].y} r={flood} fill={C.pink} />}
          {flood > 0 && <Wall f={f} />}
          <Speak f={f} at={E.word + 4} out={E.alone - 3} text="Approvals, in one tap." x={960 - 17.4 * CELL} y={1010} face={{family: NOD, size: 84, track: -0.02}} fill={C.wine} rate={0.4} />
        </g>}
        <Dot f={f} at={at} lean={0.8} />
      </Sheet>
    </AbsoluteFill>
  );
};
