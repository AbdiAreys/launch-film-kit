import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {filmFonts} from '../../../../src/engine/fonts';
import type {Look} from '../../../../src/engine/look';
import {ease, lerp, ramp} from '../../../../src/engine/motion';
import {Ribbon, Seen} from '../../../../src/engine/Ribbon';
import {Shutter} from '../../../../src/engine/Shutter';
import type {Point} from '../../../../src/engine/stretch';
import {bend, bendable, type Eye, eyeBetween, lengthAtX, longOf, rounded} from '../../../../src/engine/stroke';
import fonts from '../../fonts.json';

// One line (docs/tastes/one-line.md): a thick line that is the product's own, carries the words, and is the control as well.
// First finish this sentence, or take another taste: "in this product the line is ___". Here: the money you have, day by day.

const F = filmFonts('__ID__', fonts);

// ---- the product. All of this is somebody else's

const SAY = {
  before: 'Rent day.', // PLACEHOLDER: what stands on the line before the trouble, two or three words
  trouble: 'Three days of toast.', // PLACEHOLDER: the trouble, as somebody would say it to a friend. It stands where the line shows it
  after: 'Pay day.', // PLACEHOLDER: what stands after it
  problem: '£340 short', // PLACEHOLDER: the same trouble, as the product says it
  answer: 'Rent can wait.', // PLACEHOLDER: what the product did about it, in the words of the first sentence
  figure: 'Lowest in September', // PLACEHOLDER: the one figure people look at, and what it is
};
const money = (v: number) => `${v < 0 ? '−' : ''}£${Math.abs(Math.round(v)).toLocaleString('en-GB')}`; // PLACEHOLDER: how this product writes its figure
const START = 1020; // PLACEHOLDER: where the line starts, in the product's own unit
/** One real case that adds up: everything on screen is worked out from it. `on` is the day. */
const CASE = [
  {what: 'Tyres', on: 21, by: -380}, // PLACEHOLDER: what moves the line. Two or three are enough, and a step smaller than the line is thick is only a lump in it
  {what: 'Pay', on: 27, by: 1100}, // PLACEHOLDER
];
const HELD = {what: 'Rent', on: 24, to: 30, by: -980}; // PLACEHOLDER: the one thing somebody can take hold of, where it is and where it goes
const DAYS = [19, 31]; // PLACEHOLDER: the first and the last place across the screen

// Three flat colours that are far apart, and a pale one to read on the dark. Take them from this product: its paper, its box, its shop front.
export const LOOK: Look = {
  grounds: ['#A9C8F6', '#1C2768'], // PLACEHOLDER: above the edge and below it. The edge means something: here it is zero
  surface: '#2B3880', // PLACEHOLDER: the second tone of the dark ground, the only furniture there is
  ink: '#1C2768', // PLACEHOLDER: words on the light ground and in the line. The same as the dark ground, so that nothing is a fifth colour
  soft: '#FFF2DC', // PLACEHOLDER: words on the dark ground
  accent: '#FFF2DC', // PLACEHOLDER: what a control turns to while it is held
  line: '#FF7A1F', // PLACEHOLDER: the line, and everything in the product that can be moved. Nothing else has this colour
  rule: 64,
  corner: 0,
  voice: F.voice,
  weight: 500,
  size: 48,
};

/** What is read on the page has capitals of 32 px or more: 46 in this letter. What is only there is pale. */
const READ = 46;
const PALE = 0.5;
/** The first words, seen from near: 2.15 times as large on screen. They end before the line bends, or their letters turn over. */
const CLOSE = 38;

// ---- the place. The product's page is the whole frame: no window, no phone, no card. The first picture is the same page from nearer

const [LIGHT, DARK] = LOOK.grounds;
const LINE = LOOK.rule; // everything that is a line or can be moved is this thick, and has flat ends
const ZERO = 740;
const xOf = (day: number) => 60 + (day - DAYS[0]) * 146;
const yOf = (value: number) => ZERO - value * 0.28; // choose the scale so that the trouble is deeper than the line is thick, or nobody sees it

/** The balance, as straight runs with round corners. The rent can stand on any day. */
const balance = (rentOn: number) => {
  let now = START;
  const pts: Point[] = [[-600, yOf(now)]];
  for (const {on, by} of [...CASE, {...HELD, on: rentOn}].sort((a, b) => a.on - b.on)) {
    pts.push([xOf(on), yOf(now)], [xOf(on), yOf((now += by))]);
  }
  return rounded([...pts, [2700, yOf(now)]], 46);
};
const lowest = (rentOn: number) => {
  let now = START;
  return Math.min(...[...CASE, {...HELD, on: rentOn}].sort((a, b) => a.on - b.on).map(({by}) => (now += by)));
};
const DIP = bendable(balance(HELD.on), 700);
const CLEAR = bendable(balance(HELD.to), 700);
const LONG = longOf(DIP.pts);
/** the part of the line that stays where it is: everything before the thing that is moved */
const STILL = lengthAtX(DIP.pts, xOf(HELD.on) - 60) / LONG;
const mid = (line: Point[], a: number, b: number) => (lengthAtX(line, xOf(a) + 60) + lengthAtX(line, xOf(b) - 60)) / 2;

// Where the camera stands. Near: the bend is the picture, and the words are large. Far: the page as it is in the product.
const NEAR: Eye = {x: xOf(25.5), y: 705, zoom: 2.15};
const PAGE: Eye = {x: 960, y: 540, zoom: 1};
const LAST: Eye = {x: 1352, y: 490, zoom: 1.6};

// ---- what happens, in frames. Each thing is caused by the one before: the camera shows the page, a hand takes the rent, the rent pulls the line
// straight, the line comes out of the dark and up, and brings the answer with it. Then it rests.

const E = {back: [8, 34], page: 22, hold: [44, 49], pull: [50, 76], near: [70, 98]} as const;
export const frames = 120;
const AWAY = 2300; // how far the first words ride: past the edge, or one of them is left standing and blinks out
const USE = 42; // the page at rest

const HANDLE = 262; // PLACEHOLDER: as wide as its words need
const Page: React.FC<{f: number; id: string}> = ({f, id}) => {
  const came = (i: number) => ramp(f, E.page + 2 * i, E.page + 14 + 2 * i);
  const pull = ramp(f, E.pull[0], E.pull[1], ease.inOut);
  const held = ramp(f, E.hold[0], E.hold[1], ease.inOut);
  const type = (size: number): React.CSSProperties => ({fontFamily: LOOK.voice, fontSize: size, fontWeight: LOOK.weight, letterSpacing: size > 60 ? '-0.04em' : '-0.015em', fontVariantNumeric: size > 60 ? 'tabular-nums' : undefined});
  const isRead = (day: number) => CASE.some(({on}) => on === day) || day === (pull < 0.5 ? HELD.on : HELD.to);
  const at = lerp(xOf(HELD.on), xOf(HELD.to), pull) - LINE / 2;
  return (
    <>
      {/* the figure stands on the empty side, away from where the hand is */}
      <g transform={`translate(0 ${lerp(-300, 0, came(0))})`}>
        <text x={116} y={128} fill={LOOK.ink} style={type(READ)}>{SAY.figure}</text>
        <text x={108} y={254} fill={LOOK.ink} style={type(136)}>{money(lerp(lowest(HELD.on), lowest(HELD.to), pull))}</text>
      </g>
      {/* the days stand on the edge, and only the ones where something happens are read */}
      {Array.from({length: DAYS[1] - DAYS[0]}, (_, i) => (
        <text key={i} x={xOf(DAYS[0] + i + 0.5)} y={ZERO - 16 + 60 * (1 - came(0))} textAnchor="middle" fill={LOOK.ink} opacity={isRead(DAYS[0] + i) ? 1 : PALE} clipPath={`url(#${id}above)`} style={type(READ)}>{DAYS[0] + i}</text>
      ))}
      <clipPath id={`${id}above`}><rect x={-200} y={0} width={2400} height={ZERO} /></clipPath>
      {CASE.map(({what, on, by}, i) => (
        <g key={what} transform={`translate(${xOf(on) - LINE / 2} ${lerp(260, 0, came(i))})`} fill={LOOK.soft}>
          <text y={926} style={type(READ)}>{`${what} ${money(Math.abs(by))}`}</text>
        </g>
      ))}
      {/* the control has the thickness, the ends and the colour of the line, because it is a piece of it */}
      <g transform={`translate(0 ${lerp(260, 0, came(1))})`}>
        <rect x={-200} y={964} width={2400} height={LINE} fill={LOOK.surface} />
        <rect x={at} y={964} width={HANDLE} height={LINE} fill={LOOK.line} />
        <rect x={at} y={964 + LINE * (1 - held)} width={HANDLE} height={LINE * held} fill={LOOK.accent} />
        <text x={at + 20} y={964 + LINE / 2 + READ * 0.35} fill={LOOK.ink} style={type(READ)}>{`${HELD.what} ${money(Math.abs(HELD.by))}`}</text>
      </g>
    </>
  );
};

const Scene: React.FC<{f: number}> = ({f}) => {
  const id = React.useId().replace(/\W/g, ''); // an open shutter draws this many times in one frame
  const eye = f < E.near[0] ? eyeBetween(NEAR, PAGE, ramp(f, E.back[0], E.back[1], ease.inOut)) : eyeBetween(PAGE, LAST, ramp(f, E.near[0], E.near[1], ease.inOut));
  // The end of the line that is pulled goes first. `bend` keeps its length, so it is drawn tight on the way, as a rope is.
  const pts = bend(DIP, CLEAR, (u) => ramp(f, E.pull[0] + 8 * (1 - u), E.pull[1] - 8 + 8 * (1 - u), ease.inOut), STILL);
  // Words are passengers: they never fade, they ride on, and what comes after them rides in.
  const [low, high] = [mid(DIP.pts, 24, 27), mid(CLEAR.pts, 27, 30)];
  const on = AWAY * ramp(f, E.back[0] + 4, E.back[1] + 2, ease.inOut);
  const next = 1700 * ramp(f, E.pull[0] + 2, E.pull[1] + 6, ease.inOut);
  const word = (text: string, d: number, size = READ) => ({text, at: d, size, ink: LOOK.ink, font: LOOK.voice, weight: LOOK.weight, tracking: -0.015});
  return (
    <AbsoluteFill style={{background: LIGHT}}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <Seen eye={eye}>
          <rect x={-2000} y={ZERO} width={6000} height={2000} fill={DARK} />
          {f >= E.page && <Page f={f} id={id} />}
          <Ribbon
            pts={pts}
            weight={LINE}
            ink={LOOK.line}
            riders={[
              ...(f < E.back[1] + 2 ? [word(SAY.before, lengthAtX(DIP.pts, 662) + on, CLOSE), word(SAY.trouble, low + on, CLOSE), word(SAY.after, lengthAtX(DIP.pts, 1362) + on, CLOSE)] : []),
              ...(f > E.back[0] + 4 ? [word(SAY.problem, low - AWAY + on + next)] : []),
              ...(f > E.pull[0] ? [word(SAY.answer, high - 1700 + next, LOOK.size)] : []),
            ]}
          />
        </Seen>
      </svg>
    </AbsoluteFill>
  );
};

/** The picture somebody would send to a friend: the trouble is where the line goes under, and the words stand in it. */
export const Key: React.FC = () => <Scene f={0} />;
/** The product at work: the same line, on its own page, with one true case. */
export const Use: React.FC = () => <Scene f={USE} />;
const Moving: React.FC = () => <Scene f={useCurrentFrame()} />;
export const Move: React.FC = () => (
  <Shutter when={[[E.back[0], E.back[1] + 2], [E.pull[0], E.near[1]]]}>
    <Moving />
  </Shutter>
);
