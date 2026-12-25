import React from 'react';
import {AbsoluteFill} from 'remotion';
import {filmFonts} from '../../../../src/engine/fonts';
import {heightsAlong, hill, type Land, lowWay, rgb, rough, shelf, walk} from '../../../../src/engine/land';
import type {Look} from '../../../../src/engine/look';
import {clamp01, ease, lerp, rand, ramp} from '../../../../src/engine/motion';
import {type Pen, Relief, type Scene} from '../../../../src/engine/Relief';
import type {Point} from '../../../../src/engine/stretch';
import fonts from '../../fonts.json';

// The taste is Relief (docs/tastes/relief.md): the ground is the product's own number. Here it is a week at a clinic. Every small sheet is a booking,
// and it weighs on the land: where many want the same hour there is a hill, and the hill is the wait. One booking is pulled down into an empty hour.
// The others follow it, the hill has nothing left to stand on, and what it covered can be read.

const F = filmFonts('__ID__', fonts);

const SAY = {
  key: ['Come on Thursday.', 'Nobody does.'], // PLACEHOLDER: what your product knows and nobody else says. Two short lines, true of the picture
  end: 'Nobody waits.', // PLACEHOLDER: what is true when it has worked. It lies under the hill from the first frame
  name: 'Ebbside', // PLACEHOLDER: your name
};
const CASE = {
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], // PLACEHOLDER: the rows of your ground: days, rooms, lines, shops
  who: 'Dr Ines Okafor', // PLACEHOLDER: whose hour it is, or which thing. A name, never "Provider 1"
  what: 'Skin check, 20 min', // PLACEHOLDER: the small fact beside it in your real screen
  free: {day: 3, hour: 13}, // PLACEHOLDER: the answer. The best place on your ground, and it is really empty
  asked: [{day: 1, hour: 9.67}, {day: 0, hour: 17.67}], // PLACEHOLDER: what people take when nobody tells them. Two are enough
  does: 'Move me there', // PLACEHOLDER: the one control, in your product's own words
  wait: (h: number) => Math.max(0, Math.round(66 * h - 17)), // PLACEHOLDER: what a height is worth. Here minutes
};
const INK = {
  steps: ['#0F1A45', '#182B6B', '#25479A', '#4A77C2', '#93B4DC', '#F0E9D4', '#F8D88A', '#F4B23A', '#E87F27', '#C04A1E', '#74271C', '#FCF6E7'], // PLACEHOLDER: twelve flat inks from little to much. Your own hue at the low end
  soft: '#5F6785', // PLACEHOLDER: what is read second on the sheet: the lowest ink, greyed
  mine: '#F0372B', // PLACEHOLDER: the one booking this film is about, and the control that moves it. Nothing else has this colour
};
const TOP = INK.steps.length - 1;
/** The film's look. The sheet is the top step of the land and is written in its lowest: that is why the product's screen belongs to the hills. */
export const LOOK: Look = {grounds: [INK.steps[1], INK.steps[TOP]], surface: INK.steps[TOP], ink: INK.steps[0], soft: INK.soft, accent: INK.mine, line: INK.steps[0], rule: 3, corner: 8, voice: F.voice, weight: 460, size: 48};

// The ground is a real calendar: hours from left to right, five days down, four rooms in each. Take the axes your product has.
const hourAt = (h: number) => 236 + (h - 8) * 144;
const [PITCH, ROOM] = [48, 45];
const dayAt = (d: number) => 132 + d * 204;
const CELLS: Point[] = CASE.days.flatMap((_, d) => [0, 1, 2, 3].flatMap((r) => Array.from({length: 34}, (_, i): Point => [hourAt(8) + i * PITCH, dayAt(d) + (r - 1.5) * ROOM])));
const nearest = ([x, y]: Point, cells: readonly Point[]) => cells.reduce((a, b) => (Math.hypot(b[0] - x, b[1] - y) < Math.hypot(a[0] - x, a[1] - y) ? b : a));

/** Where everybody wants to be: the middle, how wide and high, how many. The first is the hill the film is about. Keep it off the middle, and let
 * something small answer it from the other side. */
const CROWDS = [[540, 318, 2.1, 1, 48], [1690, 190, 1, 1.1, 12], [640, 985, 1.7, 0.7, 6]] as const;
const FREE = nearest([hourAt(CASE.free.hour), dayAt(CASE.free.day)], CELLS);
/** What has to stay clear: the summit, where the number stands, and the ground the last words lie on. */
const SUMMIT: Point = [CROWDS[0][0], CROWDS[0][1]];
const onNumber = ([x, y]: Point) => Math.abs(x - SUMMIT[0]) < 96 && Math.abs(y - SUMMIT[1]) < 36;
const onWords = ([x, y]: Point) => x < 1010 && y > 160 && y < 500;

const mine = (all: readonly Point[]) => nearest([SUMMIT[0] + 150, SUMMIT[1] + 40], all);

const [FROM, TO] = (() => {
  const taken = new Set<Point>();
  const from = CROWDS.flatMap(([x, y, w, h, n], c) => {
    const far = (p: Point) => Math.hypot((p[0] - x) / w, (p[1] - y) / h) + 46 * rand(p[0] * 7 + p[1] * 3 + c);
    const own = CELLS.filter((p) => !taken.has(p) && !onNumber(p)).sort((a, b) => far(a) - far(b)).slice(0, n);
    own.forEach((p) => taken.add(p));
    // ours stands on the side the answer is on, so that its way down is short
    const ours = mine(own);
    return c ? own : [ours, ...own.filter((p) => p !== ours)];
  });
  // the empty hours: always the one that is furthest from all that are taken, so that the week comes out even
  const seats: Point[] = [FREE];
  while (seats.length < from.length) {
    const room = (p: Point) => Math.min(...seats.map((s) => Math.hypot(s[0] - p[0], s[1] - p[1]))) * (0.72 + 0.28 * rand(p[0] + p[1] * 5));
    seats.push(CELLS.filter((p) => !onWords(p)).reduce((a, b) => (room(b) > room(a) ? b : a)));
  }
  // the first one is ours. Each of the others takes the free hour nearest to it
  const left = seats.slice(1);
  return [from, from.map((p, i) => (i ? left.splice(left.indexOf(nearest(p, left)), 1)[0] : FREE))];
})();

/** The land: what the bookings weigh, on a floor that is never quite level. The picture, the numbers and the sheet all read this one function. */
const landOf = (at: readonly Point[]): Land => (x, y) => {
  let weight = 0;
  for (const [cx, cy] of at) weight += hill(x, y, cx, cy, 128);
  // a few bookings weigh next to nothing and a crowd weighs a lot, as it does in a waiting room
  const full = weight ** 2 / (weight ** 2 + 30);
  return Math.min(0.985, 1.04 * full + 0.03 + 0.12 * (1 - 0.75 * full) * (rough(x / 150 + 0.4 * rough(x / 90, y / 90, 2), y / 140 + x / 900, 12) - 0.38));
};
const WEEK = landOf(FROM);
const [WIDE, EAST] = [{x: hourAt(8), y: 40, w: 1600, h: 1000}, hourAt(19)];
/** The way down for the one that is moved: round the slopes, never over them. */
const WAY = walk(lowWay(WEEK, FROM[0], FREE, WIDE, {mind: 4, soften: 60}));

/** Every frame number of the move. Each thing starts because of the one before, and from `rest` on nothing moves. */
const E = {come: 0, hold: 9, land: 36, follow: 31, each: 0.62, takes: 30, rest: 104};
export const frames = 120;
/** Where booking `i` is. Ours is pulled by a hand, and those nearest the summit are the first to follow it. */
const seatAt = (i: number, f: number): Point => {
  if (i === 0) {
    const {x, y} = WAY.at(WAY.length * ramp(f, E.hold, E.land, ease.inOut));
    return [x, y];
  }
  const t = ramp(f, E.follow + i * E.each, E.follow + i * E.each + E.takes, ease.inOut);
  const [[ax, ay], [bx, by]] = [FROM[i], TO[i]];
  const bow = 0.32 * (rand(i + 60) - 0.5) * Math.sin(Math.PI * t); // nobody walks in a straight line
  return [lerp(ax, bx, t) - (by - ay) * bow, lerp(ay, by, t) + (bx - ax) * bow];
};

const say = (g: Pen, text: string, x: number, y: number, size: number, ink: string = LOOK.surface, weight = LOOK.weight, mid = false) => {
  g.font = `${weight} ${size}px ${LOOK.voice}`;
  g.fillStyle = ink;
  g.textAlign = mid ? 'center' : 'left';
  g.fillText(text, x, y);
};
const sheet = (g: Pen, [x, y]: Point, w: number, h: number, ink: string) => {
  for (const [off, colour] of [[4, 'rgba(8,12,38,.42)'], [0, ink]] as const) {
    g.fillStyle = colour;
    g.beginPath();
    g.roundRect(x - w / 2 + off, y - h / 2 + off, w, h, 5);
    g.fill();
  }
};
const hand = (g: Pen, [x, y]: Point, down: number) => {
  g.translate(x, y);
  g.scale(2 - 0.18 * down, 2 - 0.18 * down);
  g.beginPath();
  [[0, 0], [0, 23], [5.4, 18.2], [9.2, 27], [13.2, 25.3], [9.5, 16.8], [16.8, 16.4]].forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
  g.closePath();
  g.lineJoin = 'round';
  g.lineWidth = 3.4;
  g.strokeStyle = LOOK.surface;
  g.stroke();
  g.fillStyle = LOOK.ink;
  g.fill();
};

/** Where the product stands. The land levels itself there, so choose ground that says little: never over the hill, never over the answer. */
const SHELF = {x: 1118, y: 84, w: 706, h: 912};
type Moment = 'key' | 'use' | 'move';
const sceneAt = (moment: Moment, f: number): Scene => {
  const at = moment === 'move' ? FROM.map((_, i) => seatAt(i, f)) : FROM;
  const land = moment === 'move' ? landOf(at) : WEEK;
  const down = moment === 'move' ? ramp(f, E.hold - 3, E.hold) - ramp(f, E.land, E.land + 5) : 0;
  return {
    land: moment === 'use' ? (x, y, sx, sy) => lerp(lerp(land(x, y, sx, sy), 0.2, shelf(sx, sy, SHELF, 50, 190)), 0.999, shelf(sx, sy, SHELF, 40, 86)) : land,
    look: {inks: INK.steps.map(rgb), light: [-0.75, -0.66], lift: 7, rule: 0.1},
    prints: [
      {
        // printed on the low ground. A hill that grows over it covers it, and gives it back when it goes
        to: 4,
        draw: (g) => {
          g.fillStyle = 'rgba(6,10,34,.2)';
          for (const [x, y] of CELLS) g.fillRect(x - 19, y - 12, 38, 24); // the hours, quietly. Without them the hills are a lava lamp
          CASE.days.forEach((d, i) => say(g, d, 112, dayAt(i) + 16, LOOK.size, INK.steps[4]));
          if (moment === 'move') {
            // under the hill from the start: nothing fades in, it is uncovered. Keep the lines shorter than the hill is wide
            say(g, SAY.end, 250, 340, 94, LOOK.surface, 440);
            say(g, SAY.name, 254, 408, 46);
          }
        },
      },
      {
        // the number is as true as the ground it stands on: it is the height there, and it goes when the summit goes
        from: TOP,
        draw: (g) => moment !== 'use' && say(g, `${CASE.wait(land(...SUMMIT, 0, 0))} min`, SUMMIT[0], SUMMIT[1] + 16, LOOK.size, LOOK.ink, 520, true),
      },
      {
        draw: (g) => {
          if (moment === 'use') {
            // the way the sheet speaks of
            for (const [w, ink] of [[9, LOOK.ink], [4, LOOK.surface]] as const) {
              g.lineWidth = w;
              g.strokeStyle = ink;
              g.lineCap = 'round';
              g.beginPath();
              for (let s = 0; s <= WAY.length; s += 6) g.lineTo(WAY.at(s).x, WAY.at(s).y);
              g.stroke();
            }
            sheet(g, FREE, 46, 30, INK.mine);
          }
          at.forEach((p, i) => i && (moment !== 'use' || p[0] < SHELF.x - 90) && sheet(g, p, 38, 24, LOOK.surface));
          sheet(g, moment === 'key' ? FREE : at[0], 46 + 5 * down, 30 + 3 * down, INK.mine);
          // beside the one that is alone, on its line, in ground that is empty
          if (moment === 'key') SAY.key.forEach((l, i) => say(g, l, FREE[0] + 62, FREE[1] + 29 + i * 94, 84, LOOK.surface, 440));
          if (moment === 'move') {
            const [come, go] = [ramp(f, E.come, E.hold - 2, ease.travel), ramp(f, E.land + 5, E.land + 30, ease.leave)];
            hand(g, [at[0][0] + 5 + 420 * (1 - come) + 330 * go, at[0][1] + 4 + 760 * (1 - come) + 420 * go], down);
          }
        },
      },
    ],
  };
};

const Words: React.FC<{x: number; y: number; size?: number; weight?: number; ink?: string; end?: boolean; mid?: boolean; children: React.ReactNode}> = ({x, y, size = LOOK.size, weight = LOOK.weight, ink = LOOK.ink, end, mid, children}) => (
  <text x={x} y={y} textAnchor={mid ? 'middle' : end ? 'end' : 'start'} style={{fontFamily: LOOK.voice, fontWeight: weight, fontSize: size, letterSpacing: size > 80 ? '-0.03em' : undefined, fill: ink}}>{children}</text>
);
/** One day, cut open: the section through the land along that row, in the land's own steps. It is a chart nobody had to design. */
const Day: React.FC<{day: number; hour: number; x: number; y: number; w: number; h: number}> = ({day, hour, x, y, w, h}) => {
  const heights = heightsAlong(WEEK, [[WIDE.x, dayAt(day)], [EAST, dayAt(day)]], 110);
  const line = heights.map((v, i) => `${x + (i / 109) * w} ${y - h * clamp01(v)}`).join('L');
  const at = x + ((hour - 8) / 11) * w;
  return (
    <g>
      <clipPath id={`day${day}`}><path d={`M${x} ${y}L${line}L${x + w} ${y}Z`} /></clipPath>
      <g clipPath={`url(#day${day})`}>{INK.steps.slice(0, TOP).map((ink, i) => <rect key={ink} x={x} y={y - ((i + 1) * h) / TOP} width={w} height={h / TOP + 1} fill={ink} />)}</g>
      <path d={`M${x} ${y}H${x + w}`} stroke={LOOK.line} strokeWidth={LOOK.rule} />
      <path d={`M${at} ${y + 9}V${y - h - 8}`} stroke={LOOK.accent} strokeWidth={LOOK.rule + 1} />
    </g>
  );
};
const clock = (h: number) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
const waitAt = ({day, hour}: {day: number; hour: number}) => CASE.wait(WEEK(hourAt(hour), dayAt(day), 0, 0));

/** The product's own screen, laid out again on the shelf: the answer large, the day it lies in, and the hours it was chosen over. Draw yours here:
 * one drawing, three sizes of letters, one control. What it says stays as true as in the product. */
const Sheet: React.FC = () => {
  const [l, r] = [SHELF.x + 56, SHELF.x + SHELF.w - 56];
  const {day, hour} = CASE.free;
  const wait = waitAt(CASE.free);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <Words x={l} y={166} weight={600}>{CASE.who}</Words>
      <Words x={l} y={222} ink={LOOK.soft}>{CASE.what}</Words>
      <Words x={l - 5} y={362} size={124} weight={420}>{`${CASE.days[day]} ${clock(hour)}`}</Words>
      <Words x={l} y={430}>{wait ? `${wait} min wait` : 'No wait'}</Words>
      <Day day={day} hour={hour} x={l} y={576} w={r - l} h={104} />
      {CASE.asked.map((a, i) => (
        <g key={a.day}>
          <Words x={l} y={686 + i * 84} ink={LOOK.soft}>{`${CASE.days[a.day]} ${clock(a.hour)}`}</Words>
          <Day {...a} x={l + 254} y={690 + i * 84} w={160} h={54} />
          <Words x={r} y={686 + i * 84} end ink={LOOK.soft}>{`${waitAt(a)} min`}</Words>
        </g>
      ))}
      <rect x={l} y={846} width={r - l} height={94} rx={LOOK.corner} fill={LOOK.accent} />
      <Words x={(l + r) / 2} y={909} mid weight={560} ink={LOOK.surface}>{CASE.does}</Words>
    </svg>
  );
};

const World: React.FC<{moment: Moment}> = ({moment}) => <Relief cast={() => null} at={(_, f) => sceneAt(moment, f)} />;

/** The picture to send to a friend: everybody on one hill, and one booking alone in the valley with the words beside it. */
export const Key: React.FC = () => <World moment="key" />;
/** The product at work: the shelf the land has made for it, and on it the hour, the day cut open and the two it was better than. */
export const Use: React.FC = () => (
  <AbsoluteFill>
    <World moment="use" />
    <Sheet />
  </AbsoluteFill>
);
/** One is pulled down, the rest follow, and the hill goes down through every step until what lay under it can be read. */
export const Move: React.FC = () => <World moment="move" />;
