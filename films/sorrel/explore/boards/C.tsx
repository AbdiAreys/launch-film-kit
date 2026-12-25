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

// Direction C — The Route (One line, docs/tastes/one-line.md):
// Zero photographs, zero grain, zero shadows. In Sorrel, one 64 px crust-vermilion line IS both the 04:40 bicycle route
// and the weight of bread your household needs each morning. Sliding +4 Guests onto Thursday bends the line up out of
// pre-dawn indigo into morning chalk while the words ride straight along its spine.

const F = filmFonts('sorrel', fonts);

const SAY = {
  before: 'Two home.',
  trouble: 'Six Thursday.',
  after: 'Before seven.',
  short: '450 g · too small',
  sorted: 'Two loaves · 06:30',
  figure: '42 Alder Rd · This week',
  route: '4 ovens · 11 bicycles · 06:30',
  handle: '+4 Guests',
};

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
const kg = (grams: number) => `${(grams / 1000).toFixed(1)} kg`;

/** Four flat bakery-born colours that disagree cleanly: morning chalk, pre-dawn indigo, twilight track, crust vermilion. */
export const LOOK: Look = {
  grounds: ['#EFE7D8', '#152039'],
  surface: '#223154',
  ink: '#152039',
  soft: '#FBF4E7',
  accent: '#FBF4E7',
  line: '#E04F26',
  rule: 64,
  corner: 0,
  voice: F.worker,
  detail: F.detail,
  weight: 500,
  size: 48,
};

const [CHALK, NIGHT] = LOOK.grounds;
const LINE = LOOK.rule;
const READ = 46;
const CLOSE = 38;
const PALE = 0.48;
/** The 07:00 doorstep horizon splitting pre-dawn indigo below from morning chalk above. */
const ZERO = 720;
/** Five days fill the frame at 390 px each (Tue..Sat), while Mon and Sun continue past both edges of the screen. */
const STEP = 390;
const xOf = (d: number) => 180 + (d - 1) * STEP;
const yOf = (grams: number) => 832 - (grams - 400) * 0.38;

/** Weekly household loaf weight (grams) before vs after sliding +4 Guests onto Thursday (index 3). */
const BEFORE_G = [450, 450, 1000, 450, 400, 1150, 1000] as const;
const AFTER_G = [450, 450, 1000, 1600, 400, 1150, 1000] as const;
const sum = (arr: readonly number[]) => arr.reduce((a, b) => a + b, 0);
const [TOTAL_BEFORE, TOTAL_AFTER] = [sum(BEFORE_G), sum(AFTER_G)];

const routeOf = (grams: readonly number[]): Point[] => {
  const half = STEP / 2;
  const pts: Point[] = [[-900, yOf(grams[0])]];
  grams.forEach((g, i) => {
    pts.push([xOf(i) - half, yOf(g)], [xOf(i) + half, yOf(g)]);
  });
  pts.push([2900, yOf(grams[grams.length - 1])]);
  return rounded(pts, 46);
};

const DIP = bendable(routeOf(BEFORE_G), 720);
const LIFTED = bendable(routeOf(AFTER_G), 720);
const LONG = longOf(DIP.pts);
/** Keep Mon-Wed steady while Thursday bends up out of pre-dawn indigo. */
const STILL = lengthAtX(DIP.pts, xOf(2) + 120) / LONG;
const dayMid = (pts: readonly Point[], d: number) => (lengthAtX(pts, xOf(d) - 130) + lengthAtX(pts, xOf(d) + 130)) / 2;

const NEAR: Eye = {x: xOf(3), y: 748, zoom: 1.9};
const PAGE: Eye = {x: 960, y: 540, zoom: 1};
const LAST: Eye = {x: xOf(3) + 28, y: 456, zoom: 1.54};

/** Timeline for C-move (120 frames = 4 s): moving on frame 0 (back starts at -4), bends by 45, peaks through 72, still moving at 119. */
const E = {back: [-4, 30], page: 16, hold: [36, 42], pull: [42, 74], near: [68, 126]} as const;
export const frames = 120;
const AWAY = 2400;
const USE = 36;
const HANDLE_W = 296;

const Page: React.FC<{f: number; id: string}> = ({f, id}) => {
  const came = (i: number) => ramp(f, E.page + 2 * i, E.page + 14 + 2 * i);
  const pull = ramp(f, E.pull[0], E.pull[1], ease.inOut);
  const held = ramp(f, E.hold[0], E.hold[1], ease.inOut);
  const type = (size: number): React.CSSProperties => ({
    fontFamily: LOOK.voice,
    fontSize: size,
    fontWeight: 500,
    letterSpacing: size > 60 ? '-0.04em' : '-0.015em',
    fontVariantNumeric: size > 60 ? 'tabular-nums' : undefined,
  });
  const handleX = lerp(xOf(5) - HANDLE_W / 2, xOf(3) - HANDLE_W / 2, pull);
  const totalG = lerp(TOTAL_BEFORE, TOTAL_AFTER, pull);
  const loafCount = Math.round(lerp(5, 6, pull));
  return (
    <>
      {/* Top-left chalk expanse: weekly household bread total */}
      <g transform={`translate(0 ${lerp(-280, 0, came(0))})`}>
        <text x={96} y={118} fill={LOOK.ink} style={type(READ)}>{SAY.figure}</text>
        <text x={90} y={248} fill={LOOK.ink} style={type(136)}>{kg(totalG)}</text>
        <text x={556} y={248} fill={LOOK.ink} opacity={0.62} style={type(READ)}>{`${loafCount} loaves`}</text>
      </g>

      {/* Days standing cleanly on the 07:00 horizon */}
      <clipPath id={`${id}chalk`}><rect x={-200} y={0} width={2400} height={ZERO} /></clipPath>
      {DAYS.map((day, i) => {
        if (i < 1 || i > 5) return null;
        const loud = i === 3 || i === 5;
        return (
          <text
            key={day}
            x={xOf(i)}
            y={ZERO - 18 + 64 * (1 - came(0))}
            textAnchor="middle"
            fill={LOOK.ink}
            opacity={loud ? 1 : PALE}
            clipPath={`url(#${id}chalk)`}
            style={type(READ)}
          >
            {day}
          </text>
        );
      })}

      {/* Bottom night ground: bakery scale */}
      <g transform={`translate(0 ${lerp(240, 0, came(1))})`}>
        <text x={96} y={918} fill={LOOK.soft} style={type(READ)}>{SAY.route}</text>
        <text x={1824} y={918} textAnchor="end" fill={LOOK.soft} opacity={0.72} style={type(READ)}>Sorrel</text>
      </g>

      {/* Draggable +4 Guests handle cut to the exact 64 px thickness of the route line */}
      <g transform={`translate(0 ${lerp(240, 0, came(1))})`}>
        <rect x={-200} y={956} width={2400} height={LINE} fill={LOOK.surface} />
        <rect x={handleX} y={956} width={HANDLE_W} height={LINE} fill={LOOK.line} />
        <rect x={handleX} y={956 + LINE * (1 - held)} width={HANDLE_W} height={LINE * held} fill={LOOK.accent} />
        <text x={handleX + HANDLE_W / 2} y={956 + LINE / 2 + READ * 0.34} textAnchor="middle" fill={LOOK.ink} style={type(READ)}>
          {SAY.handle}
        </text>
      </g>
    </>
  );
};

const Scene: React.FC<{f: number}> = ({f}) => {
  const id = React.useId().replace(/\W/g, '');
  const eye =
    f < E.near[0]
      ? eyeBetween(NEAR, PAGE, ramp(f, E.back[0], E.back[1], ease.inOut))
      : eyeBetween(PAGE, LAST, ramp(f, E.near[0], E.near[1], ease.inOut));
  const pts = bend(DIP, LIFTED, (u) => ramp(f, E.pull[0] + 8 * (1 - u), E.pull[1] - 8 + 8 * (1 - u), ease.inOut), STILL);

  const thuBefore = dayMid(DIP.pts, 3);
  const thuAfter = dayMid(LIFTED.pts, 3);
  const on = AWAY * ramp(f, E.back[0] + 6, E.back[1] + 4, ease.inOut);
  const liftRide = 1760 * ramp(f, E.pull[0] + 2, E.pull[1] + 6, ease.inOut);
  const word = (text: string, at: number, size = READ) => ({
    text,
    at,
    size,
    ink: LOOK.ink,
    font: LOOK.voice,
    weight: 500,
    tracking: -0.015,
  });

  // Morning-chalk courier pulse riding along the lifted crest from frame 70 through 120 so frame 119 stays alive
  const pulse = lerp(thuAfter - 660, thuAfter + 1240, ramp(f, E.pull[1] - 4, frames + 12, ease.sway));

  return (
    <AbsoluteFill style={{background: CHALK}}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <Seen eye={eye}>
          <rect x={-2000} y={ZERO} width={6000} height={2000} fill={NIGHT} />
          {f >= E.page && <Page f={f} id={id} />}
          <Ribbon
            pts={pts}
            weight={LINE}
            ink={LOOK.line}
            runs={f >= E.pull[1] - 4 ? [{from: pulse - 110, to: pulse, ink: CHALK, weight: 22}] : []}
            riders={[
              ...(f < E.back[1] + 4
                ? [
                    word(SAY.before, dayMid(DIP.pts, 2) + on, CLOSE),
                    word(SAY.trouble, thuBefore + on, CLOSE),
                    word(SAY.after, dayMid(DIP.pts, 4) + on, CLOSE),
                  ]
                : []),
              ...(f > E.back[0] + 6 && f < E.pull[1] + 4 ? [word(SAY.short, thuBefore - AWAY + on + liftRide)] : []),
              ...(f > E.pull[0] ? [word(SAY.sorted, thuAfter - 1760 + liftRide, LOOK.size)] : []),
            ]}
          />
        </Seen>
      </svg>
    </AbsoluteFill>
  );
};

/** Key picture: close on Thursday's pre-dawn dip carrying the words inside the crust-vermilion line. */
export const Key: React.FC = () => <Scene f={E.back[0]} />;
/** Product at work: full-frame weekly household bread line with the draggable +4 Guests control ready on its track. */
export const Use: React.FC = () => <Scene f={USE} />;

const Moving: React.FC = () => <Scene f={useCurrentFrame()} />;
/** Move (120 f): pulls back from frame 0, presses +4 Guests at 36, bends Thursday up into morning chalk, and glides into the crest. */
export const Move: React.FC = () => (
  <Shutter when={[[0, E.back[1] + 2], [E.pull[0], frames - 1]]}>
    <Moving />
  </Shutter>
);
