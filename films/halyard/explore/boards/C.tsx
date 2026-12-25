import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {filmFonts} from '../../../../src/engine/fonts';
import type {Look} from '../../../../src/engine/look';
import {ease, lerp, rand, ramp} from '../../../../src/engine/motion';
import {outline} from '../../../../src/engine/shapes';
import type {Point} from '../../../../src/engine/stretch';
import fonts from '../../fonts.json';
import {JONAS, MAYA, RACE} from './crew';

// Direction C, three flags (our own taste, explore/signal.md). In the code of signals V is "I require assistance", C is "Yes" and P is
// "All persons report aboard". One flag the size of a house turns from each into the next, over the evening harbour, and the product is its cloth.

const F = filmFonts('halyard', fonts);

export const LOOK: Look = {
  grounds: ['#0A1A33', '#04101F'],
  surface: '#F3EFE4',
  ink: '#F3EFE4',
  soft: '#8FA3C4',
  accent: '#D9232E',
  line: '#C9D2E0',
  rule: 5,
  corner: 0,
  voice: F.flag,
  weight: 500,
  size: 54,
  detail: F.detail,
  inks: {red: '#D9232E', blue: '#14489E', white: '#F3EFE4', night: '#0A1326', lamp: '#FFC66B', dusk: '#1D3A63'},
};
const INK = LOOK.inks as Record<string, string>;

const Txt: React.FC<{x: number; y: number; s: number; c?: string; w?: number; end?: boolean; mid?: boolean; children: React.ReactNode}> = ({x, y, s, c = LOOK.ink, w = 500, end, mid, children}) => (
  <text x={x} y={y} textAnchor={mid ? 'middle' : end ? 'end' : 'start'} style={{fontFamily: LOOK.voice, fontSize: s, fontWeight: w, fill: c, letterSpacing: s > 60 ? '-0.025em' : '0'}}>
    {children}
  </text>
);

// ---- the place: evening over the harbour, the far shore and its lamps, the water

const LAMPS = Array.from({length: 46}, (_, i) => ({x: 20 + i * 42 + 30 * rand(i + 3), up: 4 + 30 * rand(i + 57) * rand(i + 91), r: 1.6 + 2.2 * rand(i + 13)}));
const Harbour: React.FC<{f: number; horizon: number; mirror: {x: number; w: number; inks: readonly string[]}}> = ({f, horizon, mirror}) => (
  <g>
    <linearGradient id="sky" x1={0} y1={0} x2={0} y2={1}>
      <stop offset={0} stopColor={LOOK.grounds[0]} />
      <stop offset={1} stopColor={INK.dusk} />
    </linearGradient>
    <rect width={1920} height={horizon} fill="url(#sky)" />
    <rect y={horizon} width={1920} height={1080 - horizon} fill={LOOK.grounds[1]} />
    {/* the far shore: roofs, the church, masts of the boats that are in */}
    <path d={`M0 ${horizon}V${horizon - 26}H90L130 ${horizon - 52}L170 ${horizon - 26}H330L350 ${horizon - 44}H420V${horizon - 30}H610L628 ${horizon - 92}L646 ${horizon - 30}H830L880 ${horizon - 50}L930 ${horizon - 22}H1240L1290 ${horizon - 48}H1360L1400 ${horizon - 20}H1680L1730 ${horizon - 40}L1800 ${horizon - 24}H1920V${horizon}Z`} fill={INK.night} />
    {Array.from({length: 22}, (_, i) => {
      const x = 1240 + i * 30 + 14 * rand(i + 5);
      return <path key={i} d={`M${x} ${horizon}V${horizon - 46 - 56 * rand(i + 31)}`} stroke={INK.night} strokeWidth={2.5} />;
    })}
    {LAMPS.map((l, i) => (
      <g key={i} fill={INK.lamp}>
        <circle cx={l.x} cy={horizon - l.up} r={l.r} />
        {Array.from({length: 6}, (_, k) => {
          const wide = (3 + 9 * rand(i * 7 + k)) * (1 - k / 9);
          return <rect key={k} x={l.x - wide / 2 + 3 * Math.sin(f / 6 + i + k)} y={horizon + 6 + k * (7 + 5 * rand(i))} width={wide} height={2.2} opacity={0.7 - k * 0.1} />;
        })}
      </g>
    ))}
    {/* the water: broken lines, longer and further apart as they come nearer; under the flag they take its colours */}
    {Array.from({length: 520}, (_, i) => {
      const depth = rand(i + 700) ** 1.4;
      const y = horizon + 5 + depth * (1075 - horizon);
      const long = 12 + 90 * depth * (0.4 + rand(i + 900));
      const x = ((rand(i + 800) * 2100 + f * (0.4 + depth * 2)) % 2100) - 90;
      const under = x > mirror.x && x < mirror.x + mirror.w && rand(i + 40) > 0.45;
      const ink = under ? mirror.inks[Math.floor(Math.abs((x - mirror.x) / mirror.w + 0.06 * Math.sin(y / 9)) * 8.99) % mirror.inks.length] : LOOK.line;
      return <rect key={i} x={x} y={y} width={long} height={1.4 + 3 * depth} fill={ink} opacity={under ? 0.55 : 0.1 + 0.12 * rand(i + 60)} />;
    })}
  </g>
);

// ---- the cloth

type Cloth = {x: number; y: number; w: number; h: number; /** how far the free end flies up and down */ amp: number; /** where the wave is */ ph: number};
const WAVES = 1.15;
const at = (c: Cloth, u: number, v: number): Point => {
  const loose = 0.16 + 0.84 * u;
  const wave = Math.sin((u * WAVES - c.ph + v * 0.09) * Math.PI * 2);
  return [c.x + u * c.w + c.amp * 0.35 * loose * Math.cos((u * WAVES - c.ph + v * 0.22) * Math.PI * 2), c.y + v * c.h + c.amp * loose * wave + 0.05 * c.h * u * u];
};
/** A four-cornered piece of the flag, each edge followed along the cloth. */
const piece = (c: Cloth, corners: readonly Point[]) =>
  outline(corners.flatMap(([u0, v0], i) => {
    const [u1, v1] = corners[(i + 1) % corners.length];
    return Array.from({length: 30}, (_, k) => at(c, lerp(u0, u1, k / 30), lerp(v0, v1, k / 30)));
  }));
const box = (c: Cloth, u0: number, v0: number, u1: number, v1: number) => piece(c, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
/** the middle of a level stripe, as a path words can run on */
const lie = (c: Cloth, v: number) => outline(Array.from({length: 61}, (_, k) => at(c, k / 60, v)), false);

/** Where the white square of P lies on the cloth. */
const SQUARE = {u0: 0.27, u1: 0.73, v0: 0.19, v1: 0.81};

/** `p` is which flag: 0 is V, 1 is C, 2 is P, and everything between is the same cloth on its way. */
const Flag: React.FC<{c: Cloth; p: number; children?: React.ReactNode}> = ({c, p, children}) => {
  const id = React.useId().replace(/\W/g, '');
  const toC = Math.min(1, p);
  const toP = Math.max(0, p - 1);
  const whole = box(c, 0, 0, 1, 1);
  // the two arms of the cross lie down into the one red stripe of C, and the stripe thins away
  const half = lerp(0.115, 0.1, toC) * (1 - toP);
  const arms = [[lerp(0, 0.5, toC), lerp(1, 0.5, toC)], [lerp(1, 0.5, toC), lerp(0, 0.5, toC)]];
  const white = {u0: lerp(0, SQUARE.u0, toP), u1: lerp(1, SQUARE.u1, toP), v0: lerp(0.2 * toC, SQUARE.v0, toP), v1: lerp(1 - 0.2 * toC, SQUARE.v1, toP)};
  const shade = Array.from({length: 49}, (_, i) => Math.cos(((i / 48) * WAVES - c.ph) * Math.PI * 2) * (0.2 + 0.8 * (i / 48)));
  const hem = (v: number) => <path key={v} d={lie(c, v)} fill="none" stroke={INK.night} strokeOpacity={0.3} strokeWidth={2} strokeDasharray="9 7" />;
  return (
    <g>
      <clipPath id={`${id}flag`}><path d={whole} /></clipPath>
      <clipPath id={`${id}white`}><path d={box(c, white.u0, 0, white.u1, 1)} /></clipPath>
      <path d={whole} transform="translate(26 34)" fill={INK.night} opacity={0.5} style={{filter: 'blur(18px)'}} />
      <g clipPath={`url(#${id}flag)`}>
        <path d={whole} fill={INK.blue} />
        <path d={box(c, white.u0, white.v0, white.u1, white.v1)} fill={INK.white} />
        {half > 0.001 && (
          <g clipPath={`url(#${id}white)`}>
            {arms.map(([a, b], i) => <path key={i} d={piece(c, [[0, a - half], [1, b - half], [1, b + half], [0, a + half]])} fill={INK.red} />)}
          </g>
        )}
        {toC > 0.99 && toP < 0.01 && [0.2, 0.4, 0.6, 0.8].map((v) => hem(v))}
        {[0.028, 0.972].map((v) => hem(v))}
        {children}
        {/* the folds: light on the side of each wave that faces the west */}
        {[0, 1].map((dark) => (
          <React.Fragment key={dark}>
            <linearGradient id={`${id}fold${dark}`} gradientUnits="userSpaceOnUse" x1={c.x} y1={0} x2={c.x + c.w} y2={0}>
              {shade.map((s, i) => <stop key={i} offset={i / 48} stopColor={dark ? '#000814' : '#FFFFFF'} stopOpacity={Math.max(0, dark ? -s : s) * (dark ? 0.46 : 0.2) * Math.min(1, c.amp / 30)} />)}
            </linearGradient>
            <rect x={c.x - 100} y={c.y - 120} width={c.w + 200} height={c.h + 260} fill={`url(#${id}fold${dark})`} />
          </React.Fragment>
        ))}
      </g>
      {/* the hoist: a tape, two clips and the halyard it flies on */}
      <path d={`M${c.x - 16} -20V1100`} stroke={LOOK.line} strokeWidth={LOOK.rule} />
      <path d={`M${c.x - 16} -20V1100`} stroke={INK.red} strokeWidth={LOOK.rule} strokeDasharray="8 30" />
      <path d={box(c, -0.014, -0.005, 0.008, 1.005)} fill={INK.white} />
      {[0.03, 0.97].map((v) => <circle key={v} cx={c.x - 14} cy={at(c, 0, v)[1]} r={14} fill="none" stroke={LOOK.line} strokeWidth={7} />)}
    </g>
  );
};

/** Words that lie along a level stripe and ride its folds. `x` is in px from the hoist. */
const OnCloth: React.FC<{c: Cloth; v: number; id: string; words: readonly (readonly [number, string, number, string, ('end' | 'start')?])[]}> = ({c, v, id, words}) => (
  <g>
    <path id={id} d={lie(c, v)} fill="none" />
    {words.map(([x, text, size, ink, anchor]) => (
      <text key={text} dy={size * 0.34} textAnchor={anchor ?? 'start'} style={{fontFamily: LOOK.voice, fontSize: size, fontWeight: 500, fill: ink}}>
        <textPath href={`#${id}`} startOffset={x}>{text}</textPath>
      </text>
    ))}
  </g>
);

/** The crew on the five stripes of C, one person or one fact to a stripe. `come(i)` is how far stripe i's words have run out from the hoist. */
const Rows: React.FC<{c: Cloth; come: (i: number) => number}> = ({c, come}) => {
  const id = React.useId().replace(/\W/g, '');
  const rows = [
    [INK.white, `${RACE.date}, start ${RACE.start}`, '', `${RACE.boat}, ${RACE.size}`],
    [LOOK.grounds[0], MAYA.who, `${MAYA.job}, ${MAYA.races}`, 'Yes'],
    [INK.white, JONAS.who, `${JONAS.job}, ${JONAS.races}`, 'Yes'],
    [LOOK.grounds[0], 'You', 'Helm, the boat is yours', 'Yes'],
    [INK.white, `${RACE.be}, ${RACE.berth}`, '', 'Be there'],
  ];
  return (
    <g>
      {rows.map(([ink, a, b, d], i) => {
        const p = come(i);
        if (p <= 0) return null;
        const slide = lerp(-c.w, 0, p);
        return <OnCloth key={a} c={c} v={0.1 + i * 0.2} id={`${id}r${i}`} words={[[slide + 70, a, i % 4 ? 72 : 52, ink], ...(b ? [[slide + 650, b, 46, ink] as const] : []), [slide + c.w - 70, d, i % 4 ? 80 : 52, ink, 'end']]} />;
      })}
    </g>
  );
};

/** The plan, sewn into the white square of P. */
const Plan: React.FC<{c: Cloth; here: number}> = ({c, here}) => {
  const id = React.useId().replace(/\W/g, '');
  const mid = 0.5 * c.w;
  const lines = [
    {v: 0.265, text: RACE.date, size: 44},
    {v: 0.405, text: RACE.be, size: 170},
    {v: 0.545, text: RACE.berth, size: 46},
    {v: 0.655, text: `You, ${MAYA.who.split(' ')[0]}, ${JONAS.who.split(' ')[0]}`, size: 38},
    {v: 0.735, text: 'Gloves, a warm layer, lunch', size: 34},
  ];
  return (
    <g>
      {lines.map((l, i) => (
        <g key={l.text} transform={`translate(0 ${lerp(40, 0, ramp(here, i * 0.1, 0.6 + i * 0.1))})`} opacity={ramp(here, i * 0.1, 0.4 + i * 0.1)}>
          <OnCloth c={c} v={l.v} id={`${id}p${i}`} words={[[mid - measure(l.text, l.size) / 2, l.text, l.size, LOOK.grounds[0]]]} />
        </g>
      ))}
    </g>
  );
};
/** near enough for centring a short line on a curve, where textAnchor middle is not kept by every renderer */
const measure = (text: string, size: number) => text.length * size * 0.5;

/** A meaning, on the water under the flag: the letter and what it says in the code. */
const Meaning: React.FC<{y: number; flag: string; says: string}> = ({y, flag, says}) => (
  <Txt x={1824} y={y} s={34} c={LOOK.soft} end>{`Flag ${flag}: ${says}`}</Txt>
);

const MIRROR = {v: [INK.white, INK.red, INK.white], c: [INK.blue, INK.white, INK.red]};

export const Key: React.FC = () => {
  const c: Cloth = {x: 196, y: 92, w: 1100, h: 700, amp: 46, ph: 0.12};
  return (
    <AbsoluteFill style={{background: LOOK.grounds[0]}}>
      <svg width={1920} height={1080}>
        <Harbour f={0} horizon={880} mirror={{x: c.x, w: c.w, inks: MIRROR.v}} />
        <Flag c={c} p={0} />
        <Txt x={1824} y={640} s={136} end>Two</Txt>
        <Txt x={1824} y={766} s={136} end>short.</Txt>
        <Meaning y={1010} flag="V" says="I require assistance." />
      </svg>
    </AbsoluteFill>
  );
};

export const Use: React.FC = () => {
  const c: Cloth = {x: 150, y: 56, w: 1660, h: 830, amp: 17, ph: 0.3};
  return (
    <AbsoluteFill style={{background: LOOK.grounds[0]}}>
      <svg width={1920} height={1080}>
        <Harbour f={20} horizon={948} mirror={{x: c.x, w: c.w, inks: MIRROR.c}} />
        <Flag c={c} p={1}>
          <Rows c={c} come={() => 1} />
        </Flag>
        <Meaning y={1040} flag="C" says="Yes." />
      </svg>
    </AbsoluteFill>
  );
};

// ---- the move: V flies, is pulled into C and fills with the people who said yes, and closes into P with the plan in its square

/** Frame numbers of the move. */
const E = {c: [14, 34], rows: 26, clear: [54, 62], p: [56, 76], plan: [70, 90]} as const;
export const frames = 108;

const Moving: React.FC = () => {
  const f = useCurrentFrame();
  const p = ramp(f, E.c[0], E.c[1], ease.inOut) + ramp(f, E.p[0], E.p[1], ease.inOut);
  // the wind drops while there is something to read, and the pull of each change sends one crack down the cloth
  const amp = 46 - 26 * ramp(f, E.c[0], E.c[1], ease.inOut) + 20 * Math.exp(-(((f - E.p[0] - 4) / 6) ** 2));
  const near = ramp(f, E.c[0], E.c[1], ease.inOut) - ramp(f, E.p[0], E.p[1], ease.inOut);
  const c: Cloth = {x: lerp(196, 150, near), y: lerp(92, 56, near), w: lerp(1100, 1660, near), h: lerp(700, 830, near), amp, ph: 0.12 + f / 34};
  const short = ramp(f, E.c[0] - 2, E.c[0] + 10, ease.leave);
  const leave = ramp(f, E.clear[0], E.clear[1], ease.leave);
  const full = ramp(f, E.p[1] - 6, E.p[1] + 8, ease.out);
  return (
    <AbsoluteFill style={{background: LOOK.grounds[0]}}>
      <svg width={1920} height={1080}>
        <Harbour f={f} horizon={lerp(880, 948, near)} mirror={{x: c.x, w: c.w, inks: p < 0.5 ? MIRROR.v : MIRROR.c}} />
        {short < 1 && (
          <g transform={`translate(${620 * short} 0)`}>
            <Txt x={1824} y={640} s={136} end>Two</Txt>
            <Txt x={1824} y={766} s={136} end>short.</Txt>
          </g>
        )}
        <Flag c={c} p={p}>
          {f >= E.rows && leave < 1 && <Rows c={c} come={(i) => ramp(f, E.rows + i * 3, E.rows + 12 + i * 3, ease.out) - ramp(f, E.clear[0] + i, E.clear[1] + i, ease.leave)} />}
          {f >= E.plan[0] && <Plan c={c} here={ramp(f, E.plan[0], E.plan[1], ease.inOut)} />}
        </Flag>
        {full > 0 && (
          <g transform={`translate(${lerp(620, 0, full)} 0)`}>
            <Txt x={1824} y={640} s={136} end>Full</Txt>
            <Txt x={1824} y={766} s={136} end>boat.</Txt>
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
export const Move: React.FC = () => <Moving />;
