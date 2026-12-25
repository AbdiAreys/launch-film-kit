import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {filmFonts} from '../../../../src/engine/fonts';
import {clothOf, comb, type Field, nest, ring, type Turn, wake} from '../../../../src/engine/lean';
import type {Look} from '../../../../src/engine/look';
import {clamp01, ease, lerp, press, ramp} from '../../../../src/engine/motion';
import {type Brushed, Nap, useBrushed} from '../../../../src/engine/Nap';
import type {Point} from '../../../../src/engine/stretch';
import type {TypeStyle} from '../../../../src/engine/type';
import fonts from '../../fonts.json';
import {JONAS, MAYA, RACE, SAILORS, type Sailor, SAY, WIND} from './crew';

// Direction A, read the water (nap). The ground is the water off the harbour seen from straight above: 72,000 marks, each ten metres of it,
// lying with Saturday's wind. A gust is a darker patch that travels. A ring from the boat combs the water, the people who can crew stand up out of
// it, and the two who say yes go aboard.

const F = filmFonts('halyard', fonts);

export const LOOK: Look = {
  grounds: ['#0F3B4E', '#04121A'],
  surface: '#081B26',
  ink: '#F2EEE3',
  soft: '#93B0B8',
  accent: '#FF6A2B',
  line: '#2B5263',
  rule: 2,
  corner: 14,
  voice: F.voice,
  weight: 500,
  size: 56,
  detail: F.detail,
  inks: {dark: '#0A2635', cloth: '#1C5A70', bright: '#D8EEEC', hull: '#E9E3D4', deck: '#B9A887', sail: '#F6F3EA', shade: '#02090E'},
};
const INK = LOOK.inks as Record<string, string>;
const CLOTH = clothOf(360, 200, 1920, 1080);

// ---- the water

/** Where the marks lie before anything: down the south-west wind, with shallow furrows where no two gusts agree. */
const WINDWARD = -45;
const rest: Field = (x, y) => WINDWARD + 6 * Math.sin(y / 31 + 1.7 * Math.sin(x / 260)) + 4 * Math.sin((x + y) / 97);
const GUSTS = [[300, 260, 330, 150], [900, 760, 420, 170], [1650, 140, 300, 190], [1500, 940, 380, 160], [80, 900, 260, 140]] as const;
/** The light is low in the west. In a gust the water stands differently to it and goes dark: that is how a sailor sees one coming. */
const lightAt = (f: number): Field => (x, y) => {
  let g = 0;
  for (const [gx, gy, rx, ry] of GUSTS) {
    const [px, py] = [gx + f * 2.6, gy - f * 2.6];
    const u = (x - px + (y - py)) / 1.414 / rx;
    const v = (x - px - (y - py)) / 1.414 / ry;
    g = Math.max(g, Math.exp(-(u * u + v * v) * (1.4 + 0.5 * Math.sin(x / 23 + y / 17))));
  }
  return WINDWARD + 21 - 19 * g;
};
const SAYS = WINDWARD + 92;

// ---- the boat, from straight above, bow to the right in its own measure

type Placing = {x: number; y: number; s: number; head: number};
/** A point of the boat on the frame. */
const aboard = (b: Placing, [x, y]: Point): Point => {
  const a = (b.head * Math.PI) / 180;
  return [b.x + (x * Math.cos(a) - y * Math.sin(a)) * b.s, b.y + (x * Math.sin(a) + y * Math.cos(a)) * b.s];
};
const PLACES = {helm: [-232, 6] as Point, trim: [-108, -62] as Point, bow: [214, 0] as Point};
const HULL = 'M312 0C232 -66 80 -103 -92 -101C-200 -99 -272 -90 -308 -78L-308 78C-272 90 -200 99 -92 101C80 103 232 66 312 0Z';

const Boat: React.FC<{at: Placing}> = ({at}) => (
  <g transform={`translate(${at.x} ${at.y}) rotate(${at.head}) scale(${at.s})`}>
    <path d={HULL} transform="translate(22 30)" fill={INK.shade} opacity={0.62} style={{filter: 'blur(14px)'}} />
    <path d={HULL} fill={INK.hull} />
    <path d={HULL} transform="scale(0.94 0.88)" fill="#1C333F" />
    {/* the planks of the deck run fore and aft */}
    <clipPath id="deck"><path d={HULL} transform="scale(0.94 0.88)" /></clipPath>
    <g clipPath="url(#deck)" stroke="#2C4855" strokeWidth={1.6}>
      {Array.from({length: 19}, (_, i) => <line key={i} x1={-320} y1={-90 + i * 10} x2={320} y2={-90 + i * 10} />)}
    </g>
    {/* cockpit, its two benches and the tiller */}
    <path d="M-286 -54H-70Q-52 -54 -52 -36V36Q-52 54 -70 54H-286Z" fill="#0E2029" stroke={INK.hull} strokeWidth={4} />
    {[-40, 22].map((y) => (
      <g key={y}>
        <rect x={-276} y={y} width={206} height={18} rx={4} fill={INK.deck} />
        {[0, 1, 2].map((i) => <line key={i} x1={-270} y1={y + 4.5 + i * 4.5} x2={-76} y2={y + 4.5 + i * 4.5} stroke="#8F7E60" strokeWidth={1} />)}
      </g>
    ))}
    <path d="M-306 -4L-206 -3Q-196 0 -206 3L-306 4Z" fill={INK.deck} />
    {/* cabin top and hatch */}
    <path d="M-44 -52C10 -62 70 -52 112 -30Q128 0 112 30C70 52 10 62 -44 52Z" fill="#DCD5C4" />
    <rect x={-32} y={-20} width={44} height={40} rx={5} fill="#24404D" stroke="#9C9584" strokeWidth={2} />
    <rect x={42} y={-15} width={30} height={30} rx={15} fill="#24404D" stroke="#9C9584" strokeWidth={2} />
    {/* shrouds, stays, sheets */}
    <g stroke="#C6D4D6" strokeWidth={1.5} fill="none" opacity={0.75}>
      <path d="M92 0L60 -92M92 0L60 92M92 0L310 0M92 0L-306 0" />
      <path d="M-90 -72C-40 -88 90 -82 196 -16" stroke={INK.deck} strokeWidth={3} />
      <path d="M-90 72C-30 92 80 78 120 46" stroke={INK.deck} strokeWidth={3} />
    </g>
    {/* two winches */}
    {[-78, 78].map((y) => (
      <g key={y} transform={`translate(-92 ${y})`}>
        <circle r={13} fill="#B7C2C4" />
        <circle r={7} fill="#5E7076" />
        {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={0} y1={0} x2={11 * Math.cos(i * 1.047)} y2={11 * Math.sin(i * 1.047)} stroke="#41545B" strokeWidth={1.4} />)}
      </g>
    ))}
    {/* the boom with the mainsail flaked along it, and three ties */}
    <path d="M94 -7C40 -26 -10 -8 -52 -22C-92 -6 -128 -24 -168 -10L-192 -3L-192 4L-168 12C-128 22 -92 6 -52 21C-10 8 40 25 94 7Z" fill={INK.sail} />
    <path d="M80 -6C40 4 10 -12 -30 0S-110 -12 -150 3M70 9C30 0 -10 16 -60 6" fill="none" stroke="#BDB7A8" strokeWidth={2} />
    {[34, -40, -120].map((x) => <line key={x} x1={x} y1={-19} x2={x - 6} y2={19} stroke={LOOK.line} strokeWidth={5} />)}
    <circle cx={94} cy={0} r={11} fill="#8C9A9E" stroke="#E4E9E8" strokeWidth={3} />
    {/* the jib, bagged on the foredeck */}
    <path d="M136 -20C170 -34 232 -16 280 -3L282 4C236 17 178 32 142 22Q128 0 136 -20Z" fill="#D9D4C6" opacity={0.92} />
    <path d="M144 -8C180 -14 210 4 270 0M150 12C180 6 200 16 232 10" fill="none" stroke="#A9A393" strokeWidth={2} />
    {/* guard wire on its posts */}
    <path d="M304 0C232 -60 80 -94 -92 -92C-200 -90 -266 -82 -298 -72M304 0C232 60 80 94 -92 92C-200 90 -266 82 -298 72" fill="none" stroke="#DDE6E6" strokeWidth={1.6} />
    {[[180, -52], [60, -89], [-70, -92], [-190, -89], [180, 52], [60, 89], [-70, 92], [-190, 89]].map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r={3.4} fill="#F2F4F1" />)}
  </g>
);

/** The line the stern leaves, newest point last, and the foam along it. */
const wakeOf = (b: Placing, t: number): Point[] => Array.from({length: 18}, (_, i) => aboard(b, [-308 - (17 - i) * 46, 16 * Math.sin((i + t) / 3)]));
const Foam: React.FC<{at: Placing; t: number}> = ({at, t}) => (
  <g fill="none" stroke={INK.bright} strokeLinecap="round">
    {[-1, 1].map((side) => (
      <path key={side} d={`M${Array.from({length: 22}, (_, i) => aboard(at, [-300 - i * 30, side * (62 + i * 8 + 5 * Math.sin(i * 1.7 + t / 2))]).join(' ')).join('L')}`} strokeWidth={3} strokeDasharray="22 14 8 20 3 16" strokeDashoffset={side * t * 7} opacity={0.5} />
    ))}
    <path d={`M${aboard(at, [-308, 0]).join(' ')}L${aboard(at, [-640, 6]).join(' ')}`} strokeWidth={26 * at.s} strokeDasharray="3 11 9 5 2 14" strokeDashoffset={t * 9} opacity={0.22} />
  </g>
);

// ---- people

const Txt: React.FC<{x: number; y: number; s: number; c?: string; w?: number; mono?: boolean; end?: boolean; mid?: boolean; children: React.ReactNode}> = ({x, y, s, c = LOOK.ink, w = 500, mono, end, mid, children}) => (
  <text x={x} y={y} textAnchor={mid ? 'middle' : end ? 'end' : 'start'} style={{fontFamily: mono ? LOOK.detail : LOOK.voice, fontSize: s, fontWeight: w, fill: c, letterSpacing: s > 60 ? '-0.03em' : '-0.005em', fontVariantNumeric: 'tabular-nums'}}>
    {children}
  </text>
);

/** One place on the boat: a dashed ring while nobody has it, and the initials of whoever has. `yes` draws the orange ring round. */
const Place: React.FC<{p: Point; who?: string; yes?: number; r?: number; dashed?: boolean}> = ({p: [x, y], who, yes = 0, r = 38, dashed}) => (
  <g transform={`translate(${x} ${y})`}>
    {dashed ? (
      <>
        <circle r={r} fill={LOOK.surface} opacity={0.72} />
        <circle r={r} fill="none" stroke={LOOK.ink} strokeWidth={3} strokeDasharray="10 9" />
        <path d="M-11 0H11M0 -11V11" stroke={LOOK.ink} strokeWidth={3} />
      </>
    ) : (
      <>
        <circle r={r} fill={LOOK.surface} />
        <Txt x={0} y={r * 0.24} s={r * 0.68} mid>{who}</Txt>
        <circle r={r} fill="none" stroke={LOOK.line} strokeWidth={4} />
        <circle r={r} fill="none" stroke={LOOK.accent} strokeWidth={6} strokeDasharray={`${2 * Math.PI * r * yes} ${2 * Math.PI * r}`} transform="rotate(-90)" />
      </>
    )}
  </g>
);

/** A label tied to a place by one hair of line, level, so that it is read while the boat lies at an angle. */
const Tag: React.FC<{from: Point; to: Point; head: string; sub: string; end?: boolean; yes?: boolean}> = ({from, to, head, sub, end, yes}) => (
  <g>
    <path d={`M${from.join(' ')}L${to.join(' ')}h${end ? -190 : 190}`} fill="none" stroke={yes ? LOOK.accent : LOOK.ink} strokeWidth={2} />
    <Txt x={to[0] + (end ? -4 : 4)} y={to[1] - 14} s={38} end={end}>{head}</Txt>
    <Txt x={to[0] + (end ? -4 : 4)} y={to[1] + 34} s={26} c={yes ? LOOK.accent : LOOK.soft} end={end}>{sub}</Txt>
  </g>
);

// ---- the words in the water

const say = (size: number): TypeStyle => ({family: LOOK.voice, size, weight: 600, tracking: -0.02});
const SHORT: Brushed[] = [{text: SAY.short, style: say(268), x: 100, y: 934}];
const FULL: Brushed[] = [{text: SAY.full, style: say(268), x: 100, y: 934}];

const Water: React.FC<{f: number; turns: readonly Turn[]}> = ({f, turns}) => (
  <>
    <Nap cloth={CLOTH} inks={[INK.dark, INK.cloth, INK.bright]} ground={LOOK.grounds[1]} rest={rest} light={lightAt(f)} turns={turns} long={11} thick={2.3} />
  </>
);

// ---- the key picture

const HERO: Placing = {x: 1270, y: 424, s: 1.28, head: 210};

export const Key: React.FC = () => {
  const words = useBrushed(SHORT);
  const [helm, trim, bow] = [aboard(HERO, PLACES.helm), aboard(HERO, PLACES.trim), aboard(HERO, PLACES.bow)];
  return (
    <AbsoluteFill style={{background: LOOK.grounds[1]}}>
      <Water f={0} turns={[wake(wakeOf(HERO, 0), 110), {by: words, to: SAYS}]} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <Foam at={HERO} t={0} />
        <Boat at={HERO} />
        <Place p={helm} who="You" yes={1} />
        <Place p={trim} dashed />
        <Place p={bow} dashed />
        <Tag from={[bow[0] - 30, bow[1] - 30]} to={[bow[0] - 100, bow[1] - 96]} head="Bow" sub="nobody yet" end />
        <Tag from={[trim[0] - 14, trim[1] + 36]} to={[trim[0] - 90, trim[1] + 150]} head="Trim" sub="nobody yet" end />
        <Tag from={[helm[0] + 28, helm[1] - 28]} to={[helm[0] + 90, helm[1] - 108]} head="Helm" sub="you" yes />
        <Txt x={112} y={650} s={46}>{`${RACE.date}, start ${RACE.start}`}</Txt>
        <Txt x={112} y={704} s={32} c={LOOK.soft}>{`${RACE.boat}, ${RACE.size}. ${RACE.harbour} Harbour. Wind ${RACE.wind}.`}</Txt>
      </svg>
    </AbsoluteFill>
  );
};

// ---- the product at work: the crew screen, lying in the water

const PANEL = {x: 704, y: 46, w: 1168, h: 988};
const BAR = {x: 704, w: 420};
const hourX = (h: number) => PANEL.x + BAR.x + ((h - 8) / 10) * BAR.w;

const Row: React.FC<{sailor: Sailor; y: number}> = ({sailor: s, y}) => (
  <g>
    <line x1={PANEL.x + 32} y1={y} x2={PANEL.x + PANEL.w - 32} y2={y} stroke={LOOK.line} strokeWidth={1.5} />
    {s.pick && <rect x={PANEL.x} y={y + 1} width={8} height={81} fill={LOOK.accent} />}
    <Place p={[PANEL.x + 68, y + 42]} who={s.mark} r={29} yes={s.pick ? 1 : 0} />
    <Txt x={PANEL.x + 116} y={y + 38} s={32}>{s.who}</Txt>
    <Txt x={PANEL.x + 116} y={y + 67} s={22} c={LOOK.soft} w={400}>{`${s.races}, ${s.away} away`}</Txt>
    <Txt x={PANEL.x + 472} y={y + 51} s={28} c={s.pick ? LOOK.ink : LOOK.soft}>{s.job}</Txt>
    <rect x={PANEL.x + BAR.x} y={y + 32} width={BAR.w} height={20} fill="#0F2C3A" />
    {s.free.map(([a, b]) => <rect key={a} x={hourX(a)} y={y + 32} width={hourX(b) - hourX(a)} height={20} fill={s.pick ? LOOK.ink : '#54757F'} />)}
  </g>
);

export const Use: React.FC = () => {
  const small: Placing = {x: 372, y: 430, s: 0.72, head: 245};
  const [helm, trim, bow] = [aboard(small, PLACES.helm), aboard(small, PLACES.trim), aboard(small, PLACES.bow)];
  const {x, y, w, h} = PANEL;
  const middle: Point = [x + w / 2, y + h / 2];
  const half: Point = [w / 2, h / 2];
  return (
    <AbsoluteFill style={{background: LOOK.grounds[1]}}>
      <Water f={14} turns={[wake(wakeOf(small, 0), 70), nest(middle, half, WINDWARD)]} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <Foam at={small} t={14} />
        <Boat at={small} />
        <Place p={helm} who="You" yes={1} r={26} />
        <Place p={trim} dashed r={26} />
        <Place p={bow} dashed r={26} />
        <Txt x={68} y={890} s={74}>{`${RACE.boat} needs two`}</Txt>
        <Txt x={72} y={944} s={32} c={LOOK.soft}>{`${RACE.berth}, ${RACE.harbour}`}</Txt>
        <rect x={x - 14} y={y + 16} width={w} height={h} fill={INK.shade} opacity={0.7} style={{filter: 'blur(20px)'}} />
        <rect x={x} y={y} width={w} height={h} rx={LOOK.corner} fill={LOOK.surface} />
        <Txt x={x + 36} y={y + 62} s={38}>{`Crew for ${RACE.date}`}</Txt>
        <Txt x={x + w - 36} y={y + 62} s={30} c={LOOK.soft} end mono>{`start ${RACE.start}`}</Txt>
        <Txt x={x + 28} y={y + 214} s={168} w={500}>2</Txt>
        <Txt x={x + 140} y={y + 156} s={40}>places open</Txt>
        <Txt x={x + 140} y={y + 206} s={30} c={LOOK.soft}>Trim and bow. You helm.</Txt>
        {/* the wind, hour by hour */}
        <Txt x={x + 500} y={y + 118} s={22} c={LOOK.soft}>Wind from the south-west, knots and gusts</Txt>
        {WIND.map(([hr, kn, g], i) => {
          const cx = x + 500 + i * 92;
          return (
            <g key={hr}>
              <rect x={cx} y={y + 196 - g * 3} width={76} height={g * 3} fill="#123443" />
              <rect x={cx} y={y + 196 - kn * 3} width={76} height={kn * 3} fill="#2A6175" />
              <Txt x={cx + 38} y={y + 188} s={26} mid mono>{kn}</Txt>
              <Txt x={cx + 38} y={y + 226} s={20} c={LOOK.soft} mid mono>{`${String(hr).padStart(2, '0')}:00`}</Txt>
            </g>
          );
        })}
        <Txt x={x + 36} y={y + 292} s={28}>{`8 near ${RACE.harbour} can sail`}</Txt>
        {[8, 11, 15, 18].map((hr) => <Txt key={hr} x={hourX(hr)} y={y + 292} s={20} c={LOOK.soft} mid mono>{`${String(hr).padStart(2, '0')}`}</Txt>)}
        {SAILORS.map((s, i) => <Row key={s.who} sailor={s} y={y + 312 + i * 90} />)}
        {/* the race lies over everybody's hours */}
        <rect x={hourX(9.5)} y={y + 312} width={hourX(15) - hourX(9.5)} height={540} fill="none" stroke={LOOK.accent} strokeWidth={2} strokeDasharray="6 8" />
        <rect x={x + w - 456} y={y + h - 100} width={420} height={72} rx={LOOK.corner} fill={LOOK.accent} />
        <Txt x={x + w - 246} y={y + h - 53} s={32} c={LOOK.grounds[1]} mid w={600}>Ask Maya and Jonas</Txt>
        <Txt x={x + 36} y={y + h - 55} s={26} c={LOOK.soft}>{`Race ${RACE.be} to ${RACE.back}, dashed`}</Txt>
      </svg>
    </AbsoluteFill>
  );
};

// ---- the move: one press, a ring across the water, two marks that stand up, two yeses, a full boat

/** Frame numbers of the move. */
const E = {press: 8, ring: [10, 40], up: [22, 27], yes: [36, 41], go: [44, 68], comb: [58, 82]} as const;
export const frames = 100;
const FOUND: readonly Point[] = [[250, 250], [640, 560]];
const ASK = {w: 270, h: 78};

const Moving: React.FC<{f: number}> = ({f}) => {
  const at: Placing = {...HERO, x: HERO.x - f * 0.5, y: HERO.y - f * 0.29};
  const [before, after] = [useBrushed(SHORT), useBrushed(FULL)];
  const [helm, trim, bow] = [aboard(at, PLACES.helm), aboard(at, PLACES.trim), aboard(at, PLACES.bow)];
  const over = comb(ramp(f, E.comb[0], E.comb[1], ease.sway), [0, 800], [1500, 800], {wide: 0.14, teeth: 26, bow: 0.04});
  const words: Field = (x, y, own) => (over(x, y, own) > 0.5 ? after(x, y, own) : before(x, y, own));
  const r = 1900 * ramp(f, E.ring[0], E.ring[1], ease.sway);
  const [front, back] = [ring(r, helm, 130), ring(r - 230, helm, 130)];
  const passing: Turn[] = f > E.ring[0] && f < E.ring[1] + 6 ? [{by: (x, y, own) => front(x, y, own) * (1 - back(x, y, own)), to: WINDWARD + 96}] : [];
  const places = [trim, bow];
  const people = [MAYA, JONAS].map((s, i) => {
    const up = ramp(f, E.up[i], E.up[i] + 10, ease.out);
    const go = ramp(f, E.go[0] + 4 * i, E.go[1] + 4 * i, ease.inOut);
    const bend = (i ? 190 : -150) * Math.sin(Math.PI * go);
    const p: Point = [lerp(FOUND[i][0], places[i][0], go) + bend * 0.3, lerp(FOUND[i][1], places[i][1], go) + bend];
    return {s, i, up, go, p, yes: ramp(f, E.yes[i], E.yes[i] + 8, ease.inOut)};
  });
  /** what each of them leaves in the water on the way aboard */
  const trails = people.filter((q) => q.go > 0.02).map((q) => {
    const path: Point[] = Array.from({length: 14}, (_, k) => {
      const go = q.go * (k / 13);
      const bend = (q.i ? 190 : -150) * Math.sin(Math.PI * go);
      return [lerp(FOUND[q.i][0], places[q.i][0], go) + bend * 0.3, lerp(FOUND[q.i][1], places[q.i][1], go) + bend];
    });
    return wake(path, 56);
  });
  const down = press(f, E.press);
  const ask: Point = [helm[0] + 96, helm[1] + 40];
  const gone = ramp(f, E.press + 6, E.press + 20, ease.inOut);
  return (
    <AbsoluteFill style={{background: LOOK.grounds[1]}}>
      <Water f={f} turns={[wake(wakeOf(at, f), 110), ...passing, ...trails, {by: words, to: SAYS}]} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <Foam at={at} t={f} />
        <Boat at={at} />
        <Place p={helm} who="You" yes={1} />
        {people.map((q) => (q.go < 1 ? <Place key={q.i} p={places[q.i]} dashed /> : null))}
        {/* the control lies beside your own place, and folds back into it once it is pressed */}
        {gone < 1 && (
          <g transform={`translate(${lerp(ask[0], helm[0], gone)} ${lerp(ask[1], helm[1], gone)}) scale(${(1 - gone) * (1 - 0.05 * down)})`}>
            <rect x={0} y={0} width={ASK.w} height={ASK.h} rx={LOOK.corner} fill={LOOK.accent} />
            <Txt x={ASK.w / 2} y={50} s={32} c={LOOK.grounds[1]} mid w={600}>Find two crew</Txt>
          </g>
        )}
        {people.map((q) => {
          if (q.up <= 0) return null;
          const tagged = 1 - clamp01(q.go * 3);
          return (
            <g key={q.i}>
              <Place p={q.p} who={q.s.mark} yes={q.yes} r={lerp(6, lerp(58, 38, q.go), q.up)} />
              {tagged > 0 && (
                <g transform={`translate(${q.p[0] + 76} ${q.p[1]})`} opacity={tagged}>
                  <Txt x={0} y={-4} s={40}>{q.s.who}</Txt>
                  <Txt x={0} y={38} s={28} c={q.yes > 0.5 ? LOOK.accent : LOOK.soft}>{`${q.s.job}, ${q.s.away} away`}</Txt>
                  <g transform={`translate(0 ${lerp(40, 0, q.yes)})`} opacity={q.yes}><Txt x={0} y={92} s={46} c={LOOK.accent}>Yes</Txt></g>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
export const Move: React.FC = () => <Moving f={useCurrentFrame()} />;
