import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {filmFonts} from '../../../../src/engine/fonts';
import type {Look} from '../../../../src/engine/look';
import {ease, lerp, press, ramp} from '../../../../src/engine/motion';
import {Ribbon, type Rider} from '../../../../src/engine/Ribbon';
import {Shutter} from '../../../../src/engine/Shutter';
import {curved, lengthAtX, longOf, part, placeAt} from '../../../../src/engine/stroke';
import type {Point} from '../../../../src/engine/stretch';
import fonts from '../../fonts.json';
import {eight, JONAS, MAYA, RACE, SAY, WIND} from './crew';

// Direction B, the halyard (one line). One braided rope is the whole film: it ties the knot, it is slack while you are two short, each yes hauls
// some of it in, and when it is taut it is Saturday's timeline and it pulls the plan up under it.

const F = filmFonts('halyard', fonts);

export const LOOK: Look = {
  grounds: ['#2B46D4', '#0D1334'],
  surface: '#182052',
  ink: '#0D1334',
  soft: '#F4EFE2',
  accent: '#FF6A2B',
  line: '#F4EFE2',
  rule: 140,
  corner: 0,
  voice: F.rope,
  weight: 500,
  size: 88,
  detail: F.detail,
  inks: {braid: '#C9C1AE', pale: '#9AA6E8'},
};
const [BLUE, NIGHT] = LOOK.grounds;
const INK = LOOK.inks as Record<string, string>;

const Txt: React.FC<{x: number; y: number; s: number; c?: string; w?: number; mono?: boolean; end?: boolean; mid?: boolean; children: React.ReactNode}> = ({x, y, s, c = LOOK.soft, w = 500, mono, end, mid, children}) => (
  <text x={x} y={y} textAnchor={mid ? 'middle' : end ? 'end' : 'start'} style={{fontFamily: mono ? LOOK.detail : LOOK.voice, fontSize: s, fontWeight: w, fill: c, letterSpacing: s > 60 ? '-0.025em' : '0', fontVariantNumeric: 'tabular-nums'}}>
    {children}
  </text>
);

/** The braid: two rows of slanted strands along the edges of the rope, every seventh the orange tracer. `run` is how much rope has been hauled
 * through, so the braid travels when the rope does. The middle stays clean for the words. */
const Braid: React.FC<{pts: readonly Point[]; weight: number; run?: number; from?: number; to?: number}> = ({pts, weight, run = 0, from = 0, to}) => {
  const long = longOf(pts);
  const step = weight * 0.17;
  const end = Math.min(long, to ?? long);
  const first = from + ((((run - from) % step) + step) % step);
  const count = Math.max(0, Math.floor((end - first) / step));
  const strand = (k: number) => {
    const d = first + k * step;
    const p = placeAt(pts, d);
    const [ux, uy] = [Math.cos(p.way), Math.sin(p.way)];
    const at = (along: number, side: number): string => `${(p.x + ux * along - uy * side * weight).toFixed(1)} ${(p.y + uy * along + ux * side * weight).toFixed(1)}`;
    return {d: `M${at(-step * 0.7, -0.48)}L${at(step * 0.3, -0.27)}M${at(-step * 0.7, 0.48)}L${at(step * 0.3, 0.27)}`, fleck: ((Math.round((d - run) / step) % 7) + 7) % 7 === 0};
  };
  const all = Array.from({length: count}, (_, k) => strand(k));
  return (
    <g fill="none" strokeWidth={weight * 0.075} strokeLinecap="butt">
      <path d={all.filter((s) => !s.fleck).map((s) => s.d).join('')} stroke={INK.braid} />
      <path d={all.filter((s) => s.fleck).map((s) => s.d).join('')} stroke={LOOK.accent} strokeWidth={weight * 0.11} />
    </g>
  );
};

/** The rope: the line, where it passes over itself, its braid, and the words that ride in it. */
const Rope: React.FC<{pts: readonly Point[]; weight: number; ground: string; run?: number; over?: readonly (readonly [number, number])[]; riders?: readonly Rider[]}> = ({pts, weight, ground, run = 0, over = [], riders = []}) => (
  <g>
    <Ribbon pts={pts} weight={weight} ink={LOOK.line} />
    <Braid pts={pts} weight={weight} run={run} />
    {over.map(([a, b]) => (
      <React.Fragment key={a}>
        <path d={`M${part(pts, a, b).map((p) => p.join(' ')).join('L')}`} fill="none" stroke={ground} strokeWidth={weight * 1.24} strokeLinejoin="round" />
        <path d={`M${part(pts, a - 24, b + 24).map((p) => p.join(' ')).join('L')}`} fill="none" stroke={LOOK.line} strokeWidth={weight} strokeLinejoin="round" />
        <Braid pts={pts} weight={weight} run={run} from={a - 24} to={b + 24} />
      </React.Fragment>
    ))}
    {riders.length > 0 && <Ribbon pts={pts} weight={weight} ink="none" riders={riders} />}
  </g>
);
const ride = (text: string, at: number, size: number, ink: string = LOOK.ink): Rider => ({text, at, size, ink, font: LOOK.voice, weight: 500, tracking: -0.01});

// ---- the key picture: the knot, and the words coming along the rope to it

const KNOT = {x: 1430, y: 462, a: 214, b: 306};
const FOOT = KNOT.y + KNOT.b;
const KEY_PTS: Point[] = [[-200, FOOT], ...eight(KNOT.x, KNOT.y, KNOT.a, KNOT.b, 240), [2200, FOOT]];
/** the second time the line goes through the middle of the knot, it goes over */
const crossing = (pts: readonly Point[]) => {
  const before = longOf(pts.slice(0, 1 + 180 + 1));
  return [[before - 100, before + 100]] as const;
};

export const Key: React.FC = () => (
  <AbsoluteFill style={{background: BLUE}}>
    <svg width={1920} height={1080}>
      <rect x={0} y={FOOT} width={1920} height={1080 - FOOT} fill={NIGHT} />
      <Rope pts={KEY_PTS} weight={118} ground={BLUE} over={crossing(KEY_PTS)} riders={[ride(`${RACE.day}. ${SAY.short}`, lengthAtX(KEY_PTS, 600), 82)]} />
      <Txt x={132} y={626} s={46}>{`${SAY.thursday}. ${RACE.harbour} Harbour.`}</Txt>
      <Txt x={128} y={1002} s={96}>{SAY.name}</Txt>
      <Txt x={1788} y={1000} s={38} c={INK.pale} end>Find your crew.</Txt>
    </svg>
  </AbsoluteFill>
);

// ---- the plan, as the product: the rope is Saturday from 09:00 to 16:00, the day above it, the crew hung under it

const xOf = (h: number) => 130 + (h - 9) * 240;
const ROPE_Y = 566;
const CREW = [
  {who: 'You', job: 'Helm', says: `${RACE.boat} is yours`, brings: 'the flares and the VHF'},
  {who: MAYA.who, job: MAYA.job, says: 'Yes, 19:14', brings: 'biscuits, nobody asked'},
  {who: JONAS.who, job: JONAS.job, says: 'Yes, 19:22', brings: 'a knife and spare gloves'},
] as const;

/** The wind above its own hour: the arrow lies the way the air goes, its length is the speed, the dashed part is the gust. */
const Wind: React.FC = () => (
  <g>
    {WIND.slice(2).map(([h, kn, g]) => {
      const [x, y] = [xOf(h), 380];
      return (
        <g key={h} transform={`translate(${x} ${y})`}>
          <g transform="rotate(-45)">
            <path d={`M${-kn * 4} 0H${kn * 4}M${kn * 4 - 20} -14L${kn * 4} 0L${kn * 4 - 20} 14`} fill="none" stroke={LOOK.soft} strokeWidth={7} />
            <path d={`M${-g * 4 - (g - kn) * 3} 0H${-kn * 4 - 8}`} stroke={INK.pale} strokeWidth={7} strokeDasharray="6 8" />
          </g>
          <Txt x={-14} y={104} s={44} mid>{kn}</Txt>
          <Txt x={32} y={104} s={28} c={INK.pale}>{g}</Txt>
        </g>
      );
    })}
  </g>
);

/** A band of whipping round the rope at a time of day. */
const Whip: React.FC<{x: number; y: number; weight: number}> = ({x, y, weight}) => (
  <g>
    {[-9, 0, 9].map((d) => <rect key={d} x={x + d - 3} y={y - weight / 2 - 2} width={6} height={weight + 4} fill={LOOK.accent} />)}
  </g>
);

/** The plan page under the rope, with its top at `top`: it is the sail that the halyard hoists. */
const Plan: React.FC<{top: number}> = ({top}) => (
  <g transform={`translate(0 ${top - ROPE_Y})`}>
    <rect x={0} y={ROPE_Y} width={1920} height={1080} fill={NIGHT} />
    {CREW.map((c, i) => {
      const x = 130 + i * 590;
      return (
        <g key={c.who}>
          <line x1={x + 14} y1={ROPE_Y} x2={x + 14} y2={700} stroke={LOOK.line} strokeWidth={8} />
          <circle cx={x + 14} cy={706} r={14} fill="none" stroke={LOOK.line} strokeWidth={8} />
          <Txt x={x} y={790} s={58}>{c.who}</Txt>
          <Txt x={x} y={842} s={36} c={INK.pale}>{c.job}</Txt>
          <Txt x={x + 120} y={842} s={36} c={i ? LOOK.accent : INK.pale}>{c.says}</Txt>
          <line x1={x} y1={874} x2={x + 500} y2={874} stroke={LOOK.surface} strokeWidth={3} />
          <Txt x={x} y={922} s={26} c={INK.pale} w={400}>Brings</Txt>
          <Txt x={x} y={964} s={36}>{c.brings}</Txt>
        </g>
      );
    })}
    <Txt x={130} y={1040} s={34} c={INK.pale}>{`Everyone: ${RACE.bring}.`}</Txt>
    <Txt x={1790} y={1040} s={30} c={INK.pale} mono end>{SAY.site}</Txt>
  </g>
);

const Head: React.FC = () => (
  <g>
    <Txt x={124} y={116} s={46}>{`${RACE.date}, ${RACE.boat}`}</Txt>
    <Txt x={112} y={330} s={232}>{RACE.be}</Txt>
    <Txt x={124} y={410} s={46}>{RACE.berth}</Txt>
    <Txt x={1796} y={116} s={38} c={INK.pale} end>Wind from the south-west, knots and gusts</Txt>
    <Wind />
  </g>
);

const FLAT: Point[] = [[-200, ROPE_Y], [2120, ROPE_Y]];
const MARKS = [[9.5, 'aboard'], [11, 'start'], [15, 'back in']] as const;
const Times: React.FC<{y: number; weight: number; dx?: number}> = ({y, weight, dx = 0}) => (
  <g transform={`translate(${dx} 0)`}>
    {MARKS.map(([h, what]) => (
      <g key={h}>
        <Whip x={xOf(h)} y={y} weight={weight} />
        <Txt x={xOf(h) + 30} y={y + 15} s={42} c={LOOK.ink}>{`${String(Math.floor(h)).padStart(2, '0')}:${h % 1 ? '30' : '00'} ${what}`}</Txt>
      </g>
    ))}
  </g>
);

export const Use: React.FC = () => (
  <AbsoluteFill style={{background: BLUE}}>
    <svg width={1920} height={1080}>
      <Plan top={ROPE_Y} />
      <Head />
      <Rope pts={FLAT} weight={104} ground={BLUE} />
      <Times y={ROPE_Y} weight={104} />
    </svg>
  </AbsoluteFill>
);

// ---- the move: two yeses haul in the slack, the rope comes taut, and it hoists the plan

/** Frame numbers of the move. */
const E = {first: 10, haul1: [12, 24], second: 30, haul2: [32, 44], drop: [46, 58], hoist: [46, 70], head: [46, 64]} as const;
export const frames = 100;
const HIGH = 430;

const sagging = (sag: number, y: number): Point[] => curved([[-500, y], [-100, y + sag * 0.12], [420, y + sag * 0.72], [960, y + sag], [1500, y + sag * 0.72], [2020, y + sag * 0.12], [2420, y]], 40);

/** A person tied on the rope like a tally: it hangs where the rope is, and turns orange when they say yes. */
const Tally: React.FC<{x: number; y: number; who: string; job: string; yes: number; down: number}> = ({x, y, who, job, yes, down}) => (
  <g transform={`translate(${x} ${y})`}>
    <line x1={0} y1={0} x2={0} y2={150} stroke={LOOK.line} strokeWidth={8} />
    <g transform={`translate(0 150) scale(${1 - 0.05 * down})`}>
      <rect x={-210} y={0} width={420} height={150} fill={NIGHT} />
      <rect x={-210} y={0} width={420} height={150 * yes} fill={LOOK.accent} />
      <Txt x={-176} y={66} s={48} c={yes > 0.5 ? LOOK.ink : LOOK.soft}>{who}</Txt>
      <Txt x={-176} y={118} s={34} c={yes > 0.5 ? LOOK.ink : INK.pale}>{job}</Txt>
      <g transform={`translate(0 ${lerp(20, 0, yes)})`} opacity={yes}>
        <Txt x={176} y={118} s={50} c={LOOK.ink} end>Yes</Txt>
      </g>
    </g>
  </g>
);

const Moving: React.FC<{f: number}> = ({f}) => {
  const haul1 = ramp(f, E.haul1[0], E.haul1[1], ease.inOut);
  const haul2 = ramp(f, E.haul2[0], E.haul2[1], ease.snap);
  const sag = 340 * (1 - 0.52 * haul1 - 0.48 * haul2);
  const up = ramp(f, E.head[0], E.head[1], ease.inOut);
  const y = lerp(HIGH, ROPE_Y, up);
  const pts = sagging(sag, y);
  const run = 620 * haul1 + 760 * haul2;
  const top = lerp(1100, ROPE_Y, ramp(f, E.hoist[0], E.hoist[1], ease.inOut));
  const hang = (x: number) => placeAt(pts, lengthAtX(pts, x)).y;
  const away = ramp(f, E.drop[0], E.drop[1], ease.leave);
  return (
    <AbsoluteFill style={{background: BLUE}}>
      <svg width={1920} height={1080}>
        {/* the words ride out with the rope that is hauled, and the next ones ride in */}
        <g transform={`translate(0 ${lerp(-620, 0, up)})`}><Head /></g>
        {f < E.hoist[1] && (
          <g transform={`translate(0 ${lerp(0, 760, away)})`}>
            <Tally x={520} y={hang(520)} who={MAYA.who} job={`${MAYA.job}, ${MAYA.races}`} yes={ramp(f, E.first, E.first + 6, ease.out)} down={press(f, E.first)} />
            <Tally x={1400} y={hang(1400)} who={JONAS.who} job={`${JONAS.job}, ${JONAS.races}`} yes={ramp(f, E.second, E.second + 6, ease.out)} down={press(f, E.second)} />
          </g>
        )}
        {top < 1090 && <Plan top={top} />}
        {/* the two falls of the halyard: they shorten as the sail comes up */}
        {top < 1090 && top > y && [70, 1850].map((x) => <line key={x} x1={x} y1={y} x2={x} y2={top} stroke={LOOK.line} strokeWidth={10} />)}
        <Rope
          pts={pts}
          weight={lerp(124, 104, up)}
          ground={BLUE}
          run={run}
          riders={f < E.hoist[0] + 8 ? [ride(`${RACE.day}. ${SAY.short}`, lengthAtX(pts, 960 + 420 * haul1 + 1600 * haul2), 80), ride(`${RACE.day}. ${SAY.full}`, lengthAtX(pts, 960 - 1900 * (1 - haul2) + 1900 * ramp(f, E.hoist[0], E.hoist[0] + 8, ease.leave)), 80)] : []}
        />
        <Times y={y} weight={104} dx={lerp(1920, 0, ramp(f, E.hoist[0] + 8, E.hoist[1] + 12, ease.out))} />
      </svg>
    </AbsoluteFill>
  );
};
const Live: React.FC = () => <Moving f={useCurrentFrame()} />;
export const Move: React.FC = () => (
  <Shutter when={[[E.haul2[0], E.haul2[1] + 2], [E.hoist[0], E.head[1]]]}>
    <Live />
  </Shutter>
);
