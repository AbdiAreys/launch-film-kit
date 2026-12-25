// Halyard: one stretch of water and one camera. Boats sail on it, screens lie in it, and words are combed into it.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {clamp01, ease, lerp, ramp} from '../../src/engine/motion';
import {type Brushed, useBrushed} from '../../src/engine/Nap';
import {glide} from '../../src/engine/place';
import {useWidths} from '../../src/engine/measure';
import {curved} from '../../src/engine/stroke';
import type {Point} from '../../src/engine/stretch';
import {fontOf} from '../../src/engine/type';
import {Boat, Flag} from './Boat';
import {aboard, PLACES, type Placing, tern, wakeOf} from './boat-math';
import {ADDRESS, INK, LINE, LOOK, Mix, MORNING, NAME, PRICE, say, WORDS} from './product';
import {BUTTON, Crew, Harbour, PANEL, Person, Plan, PLAN, rowY, Txt} from './Screens';
import {type Box, type Combed, type Eye, Sea, type Wake} from './Sea';
import {JONAS, knotMark, MAYA} from './slate/crew';
import {CAM, LONG, type ShotId, T, TIMING} from './timing';

const at = (s: ShotId, n: number) => T[s].from + n;
const E = {open: T.open.events, ask: T.ask.events, come: T.come.events, aboard: T.aboard.events, plan: T.plan.events, go: T.go.events, close: T.close.events};
const LIFT = at('come', E.come.lift);

// ---- the camera: where it is at each frame of CAM

const SEEN: readonly (readonly [number, number, number])[] = [
  [850, 370, 2.3], [830, 400, 1.55], [552, 594, 1], [600, 625, 1.04],
  [1750, 1000, 0.86], [2360, 1390, 1], [2420, 1240, 1.2], [2270, 1330, 1.45], [2440, 1600, 1.28], [2430, 1600, 1.2],
  [2150, 1290, 1.06], [1650, 960, 0.86], [850, 450, 1.08], [630, 300, 1.28],
  [610, 320, 1.24], [540, 455, 1], [520, 480, 1],
  [600, 690, 1], [600, 700, 1.05], [600, 650, 0.98],
  [650, -250, 0.64], [1300, 240, 0.68], [1450, 630, 0.7], [1450, 630, 0.73],
];
const KEYS = CAM.map((f, i) => [f, SEEN[i][0], SEEN[i][1], Math.log(SEEN[i][2])]);
const eyeAt = (f: number): Eye => {
  const [x, y, z] = glide(f, KEYS);
  return {x, y, zoom: Math.exp(z)};
};

// ---- the two who crew: two rows of the screen, then two dinghies

const HULL = curved([[130, 0], [80, -38], [10, -58], [-70, -58], [-122, -44], [-126, 0], [-122, 44], [-70, 58], [10, 58], [80, 38], [130, 0]], 6);
const CREW = [
  {s: MAYA, row: 0, start: 4, end: [450, -135] as Point, side: 1, place: PLACES.trim, c1: [-60, -330] as Point, c2: [420, 60] as Point},
  {s: JONAS, row: 1, start: 10, end: [-455, -150] as Point, side: -1, place: PLACES.bow, c1: [-300, 120] as Point, c2: [200, 500] as Point},
];
const bez = (a: number, b: number, c: number, d: number, t: number) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
/** Where a dinghy is at frame f: from its row to its own side of the boat and clear of the flag (`end` is from the boat, in the world), and after its sailor has stepped over it drops away astern. */
const dinghyAt = (i: number, f: number): Point => {
  const c = CREW[i];
  const from: Point = [PANEL.x + PANEL.w / 2, rowY(c.row) + 42];
  const boat = tern(f);
  const gone = Math.max(0, f - at('aboard', i ? E.aboard.jonas : E.aboard.maya) - LONG.hop);
  const away = Math.min(1, gone / 40) * gone * 3;
  const to: Point = [boat.x + c.end[0] + c.side * away, boat.y + c.end[1] - away * 0.35];
  const t = ramp(f, LIFT + c.start, at('come', E.come.near) + c.start, ease.inOut);
  return [
    bez(from[0], from[0] + c.c1[0], to[0] + c.c2[0], to[0], t),
    bez(from[1], from[1] + c.c1[1], to[1] + c.c2[1], to[1], t),
  ];
};
const headOf = (i: number, f: number) => {
  const [ax, ay] = dinghyAt(i, f - 2);
  const [bx, by] = dinghyAt(i, f + 2);
  const boat = tern(f).head;
  const run = Math.hypot(bx - ax, by - ay);
  const way = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
  const turn = (a: number, b: number, t: number) => a + ((((b - a) % 360) + 540) % 360 - 180) * t;
  return turn(boat, way, clamp01((run - 6) / 24));
};
/** Where a name tag stands, and how much of it is there. No oar reaches 200 from the middle of its dinghy, so a tag stands further off:
 * below, except that Maya's is above while the two boats are still close, one over the other. */
const tagAt = (i: number, f: number): {x: number; y: number; on: number} => {
  const [x, y] = dinghyAt(i, f);
  if (i) return {x, y: y + 260, on: 1};
  const [ox, oy] = dinghyAt(1, f);
  const apart = Math.hypot(x - ox, y - oy) - 540;
  // Her tag waits until her boat has passed the big Yes, and sits a little right, off Tern's stern.
  const clear = clamp01((f - at('come', E.come.yesMaya) - LONG.mayaTag) / 6);
  return {x: x + 45, y: apart > 0 ? y + 260 : y - 225, on: clear * clamp01(Math.abs(apart) / 60)};
};

const Dinghy: React.FC<{i: number; f: number}> = ({i, f}) => {
  const c = CREW[i];
  const t = ramp(f, LIFT + c.start - 4, LIFT + c.start - 4 + LONG.morph, ease.inOut);
  const [x, y] = dinghyAt(i, f);
  const yes = ramp(f, at('come', i ? E.come.yesJonas : E.come.yesMaya), at('come', i ? E.come.yesJonas : E.come.yesMaya) + LONG.yes, ease.inOut);
  const way = headOf(i, f);
  // the row is level; its two ends become a stern and a bow that points where it goes
  const head = (180 + ((((way - 180) % 360) + 540) % 360 - 180)) * t + (1 - t) * 180;
  const pts = HULL.map(([hx, hy]) => {
    const a = Math.atan2(hy / 58, hx / 126);
    const k = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
    return `${lerp((PANEL.w / 2) * (Math.cos(a) / k), hx, t).toFixed(1)} ${lerp(40 * (Math.sin(a) / k), hy, t).toFixed(1)}`;
  });
  const hop = at('aboard', i ? E.aboard.jonas : E.aboard.maya);
  const gone = f >= hop;
  const stroke = Math.sin(f / 4.5 + i * 2) * 26 * t;
  const {x: lx, y: ly, on} = tagAt(i, f);
  const rowLeft = PANEL.x;
  return (
    <g>
      <g transform={`translate(${x} ${y}) rotate(${head})`}>
        {t > 0.6 && [-1, 1].map((side) => (
          <g key={side} transform={`translate(-6 ${side * 52}) rotate(${side * (stroke - 8)})`} opacity={ramp(t, 0.6, 1)}>
            <line x1={0} y1={0} x2={0} y2={side * 92} stroke={INK.deck} strokeWidth={8} strokeLinecap="round" />
            <path d={`M0 ${side * 82}l-14 ${side * 16}v${side * 34}h28v${side * -34}Z`} fill={INK.deck} />
          </g>
        ))}
        <path d={`M${pts.join('L')}Z`} transform={`translate(${12 * t} ${18 * t})`} fill={INK.shade} opacity={0.5 * t} />
        <path d={`M${pts.join('L')}Z`} fill={t < 0.5 ? '#10303F' : INK.hull} stroke={t < 0.5 ? LOOK.accent : INK.hull} strokeWidth={lerp(3, 8, t)} strokeLinejoin="round" />
        {t > 0.5 && (
          <g opacity={ramp(t, 0.5, 0.9)}>
            <path d={`M${HULL.map(([hx, hy]) => `${hx * 0.84} ${hy * 0.78}`).join('L')}Z`} fill="#1C333F" />
            {[-66, 0, 58].map((tx) => <rect key={tx} x={tx - 9} y={-44} width={18} height={88} rx={4} fill={INK.deck} />)}
          </g>
        )}
      </g>
      {/* what the row said besides goes out as its ends close */}
      {t < 0.4 && (
        <g opacity={1 - ramp(t, 0, 0.4)}>
          <Txt x={rowLeft + 116} y={rowY(c.row) + 70} s={26} c={LOOK.soft} w={400}>{`${c.s.races}, ${c.s.away} away`}</Txt>
          <rect x={rowLeft + 704} y={rowY(c.row) + 32} width={420 * (c.row ? 0.9 : 1)} height={20} fill={LOOK.ink} />
        </g>
      )}
      {!gone && <Person x={lerp(rowLeft + 68, x, t)} y={lerp(rowY(c.row) + 42, y, t)} r={lerp(30, 46, t)} who={c.s.mark} yes={lerp(1, yes, ramp(t, 0, 0.3))} />}
      {f < hop + 6 && (
        <g opacity={lerp(1, on, t)}>
          <Txt x={lerp(rowLeft + 116, lx - 120, t)} y={lerp(rowY(c.row) + 38, ly, t)} s={lerp(34, 46, t)}>{c.s.who.split(' ')[0]}</Txt>
          <Txt x={lerp(rowLeft + 472, lx + 34, t)} y={lerp(rowY(c.row) + 52, ly, t)} s={lerp(30, 36, t)} c={yes > 0.5 ? LOOK.accent : LOOK.soft}>{c.s.job}</Txt>
        </g>
      )}
    </g>
  );
};

/** A place on Tern: dashed with its job while nobody has it, then the person who stepped over from their dinghy. */
const Place: React.FC<{f: number; boat: Placing; i: number}> = ({f, boat, i}) => {
  const c = CREW[i];
  const came = i ? at('open', E.open.bow) : at('open', E.open.trim);
  const hop = at('aboard', i ? E.aboard.jonas : E.aboard.maya);
  const [px, py] = aboard(boat, c.place);
  const t = ramp(f, hop, hop + LONG.hop, ease.inOut);
  const [dx, dy] = dinghyAt(i, f);
  const show = ramp(f, came, came + 14);
  return (
    <g>
      {t < 1 && show > 0 && (
        <g transform={`translate(${px} ${py}) rotate(${(1 - show) * -90})`}>
          <circle r={48 * show} fill={LOOK.surface} opacity={0.82} />
          <circle r={48 * show} fill="none" stroke={LOOK.ink} strokeWidth={3.5} strokeDasharray="12 10" />
          <Txt x={0} y={10} s={30} mid>{c.s.job}</Txt>
        </g>
      )}
      {f >= hop && <Person x={lerp(dx, px, t)} y={lerp(dy, py, t) - Math.sin(Math.PI * t) * 60} r={lerp(46, 44, t) * (1 + 0.3 * Math.sin(Math.PI * t))} who={c.s.mark} yes={1} />}
    </g>
  );
};

// ---- the words in the water

type Line = {text: string; size: number; x: number; y: number; mid?: boolean; come: (f: number) => number; go: (f: number) => number; yes?: boolean};
const never = () => 0;
const comb = (from: number, long: number = LONG.comb) => (f: number) => ramp(f, from, from + long, ease.sway);
const NAME_AT = {x: 800, size: 500};
/** `x` is the left edge, or the middle with `mid`; `y` is the baseline. The order is fixed. */
const LINES: readonly Line[] = [
  {text: WORDS.thursday, size: 190, x: -308, y: 734, come: comb(at('open', E.open.thursday)), go: comb(at('ask', 20), 20)},
  {text: WORDS.short, size: 280, x: -308, y: 992, come: comb(at('open', E.open.short)), go: comb(at('ask', 24), 20)},
  // one Yes, written for the first of them; the second answers with their ring and their disc
  {text: WORDS.yes, size: 250, x: 1450, y: 1030, yes: true, come: comb(at('come', E.come.yesMaya), LONG.yes), go: comb(at('come', E.come.yesMaya) + LONG.combOut)},
  {text: WORDS.full, size: 300, x: -130, y: 800, come: comb(at('aboard', E.aboard.full)), go: comb(T.plan.from - 4, 16)},
  // the wake writes it: a letter is there as far as the stern has passed
  {text: NAME, size: NAME_AT.size, x: NAME_AT.x, y: 540, come: (f) => (f < T.close.from ? 0 : clamp01((tern(f).x - 308 - NAME_AT.x) / 1600)), go: never},
  {text: LINE, size: 190, x: 1450, y: 840, mid: true, come: comb(at('close', E.close.line)), go: never},
];
const fontFor = (l: Line) => fontOf(say(l.size));

const useCombed = (f: number): Combed[] => {
  const widths = useWidths(LINES.map((l) => ({text: l.text, font: fontFor(l), spacing: -0.02 * l.size})));
  const boxes: Box[] = LINES.map((l, i) => {
    const w = widths ? Math.ceil(widths[i]) + 20 : 10;
    return {x: l.x - (l.mid ? w / 2 : 10), y: l.y - l.size, w, h: Math.ceil(l.size * 1.3)};
  });
  const brushed = (i: number): Brushed[] => [{text: LINES[i].text, style: say(LINES[i].size), x: 10, y: LINES[i].size}];
  // six lines, always the same six, so the hooks keep their order
  const fields = [
    useBrushed(brushed(0), boxes[0].w, boxes[0].h),
    useBrushed(brushed(1), boxes[1].w, boxes[1].h),
    useBrushed(brushed(2), boxes[2].w, boxes[2].h),
    useBrushed(brushed(3), boxes[3].w, boxes[3].h),
    useBrushed(brushed(4), boxes[4].w, boxes[4].h),
    useBrushed(brushed(5), boxes[5].w, boxes[5].h),
  ];
  return widths
    ? LINES.map((l, i) => ({box: boxes[i], come: l.come(f), go: l.go(f), yes: l.yes, hit: (x: number, y: number) => fields[i](x - boxes[i].x, y - boxes[i].y, 0)}))
    : [];
};

// ---- the world

const grow = (b: Box, p: number): Box => ({...b, h: b.h * p});
const World: React.FC = () => {
  const f = useCurrentFrame();
  const eye = eyeAt(f);
  const boat = tern(f);
  const words = useCombed(f);

  // the crew screen comes up out of the water, and after the press it goes down to the two rows that are chosen
  const g = f - T.ask.from;
  const up = ramp(g, E.ask.surface, E.ask.surface + LONG.surface, ease.inOut);
  const sink = ramp(g, LONG.sink[0], LONG.sink[1], ease.inOut);
  const top = lerp(PANEL.y, rowY(0), sink);
  const bottom = lerp(PANEL.y + PANEL.h * up, rowY(2), sink);
  const panel: Box | null = up > 0.02 && f < LIFT ? {x: PANEL.x, y: top, w: PANEL.w, h: bottom - top} : null;

  const p = f - T.plan.from;
  const planUp = ramp(p, E.plan.surface, E.plan.surface + 22, ease.inOut) * (1 - ramp(f, LONG.planSink, LONG.planSink + 20, ease.inOut));
  const plan = planUp > 0.02 ? grow(PLAN, planUp) : null;

  const crewOut = f >= LIFT && f < T.plan.from + 12;
  const labels: Box[] = crewOut
    ? [0, 1].filter((i) => f > LIFT + LONG.morph && f < at('aboard', i ? E.aboard.jonas : E.aboard.maya) + 6).map((i) => {
        const {x, y, on} = tagAt(i, f);
        return {x: x - 140, y: y - 42, w: 290, h: 56 * on};
      })
    : [];
  const calm = [panel, plan, ...labels].filter((b): b is Box => !!b && b.h > 8);

  const wakes: Wake[] = [{pts: wakeOf(f), wide: 56, grow: lerp(120, 70, ramp(f, 660, 720)), strong: 1}];
  if (crewOut) {
    for (const i of [0, 1]) {
      const run = dinghyAt(i, f);
      if (f > LIFT + 16 && Math.hypot(run[0] - dinghyAt(i, f - 3)[0], run[1] - dinghyAt(i, f - 3)[1]) > 2) {
        wakes.push({pts: Array.from({length: 14}, (_, k) => dinghyAt(i, f - k * 3)), wide: 46, grow: 60, strong: 0.9});
      }
    }
  }

  // the rings: one from the button when it is pressed, one from each yes, one from the boat when it is full
  const rings = [
    {from: at('ask', E.ask.press), at: [BUTTON.x + BUTTON.w / 2, BUTTON.y + BUTTON.h / 2] as Point},
    {from: at('come', E.come.yesMaya), at: dinghyAt(0, at('come', E.come.yesMaya))},
    {from: at('come', E.come.yesJonas), at: dinghyAt(1, at('come', E.come.yesJonas))},
    {from: at('aboard', E.aboard.full), at: [boat.x, boat.y] as Point},
  ]
    .filter((r) => f > r.from && f < r.from + 45)
    .map((r) => ({at: r.at, r: 40 + (f - r.from) * 30, wide: 34 * (1 - (f - r.from) / 45)}));

  const dawn = ramp(f, at('plan', E.plan.dawn), at('plan', E.plan.dawn) + LONG.dawn, ease.inOut);
  const front = dawn <= 0 ? null : dawn >= 1 ? -1e9 : lerp(eye.x + 1400 / eye.zoom, eye.x - 1400 / eye.zoom, dawn);

  const sails = ramp(f, at('go', E.go.sails), at('go', E.go.sails) + LONG.sails, ease.inOut);
  const hauled = ramp(f, at('open', E.open.flag), at('open', E.open.flag) + LONG.flag, ease.inOut);
  const yesFlag = ramp(f, at('aboard', E.aboard.flag), at('aboard', E.aboard.flag) + 30, ease.inOut);

  const knot = ramp(f, at('go', E.go.knot), at('go', E.go.knot) + 18, ease.inOut);

  return (
    <AbsoluteFill style={{background: LOOK.grounds[1]}}>
      <Sea f={f} eye={eye} was={eyeAt(f - 1)} words={words} wakes={wakes} calm={calm} shy={plan} rings={rings} front={front} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${960 - eye.x * eye.zoom} ${540 - eye.y * eye.zoom}) scale(${eye.zoom})`}>
          {f > LONG.planSink && <Harbour f={f} />}
          {panel && (
            <g>
              <clipPath id="panel"><rect x={panel.x} y={panel.y} width={panel.w} height={panel.h} rx={LOOK.corner} /></clipPath>
              <g clipPath="url(#panel)">
                <Crew g={g} wind={E.ask.wind} rows={E.ask.rows} maya={E.ask.maya} jonas={E.ask.jonas} pressAt={E.ask.press} lifted={f >= LIFT} />
              </g>
            </g>
          )}
          <Boat at={boat} sails={sails} />
          {crewOut && <Dinghy i={0} f={f} />}
          {crewOut && <Dinghy i={1} f={f} />}
          <Person x={aboard(boat, PLACES.helm)[0]} y={aboard(boat, PLACES.helm)[1]} r={44} who="You" yes={1} />
          <Place f={f} boat={boat} i={0} />
          <Place f={f} boat={boat} i={1} />
          {f >= at('open', E.open.flag) && <Flag mast={aboard(boat, PLACES.mast)} up={hauled} p={yesFlag} f={f} />}
          {knot > 0 && (
            // the mark: the stopper knot in the end of the halyard, tied ahead of the name as the boat goes by
            <path d={`M${knotMark(600, 350, 130).join('L')}`} fill="none" stroke={LOOK.ink} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${knot} 1`} />
          )}
          {plan && (
            <g>
              <clipPath id="plan"><rect x={plan.x} y={plan.y} width={plan.w} height={plan.h} rx={LOOK.corner} /></clipPath>
              <g clipPath="url(#plan)">
                <Plan g={p} got={E.plan.got} dawn={E.plan.dawn} />
              </g>
            </g>
          )}
          {/* the address and under it the price: on the water itself, with a dark edge to each letter so both read on the teal */}
          {[[ADDRESS, 1030, 84, 600, 0], [PRICE, 1118, 52, 500, 6]].map(([text, y, size, w, late]) => (
            <g key={text} opacity={ramp(f, at('close', E.close.price) + Number(late), at('close', E.close.price) + Number(late) + 10)} stroke={MORNING.ground} strokeWidth={12} strokeLinejoin="round" style={{paintOrder: 'stroke'}}>
              <Txt x={1450} y={Number(y)} s={Number(size)} w={Number(w)} mid>{text}</Txt>
            </g>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** One place: nothing is its own picture, so each stretch of the timing draws nothing of its own. */
const Here: React.FC = () => null;
const shots: Record<ShotId, React.FC> = {open: Here, ask: Here, come: Here, aboard: Here, plan: Here, go: Here, close: Here};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: LOOK.grounds[1]}}>
    <World />
    <Cuts timing={TIMING} shots={shots} />
    <Mix />
  </AbsoluteFill>
);
