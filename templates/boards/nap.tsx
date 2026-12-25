import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {filmFonts} from '../../../../src/engine/fonts';
import {blade, clothOf, type Look as View, lookTo, nest, onCloth, onFrame, outside, ring, slab, type Turn, wake} from '../../../../src/engine/lean';
import type {Look} from '../../../../src/engine/look';
import {ease, lerp, ramp} from '../../../../src/engine/motion';
import {type Brushed, Nap, useBrushed} from '../../../../src/engine/Nap';
import {morph, outline} from '../../../../src/engine/shapes';
import type {Point} from '../../../../src/engine/stretch';
import type {TypeStyle} from '../../../../src/engine/type';
import fonts from '../../fonts.json';

// The taste is Nap (docs/tastes/nap.md): the ground is every single thing the product has done today, one mark each. Nearly all of them lie one way.
// One stands up. It is opened, put right with one press, falls, and the ring it makes writes the new number into the cloth.

const F = filmFonts('__ID__', fonts);

/** One mark is one real thing: columns x rows is a number the film says out loud, so choose them for that. Under 45,000 the words fall apart. */
const CLOTH = clothOf(400, 180, 1920, 1080); // PLACEHOLDER: 72,000 parcels. How many rows, orders, bookings, calls of yours?
const count = (n: number) => n.toLocaleString('en-US');
const SAY = {
  before: [`${count(CLOTH.n - 1)} home.`, 'One is not.'], // PLACEHOLDER: what is done, and the one that is not
  after: [`${count(CLOTH.n)} home.`, 'Cartage'], // PLACEHOLDER: the same line when it is true for all, and your name
};
const CASE = {
  who: 'Ines Marlow', // PLACEHOLDER: whose it is. A name, never "Customer 1"
  what: '9 Tanner Row', // PLACEHOLDER: which one it is, the way your product writes it
  when: 'Van 3, 18:04', // PLACEHOLDER: the small fact from the corner of your real screen
  stops: ['1', '3', '5', '7', '9', '11', '13'], // PLACEHOLDER: the steps it goes through. Here the doors of a street
  missed: 4, // PLACEHOLDER: which of them went wrong, counted from 0
  wrong: 'The van went past.', // PLACEHOLDER: the reason, in the words of the person who will read it
  right: 'At the door by 18:31.', // PLACEHOLDER: what is true after the press
  does: 'Turn it round', // PLACEHOLDER: the control people know from your product, with its own words
};
const INK = {
  under: '#23060E', // PLACEHOLDER: what is between the marks. Your own hue, nearly black, never grey
  dark: '#4B0F1D', // PLACEHOLDER: a mark that lies along the light
  cloth: '#8A2233', // PLACEHOLDER: the cloth as we remember it
  bright: '#FFC9B4', // PLACEHOLDER: a mark that lies across the light. The words are made of it
  out: '#B8F0DA', // PLACEHOLDER: the opposite hue. Only ever the one thing that is not right, and its sheet
};

/** How many times nearer the camera is when the sheet is read. */
const NEAR = 6;
/** The film's look: the cloth, the sheet and every line and letter below take their values from here. `rule` is the thickness of one mark seen from
 * `NEAR`, and that is why the product's screen belongs to the cloth. */
export const LOOK: Look = {grounds: [INK.cloth, INK.under], surface: INK.out, ink: INK.under, soft: INK.cloth, accent: INK.out, line: INK.under, rule: 12, corner: 18, voice: F.voice, weight: 500, size: 50};
const [CLOTHED, UNDER] = LOOK.grounds;
const say = (size: number, tracking = -0.03): TypeStyle => ({family: LOOK.voice, size, weight: LOOK.weight, tracking});

// The words stand low and left, the one that is out high and right, and its shadow points from one to the other. Move them together or not at
// all: 250 px is the least a letter needs on this cloth, and a line may not run under the mark.
const lines = ([a, b]: string[]): Brushed[] => [{text: a, style: say(250), x: 128, y: 742}, {text: b, style: say(250), x: 128, y: 984}];
const [BEFORE, AFTER] = [lines(SAY.before), lines(SAY.after)];
const ODD: Point = [1560, 372];
const SHEET = {w: 1380, h: 700};
const HALF: Point = [SHEET.w / NEAR / 2, SHEET.h / NEAR / 2];
/** The foot of the mark: it grows up from here, and falls over from here. */
const FOOT: Point = [ODD[0], ODD[1] + HALF[1]];
const TALL = 262;
const HOME: View = {x: 960, y: 540, zoom: 1};
const CLOSE: View = {x: ODD[0] - 9, y: ODD[1] - 5, zoom: NEAR};

/** How a mark lies: with the others, and in a word. 180 degrees more is the same, brushed over once again. */
const LIES = 12;
const SAYS = 70;
/** No hand brushes evenly. These shallow furrows are what the light runs over when nothing else moves. */
const furrow = (x: number, y: number) => 7 * Math.sin(y / 23 + 1.6 * Math.sin(x / 310));

/** Every frame number of the move. Each thing starts when the one before it arrives, and the last 14 frames are rest. */
const E = {press: 10, mend: 12, mended: 26, close: 34, closed: 50, home: 64, fall: 60, lands: 71, ring: 71, rest: 106};
export const frames = 120;

const BUTTON = {x: 960, y: 560, w: 350, h: 92};
const TIP: Point = [960 + (ODD[0] - CLOSE.x) * NEAR - SHEET.w / 2 + BUTTON.x + 262, 540 + (ODD[1] - CLOSE.y) * NEAR - SHEET.h / 2 + BUTTON.y + 58];
/** The pointer comes from below, in one arc, and goes the way it came. On cloth, a pointer leaves a wake. */
const pointer = (p: number): Point => [lerp(1010, TIP[0], p) + 130 * Math.sin(Math.PI * p), lerp(1190, TIP[1], p) - 20 * Math.sin(Math.PI * p)];
const TRAIL = wake(Array.from({length: 25}, (_, i) => onCloth(CLOSE, pointer(i / 24))), 24);

const Words: React.FC<{x: number; y: number; size?: number; end?: boolean; mid?: boolean; ink?: string; children: React.ReactNode}> = ({x, y, size = LOOK.size, end, mid, ink = LOOK.ink, children}) => (
  <text x={x} y={y} textAnchor={mid ? 'middle' : end ? 'end' : 'start'} style={{fontFamily: LOOK.voice, fontWeight: LOOK.weight, fontSize: size, letterSpacing: '-0.015em', fill: ink}}>
    {children}
  </text>
);

/** The product's own screen, laid out again as one sheet: one case, and a drawing of the reason. Draw yours here, but keep it to one drawing,
 * three sizes of letters and one control. `mend` goes from wrong, 0, to right, 1. `down` is the press. */
const Sheet: React.FC<{mend: number; down: number}> = ({mend, down}) => {
  const [first, step, high, low] = [132, (SHEET.w - 264) / (CASE.stops.length - 1), 232, 306];
  const thread = CASE.stops.map((_, i) => {
    const [x, y] = [first + i * step, i === CASE.missed ? lerp(high, low, mend) : low];
    return `C${x - 62} ${high} ${x - 44} ${y} ${x} ${y}C${x + 44} ${y} ${x + 62} ${high} ${x + step / 2} ${high}`;
  });
  const roll = (was: string, is: string, y: number, x: number, props: object) => (
    <g clipPath="url(#roll)">
      <Words x={x} y={y - 92 * mend} {...props}>{was}</Words>
      <Words x={x} y={y + 92 * (1 - mend)} {...props}>{is}</Words>
    </g>
  );
  return (
    <svg width={SHEET.w} height={SHEET.h} style={{position: 'absolute', overflow: 'visible'}}>
      <clipPath id="roll"><rect x={0} y={BUTTON.y} width={SHEET.w} height={BUTTON.h} /></clipPath>
      <Words x={70} y={112} size={76}>{CASE.who}</Words>
      <Words x={SHEET.w - 70} y={84} end>{CASE.what}</Words>
      <Words x={SHEET.w - 70} y={142} size={46} end>{CASE.when}</Words>
      {/* the way it took: down to every door, and straight over one */}
      <path d={`M-20 ${high}${thread.join('')}H${SHEET.w + 20}`} fill="none" stroke={LOOK.line} strokeWidth={LOOK.rule} strokeLinejoin="round" />
      {CASE.stops.map((name, i) => {
        const [x, here] = [first + i * step, i === CASE.missed ? mend : 1];
        return (
          <g key={name}>
            <path d={`M${x - 33} 448V${448 - 118 * here}H${x + 33}V448Z`} fill={LOOK.ink} />
            <path d={`M${x - 33} 448V330H${x + 33}V448`} fill="none" stroke={LOOK.line} strokeWidth={LOOK.rule} strokeLinejoin="round" />
            <Words x={x} y={508} size={46} mid>{name}</Words>
          </g>
        );
      })}
      <path d={`M70 448H${SHEET.w - 70}`} stroke={LOOK.line} strokeWidth={LOOK.rule} strokeLinecap="round" />
      {roll(CASE.wrong, CASE.right, BUTTON.y + 64, 70, {})}
      <g transform={`translate(${BUTTON.x + BUTTON.w / 2} ${BUTTON.y + BUTTON.h / 2}) scale(${1 - 0.05 * down})`}>
        <rect x={-BUTTON.w / 2} y={-BUTTON.h / 2} width={BUTTON.w} height={BUTTON.h} rx={LOOK.corner} fill={LOOK.ink} />
        <Words x={0} y={17} mid ink={LOOK.surface}>{CASE.does}</Words>
      </g>
    </svg>
  );
};

/** The whole place. The three boards are three moments of it: `f` runs the move, and `standing` is the moment before anybody has touched it. */
const World: React.FC<{f: number; standing?: boolean}> = ({f, standing = false}) => {
  const [before, after] = [useBrushed(BEFORE), useBrushed(AFTER)];
  const back = standing ? 1 : ramp(f, E.close + 2, E.home, ease.inOut);
  const open = standing ? 0 : 1 - ramp(f, E.close, E.closed, ease.inOut);
  const look = lookTo(CLOSE, HOME, back);
  const near = look.zoom / NEAR;
  const mend = ramp(f, E.mend, E.mended, ease.inOut);
  const down = ramp(f, E.press - 3, E.press, ease.out) - ramp(f, E.press + 3, E.press + 10, ease.out);

  // the mark grows out of its foot, falls over it like a mast, and sinks in among the others
  const fall = standing ? 0 : ramp(f, E.fall, E.lands, ease.in);
  const sink = standing ? 0 : ramp(f, E.lands + 1, E.lands + 9, ease.inOut);
  const tall = lerp(lerp(2 * HALF[1], TALL, ramp(back, 0.5, 1, ease.inOut)), 11, sink);
  const lean = lerp(-90, LIES, fall);
  const [ux, uy] = [Math.cos((lean * Math.PI) / 180), Math.sin((lean * Math.PI) / 180)];
  const [mx, my] = onFrame(look, [FOOT[0] + (ux * tall) / 2, FOOT[1] + (uy * tall) / 2]);
  const mark = blade(mx, my, lean, tall * look.zoom, lerp(15, 2.4, sink) * look.zoom, 480);
  const [sx, sy] = onFrame(look, ODD);
  const shape = open > 0 ? morph(mark, slab(sx, sy, SHEET.w * near, SHEET.h * near, 480, LOOK.corner * near), () => open) : mark;
  const [fx, fy] = onFrame(look, FOOT);
  const long = 2.1 * tall * look.zoom * Math.max(0, -uy);

  const half: Point = [lerp(1, HALF[0], open), HALF[1]];
  const pressed = standing ? 0 : 1 - ramp(f, E.closed - 8, E.home, ease.inOut);
  const turns: Turn[] = [{by: () => 1, to: (x, y) => (before(x, y, 0) ? SAYS : LIES + furrow(x, y))}];
  // whatever lies in the cloth or runs through it turns the marks it touches
  if (!standing) turns.push({...TRAIL, by: (x, y, own) => pressed * TRAIL.by(x, y, own)});
  if (open > 0) turns.push(nest(ODD, half, LIES));
  if (!standing && f > E.ring) turns.push({by: ring(2050 * ramp(f, E.ring, E.rest, ease.sway), FOOT, 240), to: (x, y) => (after(x, y, 0) ? SAYS : LIES + furrow(x, y)) + 180});

  // the cloth catches the light round the one that stands up, and is nearly dark where the words are. It moves a few degrees and never says why.
  // Put this bright patch where the eye should go first, and never behind a word: there the letters would be as bright as their ground
  const light = (x: number, y: number) => 10 - 38 * Math.exp(-(((x - 1690) / 470) ** 2) - ((y - 250) / 330) ** 2) + 4 * Math.sin((f + 20) / 24);
  const cloth = {cloth: CLOTH, inks: [INK.dark, CLOTHED, INK.bright], turns, light, look, long: 10.5, thick: 2};
  const [px, py] = pointer(1 - ramp(f, E.mended - 6, E.close + 4, ease.in));
  return (
    <AbsoluteFill style={{background: UNDER}}>
      <Nap {...cloth} ground={UNDER} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <linearGradient id="shade" gradientUnits="userSpaceOnUse" x1={fx} y1={fy} x2={fx - long} y2={fy + 0.12 * long}>
          <stop stopColor={UNDER} />
          <stop offset={0.45} stopColor={UNDER} stopOpacity={0.8} />
          <stop offset={1} stopColor={UNDER} stopOpacity={0} />
        </linearGradient>
        {open === 0 && long > 1 && <path d={`M${fx + 7} ${fy - 4}L${fx - long} ${fy + 0.12 * long - 20}V${fy + 0.12 * long + 34}L${fx - 4} ${fy + 7}Z`} fill="url(#shade)" />}
        {open > 0 && <path d={outline(shape)} transform={`translate(${-14 * near} ${12 * near})`} fill={UNDER} opacity={0.8} style={{filter: `blur(${15 * near}px)`}} />}
        <path d={outline(shape)} fill={LOOK.surface} fillOpacity={1 - sink} />
      </svg>
      {open > 0.02 && (
        <AbsoluteFill style={{clipPath: `path('${outline(shape)}')`}}>
          <div style={{position: 'absolute', left: sx, top: sy, transformOrigin: '0 0', transform: `scale(${near}) translate(${-SHEET.w / 2}px, ${-SHEET.h / 2}px)`}}>
            <Sheet mend={mend} down={down} />
          </div>
        </AbsoluteFill>
      )}
      {/* the nearest marks come over its edge, so the sheet lies in the cloth and not on it */}
      {open > 0 && <Nap {...cloth} ground="transparent" skip={(i) => { const d = outside(CLOTH.x[i], CLOTH.y[i], ODD, half); return d === 0 || d > 4.5; }} />}
      {!standing && f < E.close + 4 && (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <path d="M0 0L0 62L16 48L27 74L40 68L29 43L50 42Z" transform={`translate(${px} ${py}) scale(${1 - 0.1 * down})`} fill={INK.bright} stroke={UNDER} strokeWidth={5} strokeLinejoin="round" />
        </svg>
      )}
    </AbsoluteFill>
  );
};
/** The picture to send to a friend: nearly everything is done, and one thing stands up. */
export const Key: React.FC = () => <World f={0} standing />;
/** The product at work: one case, the drawing of what went wrong, and the pointer on the one control. */
export const Use: React.FC = () => <World f={0} />;
/** One press: the thread goes down to the door, the sheet closes to a mark, the mark falls, and the ring makes the number true. */
export const Move: React.FC = () => <World f={useCurrentFrame()} />;
