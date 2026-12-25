import React from 'react';
import {AbsoluteFill, Freeze, Sequence, useCurrentFrame} from 'remotion';
import {filmFonts} from '../../../../src/engine/fonts';
import {type At, between, except, type Lay, soft} from '../../../../src/engine/lines';
import type {Look} from '../../../../src/engine/look';
import {ease, lerp, press, ramp} from '../../../../src/engine/motion';
import {shutter, Threads} from '../../../../src/engine/Threads';
import {Line, type TypeStyle} from '../../../../src/engine/type';
import fonts from '../../fonts.json';

// The taste is Engraved (docs/tastes/engraved.md): 84 threads draw everything. They are the rooms of an inn and who sleeps in them; then the same
// threads are the sea, the horizon and the moon. One thread is another colour: the room that is still free. It is the whole story, so follow it.

const F = filmFonts('__ID__', fonts);

const SAY = {
  key: 'Full tonight.', // PLACEHOLDER: what your customer wants to be able to say, in three words or fewer
  name: 'Roomward', // PLACEHOLDER: your name
  count: ['5', '6', 'of 6 taken'], // PLACEHOLDER: the number before the press and after it, and the words of your own screen
  days: ['Tonight', 'Sat 13', 'Sun 14', 'Mon 15'], // PLACEHOLDER: what your columns are. The first one is where the story happens
};
/** One row is one real thing. `from` is the column a stay begins in, `for` how many it lasts: the threads are thick exactly there. */
const CASE = [
  {row: 'Harbour', stays: [{who: 'Idris Vale', from: 0, for: 2}, {who: 'Pym wedding', from: 2, for: 3}]}, // PLACEHOLDER: a real row
  {row: 'Garden', stays: [{who: 'The Okafors', from: 0, for: 3}]}, // PLACEHOLDER: a long one
  {row: 'Stable', stays: [{who: 'M. Castell', from: 0, for: 1}, {who: 'Lindqvist', from: 1, for: 3}]}, // PLACEHOLDER: a full one
  {row: 'Loft', stays: [{who: 'Ada Brandt', from: 0, for: 2}]}, // PLACEHOLDER: the one the film is about. It is the only row that is not done yet
  {row: 'Gable', stays: [{who: 'Ruth Ames', from: 0, for: 2}]}, // PLACEHOLDER: a real row
  {row: 'Pantry', stays: [{who: 'Two from Leeds', from: 0, for: 4}]}, // PLACEHOLDER: a real row, with a thing in it only your trade would write
];
const INK = {
  night: '#0D1D55', // PLACEHOLDER: the deep ground. A colour, never black
  page: '#D5ECDD', // PLACEHOLDER: the pale ground. It disagrees with the deep one
  onNight: ['#58B7C4', '#C4DCD0', '#FFE6B5'], // PLACEHOLDER: the threads on the deep ground, left to right
  onPage: ['#12307F', '#0F5E8C', '#0B7F86'], // PLACEHOLDER: the threads on the pale ground
  pale: '#F3F1E2', // PLACEHOLDER: words on the deep ground
  dark: '#0D1D55', // PLACEHOLDER: words on the pale ground
  soft: '#8698C9', // PLACEHOLDER: what is only pencilled in
  one: '#FF4F2B', // PLACEHOLDER: the signal. One thread has it and nothing else
};
/** A bar is as deep as this, and everything that is not full is a hairline. The screen has no other lines: no frame, no cells, no buttons. */
const BAR = 58;
export const LOOK: Look = {grounds: [INK.night, INK.page], surface: INK.page, ink: INK.dark, soft: INK.soft, accent: INK.one, line: INK.onPage[0], rule: 4, corner: 0, voice: F.voice, weight: 500, size: 48, inks: {onNight: INK.pale}};
/** Words on the deep ground. */
const PALE = INK.pale;
const say = (color: string, size = LOOK.size, more: Partial<TypeStyle> = {}): TypeStyle => ({family: LOOK.voice, size, weight: LOOK.weight, tracking: -0.02, color, ...more});

const [W, H] = [1920, 1080];
const N = 84;
/** Which row is not done yet, and its thread. The rows above it have the threads before it, those below the ones after it, so nothing has to cross when
 * the table lets go: what lies above becomes sky, what lies below becomes sea. */
const ROW = 3;
const ONE = 51;
const seat = (i: number) => {
  const [above, below] = [ONE / ROW, (N - 1 - ONE) / (CASE.length - 1 - ROW)];
  return i < ONE ? {row: Math.floor(i / above), place: i % above, of: above} : {row: ROW + 1 + Math.floor((i - ONE - 1) / below), place: (i - ONE - 1) % below, of: below};
};

// The table. It runs out of the frame at the right, because a week does. The first column is the deep ground, and that is the door to the next picture.
const LEFT = 128;
const COLUMN = {x: 470, w: 400};
const day = (n: number) => COLUMN.x + COLUMN.w * n;
const rowY = (r: number) => 278 + 140 * r;
/** 0 to 1: how full a row is at a place along it. The threads come together at both ends of a stay, so it needs no edge. `ends` is how long that takes: a
 * single thick thread needs more room than a bundle, or its outline folds. */
const taken = (r: number, x: number, ends = 44) => Math.max(...CASE[r].stays.map((s) => soft((x - day(s.from) - 8) / ends) * soft((day(s.from + s.for) - 8 - x) / ends)));

/** Every frame number of the move. Each thing starts because the one before it arrived, and the last 20 frames are rest. */
const E = {down: 10, fill: 12, full: 30, open: 36, night: 64, loose: 40, sea: 82, said: 74};
export const frames = 118;

/** Where the hand presses: on the thread, under the name that is pencilled in. */
const TIP = {x: day(0) + 250, y: rowY(ROW) + 4};
/** The bar runs out from the finger to both ends of the stay. */
const filled = (f: number) => 860 * ramp(f, E.fill, E.full, ease.inOut);

const table = (f: number): Lay => {
  const along = (u: number) => lerp(LEFT, W + 160, u);
  const crowd: Lay = (i, u): At => {
    const {row, place, of} = seat(i);
    const x = along(u);
    const t = taken(row, x);
    return [x, rowY(row) + place * lerp(0.16, BAR / of, t) + 1, lerp(0.7, (BAR / of) * 0.72, t)];
  };
  const one: Lay = (_i, u) => {
    const x = along(u);
    const t = taken(ROW, x, 130) * soft((filled(f) - Math.abs(x - TIP.x)) / 60);
    const thick = lerp(LOOK.rule, BAR, t);
    return [x, rowY(ROW) + thick / 2, thick];
  };
  return except(crowd, {[ONE]: one});
};

// The picture. The same threads, one above the other from the top of the sky to the shore. An engraver has only thickness: here a thread is thick where
// there is light. Put your own thing where the moon is by changing `lit`; it wants to be round or tall, off the middle, and away from the words.
const HORIZON = 668;
const MOON = {x: 1386, y: 330, r: 246};
/** The old dark seas on the moon: x, y and size, in radii. */
const SEAS = [[-0.3, -0.42, 0.42], [-0.62, -0.06, 0.4], [-0.36, 0.22, 0.34], [0.18, -0.36, 0.3], [0.4, -0.08, 0.36], [0.56, 0.2, 0.2], [0.72, -0.34, 0.15]];
const lit = (x: number, y: number) => {
  const [dx, dy] = [(x - MOON.x) / MOON.r, (y - MOON.y) / MOON.r];
  const inside = soft((1 - Math.hypot(dx, dy)) * 26);
  const shore = 0.05 * Math.sin(dx * 17 + dy * 9) + 0.04 * Math.sin(dy * 23 - dx * 11);
  const shade = SEAS.reduce((a, [sx, sy, r]) => Math.max(a, soft((r + shore - Math.hypot(dx - sx, dy - sy)) / (r * 0.75))), 0);
  return inside * (1 - 0.5 * shade - 0.22 * soft((Math.hypot(dx + 0.3, dy + 0.3) - 0.75) / 0.6));
};
const night = (t: number): Lay => (i, u): At => {
  const x = lerp(-140, W + 160, u);
  if (i === ONE) return [x, HORIZON, 5];
  if (i < ONE) {
    const y = lerp(MOON.y - MOON.r, MOON.y + MOON.r, (i + 0.5) / ONE);
    return [x, y, 9 * lit(x, y)]; // where there is no light there is no thread, so the words have a clean sky
  }
  // the sea: closer together the further off it is, and bright in short pieces under the moon
  const k = (i - ONE) / (N - 1 - ONE);
  const y = HORIZON + 8 + (H - HORIZON + 10) * k ** 1.45;
  const swell = Math.sin(x / lerp(90, 330, k) + i * 2.4 + t * 0.045) + 0.5 * Math.sin(x / lerp(47, 140, k) - i * 1.3 - t * 0.06);
  const path = Math.exp(-(((x - MOON.x) / lerp(120, 330, k)) ** 2));
  const glint = path * soft(0.62 + 0.75 * Math.sin(x / lerp(24, 74, k) + i * 4.1 + t * 0.07) - 0.5 * k);
  return [x, y + lerp(1, 13, k) * swell, lerp(0.9, 2.1, k) + lerp(5, 17, k) * glint];
};

/** The table lets go, the thread that was filled first and the others after it, outwards. */
const layAt = (f: number): Lay => {
  if (f <= E.loose) return table(f);
  if (f >= E.sea) return night(f);
  return between(table(f), night(f), (i) => {
    const late = (14 * Math.abs(i - ONE)) / ONE;
    return ramp(f, E.loose + late, E.sea - 14 + late, ease.inOut);
  });
};

const Drawn: React.FC<{f: number; ink: readonly string[]}> = ({f, ink}) => {
  const fast = f > E.loose && f < E.sea;
  return <Threads n={N} lay={fast ? shutter(f, (t) => ({lay: layAt(t)}), 10) : layAt(f)} ink={ink} own={{[ONE]: LOOK.accent}} points={600} />;
};

/** What the screen says. It is written twice, once on each ground, so a word that crosses the edge of the night changes its ink there. */
const Written: React.FC<{f: number; ink: string}> = ({f, ink}) => {
  if (f > E.open + 14) return null;
  const out = {at: E.open - 2, how: 'mask' as const, frames: 9};
  const put = (text: string, x: number, y: number, color = ink, align: 'left' | 'right' = 'left', more = {}) => <Line key={text + x} words={text.split(' ')} at={-30} stagger={0} style={say(color)} x={x} y={y} align={align} enter={{how: 'mask'}} leave={out} {...more} />;
  const reach = filled(f);
  return (
    <>
      {put(SAY.count[0], LEFT + 27, 132, ink, 'right', {leave: {at: E.full - 6, how: 'mask', frames: 7}})}
      {put(SAY.count[1], LEFT + 27, 132, ink, 'right', {at: E.full - 3})}
      {put(SAY.count[2], LEFT + 40, 132)}
      {SAY.days.map((d, i) => put(d, day(i) + 24, 132))}
      {CASE.map((c, r) => (
        <React.Fragment key={c.row}>
          {put(c.row, LEFT, rowY(r) - 15)}
          {c.stays.map((s) => put(s.who, day(s.from) + 24, rowY(r) - 15, r === ROW ? LOOK.soft : ink))}
        </React.Fragment>
      ))}
      {/* pencilled in until the bar under it is there: the ink comes with the bar, from the finger outwards */}
      {reach > 0 && <AbsoluteFill style={{clipPath: `inset(0 ${W - TIP.x - reach}px 0 ${TIP.x - reach}px)`}}>{put(CASE[ROW].stays[0].who, day(0) + 24, rowY(ROW) - 15)}</AbsoluteFill>}
    </>
  );
};

const Hand: React.FC<{f: number}> = ({f}) => {
  const come = ramp(f, -6, E.down - 2, ease.travel);
  const go = ramp(f, E.full - 4, E.open + 10, ease.leave);
  const [x, y] = [TIP.x + 210 * (1 - come) + 330 * go, TIP.y + 240 * (1 - come) + 760 * go];
  return y > H ? null : (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <path transform={`translate(${x} ${y}) scale(${1.9 * (1 - 0.1 * press(f, E.down))})`} d="M0 0 L0 25.5 L6.2 19.8 L10.4 29.6 L14.6 27.8 L10.5 18.2 L18.6 17.6 Z" fill={PALE} stroke={LOOK.grounds[0]} strokeWidth={1.7} strokeLinejoin="round" />
    </svg>
  );
};

/** The whole scene at frame `f`: the table, the press, the night. */
const Scene: React.FC<{name?: boolean}> = ({name}) => {
  const f = useCurrentFrame();
  // the last room is taken, so tonight is all there is: its column opens to both edges of the frame
  const p = ramp(f, E.open, E.night, ease.sway);
  const [from, to] = [COLUMN.x * (1 - p), lerp(COLUMN.x + COLUMN.w, W, p)];
  return (
    <AbsoluteFill style={{background: p < 1 ? LOOK.surface : LOOK.grounds[0]}}>
      {p < 1 && <><Drawn f={f} ink={INK.onPage} /><Written f={f} ink={LOOK.ink} /></>}
      <AbsoluteFill style={{background: LOOK.grounds[0], clipPath: p < 1 ? `inset(0 ${W - to}px 0 ${from}px)` : undefined}}>
        <Drawn f={f} ink={INK.onNight} />
        <Written f={f} ink={PALE} />
        {/* The words stand on the one thread, at the left, and the light is at the right. Turn both round or neither. */}
        <Line words={SAY.key.split(' ')} at={E.said} stagger={4} style={say(PALE, 112, {weight: 400, tracking: -0.025})} x={LEFT - 5} y={HORIZON - 34} align="left" enter={{how: 'mask', frames: 12}} />
        {name && <Line words={[SAY.name]} at={-30} style={say(PALE)} x={LEFT} y={132} align="left" />}
      </AbsoluteFill>
      <Hand f={f} />
    </AbsoluteFill>
  );
};

/** The picture to send to a friend: the night everybody has a bed. Only the water moves. */
export const Key: React.FC = () => <Sequence from={-frames}><Scene name /></Sequence>;
/** The product at work: the last free room has just been given away. */
export const Use: React.FC = () => <Freeze frame={E.full + 3}><Scene /></Freeze>;
/** One press fills the last row, that fills the night, and the night takes the frame. */
export const Move: React.FC = () => <Scene />;
