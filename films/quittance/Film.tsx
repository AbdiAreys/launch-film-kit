import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {assets} from '../../src/engine/assets';
import {Cuts} from '../../src/engine/Cuts';
import {clamp01, ease, knock, lerp, press, ramp, rand} from '../../src/engine/motion';
import {zoomed} from '../../src/engine/shapes';
import {type At, between, type Eye, except, type Lay, loose, reeled, type Room, rows, soft, split, woven} from '../../src/engine/lines';
import {type Moment, shutter, Threads} from '../../src/engine/Threads';
import {Line, Runs, type TypeStyle} from '../../src/engine/type';
import fonts from './fonts.json';
import {filmFonts} from '../../src/engine/fonts';
import {ADDRESS, carries, COUNT, LINE, LOST, LOST_ROW, NAME, record, ROWS, seat, TOTAL} from './ledger';
import {M, N, S, TIMING, Z} from './timing';

// 84 threads from the first frame to the last. They are payments, then a crowd, then the rules of a ledger, then a seal. Two grounds, and the second
// is the ink the key fills with. One orange thread that everything is about: it is read, stood on, drawn round the key, carried to its row, and at the
// end it goes round the other 83 and carries the name.

const {Mix} = assets('quittance');
const F = filmFonts('quittance', fonts);
const C = {plate: '#3B0719', sheet: '#CDE7F2', wine: '#5E0B2B', lost: '#FF5714'};
const ON_PLATE = ['#FFB9C6', '#F58FB6', '#A994FF'] as const;
const ON_SHEET = ['#8A0F3C', '#5A1590', '#2A27CF'] as const;
const say = (size: number, more: Partial<TypeStyle> = {}): TypeStyle => ({family: F.voice, size, weight: 500, tracking: -0.02, color: C.wine, ...more});

const [W, H] = [1920, 1080];
const FIELD: Room = {x: -140, y: -70, w: 2200, h: 1220};
/** Where the orange thread is pulled straight. The sentence stands on it at the left and stays; at the right, where the table will be, the key is drawn
 * up out of it. */
const LINE_Y = 592;
const KEY: Room = {x: 1330, y: LINE_Y - 112, w: 380, h: 112};
const SAID = 176;
const PAGE: Room = {x: -140, y: 40, w: 1950, h: 1000};
const LEFT = 660;
const RIGHT = 1810;
const rowY = (r: number) => 292 + 104 * r;
const SEAL = {x: 500, y: 520, r: 322};
const FLOOR = SEAL.y + SEAL.r;

const mix = (a: Room, b: Room, t: number): Room => ({x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t)});
/** The key, and what its ink runs out to: larger than the frame. */
const keyRoom = (f: number): Room => {
  const up = ramp(f, S.key, S.key + 11, ease.inOut) * (f < M.run ? 1 - 0.05 * press(f, M.down) : 1);
  const p = ramp(f, M.run, M.laid, ease.sway);
  return mix({...KEY, y: LINE_Y - KEY.h * up, h: KEY.h * up}, {x: -760, y: -760, w: W + 1520, h: H + 1520}, p);
};

/** The orange thread at the start: a slow wave, pulled straight by the time there is something to stand on it. */
const taut = (f: number): Lay => (_i, u) => [FIELD.x + FIELD.w * u, LINE_Y + 34 * Math.sin(u * 7 + f * 0.02) * (1 - ramp(f, N.back, N.words, ease.inOut)), 5];

/** The rest of them, on both sides of it. Every one has crossings enough of its own; none crosses the one we follow. */
const crowd = (f: number): Lay => {
  const wide = ramp(f, N.back, N.wide, ease.inOut);
  const all = split(loose({box: FIELD, n: COUNT, t: f, thick: carries, sway: 300, pace: 1.1}), {box: FIELD, n: COUNT, gap: [lerp(545, 440, wide), lerp(640, 665, wide)], calm: 0.5});
  return except(all, {[LOST]: f < S.key ? taut(f) : looped(f)});
};

/** A path through corners, by its length: `u` 0 to 1. */
const through = (pts: readonly (readonly [number, number])[]) => {
  const ends = [0];
  for (let k = 1; k < pts.length; k++) ends.push(ends[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  return (u: number) => {
    const s = clamp01(u) * ends[ends.length - 1];
    const k = Math.min(pts.length - 1, Math.max(1, ends.findIndex((e) => e >= s)));
    const t = (s - ends[k - 1]) / (ends[k] - ends[k - 1] || 1);
    return [lerp(pts[k - 1][0], pts[k][0], t), lerp(pts[k - 1][1], pts[k][1], t)] as const;
  };
};
/** The thread comes in along the line, goes once round the key and leaves along the line. A key of no height is only the line, so it opens like a lid. */
const looped = (f: number): Lay => {
  const {x, y, w, h} = keyRoom(f);
  const [r, b] = [x + w, y + h];
  const path = through([[Math.min(FIELD.x, x), LINE_Y], [x, LINE_Y], [x, b], [r, b], [r, y], [x, y], [x, b], [r, b], [r, LINE_Y], [Math.max(FIELD.x + FIELD.w, r), LINE_Y]]);
  return (_i, u) => [...path(u), 5];
};

const LOOSE_END = [598, 968] as const;
/** Where the free end of the lost thread is: hanging, in a hand, at its row. */
const endAt = (f: number) => {
  const p = ramp(f, M.grab + 3, M.join, ease.inOut);
  return [lerp(LOOSE_END[0], LEFT, p), lerp(LOOSE_END[1], rowY(LOST_ROW), p) - 60 * Math.sin(Math.PI * p)] as const;
};
const lost = (f: number): Lay => (_i, u): At => {
  const [ex, ey] = endAt(f);
  const held = 1 - ramp(f, M.grab + 3, M.join, ease.inOut);
  const run = ramp(f, M.join, M.join + 13, ease.out);
  // it has gone round the key and out of the frame: here its end comes in again, from where it always came
  const far = lerp(PAGE.x, lerp(ex, RIGHT, run), ramp(f, M.tail, M.grab - 4, ease.out));
  const x = lerp(PAGE.x, far, u);
  const t = clamp01((x - PAGE.x) / (ex - PAGE.x));
  const hang = Math.sin(Math.PI * t) * (70 * held + 10 * knock(f, M.join)) + Math.sin(t * 9 + f * 0.11) * 16 * held * t;
  return [x, lerp(840, ey, soft(t)) + hang, lerp(5, 4, run)];
};

const page = (f: number): Lay => except(rows({box: PAGE, n: COUNT, row: (i) => ({y: rowY(seat(i).row) + 2, place: seat(i).place}), meet: (LEFT - PAGE.x) / PAGE.w, thick: () => 1.15, gap: 1.7}), {[LOST]: lost(f)});

/** The threads run in from where they lay on the left and are wound on, a few frames apart. */
const winding = (f: number): Lay => {
  const onto = seal(f);
  const off = (i: number) => {
    const late = 7 * rand(i * 2.3 + 5);
    return 1 - ramp(f, Z.wind + 3 + late, Z.wound - 7 + late, ease.inOut);
  };
  return except(reeled(onto, off, (i) => [PAGE.x, PAGE.y + (PAGE.h * (i + 0.5)) / COUNT]), {[LOST]: tail(f)});
};

/** The orange thread lies down on the floor, a loop opens out of it, as the key did, and its loose end is drawn in: that is the tail of the Q. */
const tail = (f: number): Lay => {
  const r = SEAL.r * ramp(f, Z.wind + 10, Z.wound - 4, ease.inOut);
  const start = lerp(PAGE.x, SEAL.x, ramp(f, Z.wind + 14, Z.wound - 1, ease.inOut));
  const [before, round] = [SEAL.x - start, Math.PI * 2 * r];
  const whole = before + round + RIGHT - SEAL.x;
  const loop: Lay = (_i, u) => {
    const s = u * whole;
    if (s <= before) return [start + s, FLOOR, 5];
    if (s >= before + round) return [SEAL.x + s - before - round, FLOOR, 5];
    const a = Math.PI / 2 - (s - before) / r;
    return [SEAL.x + r * Math.cos(a), FLOOR - r + r * Math.sin(a), 5];
  };
  return between(lost(f), loop, () => ramp(f, Z.wind, Z.wind + 12, ease.inOut));
};

/** Every payment is one closed ring, and together they are the bowl of a Q. The orange thread goes once round them, and the name stands on its tail. */
const seal = (f: number): Lay => {
  const net = woven({x: SEAL.x, y: SEAL.y, rings: [{from: 0, to: COUNT, r: 211, swing: 100, petals: 1, shift: (f - Z.wind) * 0.02, thick: 1.25}]});
  return except(net, {[LOST]: tail(f)});
};

const layAt = (f: number): Lay => {
  if (f < M.run) return crowd(f);
  if (f < Z.wind) {
    const a = crowd(f);
    const s = keyRoom(f);
    // a thread lies down once the sheet's edge has gone over it: `deep` is how far inside it is
    const down = between(a, page(f), (i, u) => {
      const [x, y] = a(i, u);
      return soft(Math.min(x - s.x, s.x + s.w - x, y - s.y, s.y + s.h - y) / 300);
    });
    return except(down, {[LOST]: f < M.tail ? looped(f) : lost(f)});
  }
  if (f >= Z.wound) return seal(f);
  const go = ramp(f, Z.wind, Z.wind + 18, ease.inOut);
  return except(between(page(f), winding(f), () => go), {[LOST]: winding(f)});
};

/** So close that one record fills the frame. */
const NEAR = 9;
const eyeAt = (f: number): Eye => {
  const p = ramp(f, N.back, N.wide, ease.sway);
  const k = zoomed(NEAR, 1, p);
  const [x, y] = taut(f)(LOST, 0.46);
  const away = clamp01((1 / k - 1 / NEAR) / (1 - 1 / NEAR));
  return {x: lerp(x, W / 2, away), y: lerp(y, H / 2, away), k};
};

const momentAt = (f: number): Moment => ({lay: layAt(f), eye: f < N.wide ? eyeAt(f) : undefined});
/** A blurred frame. While the key runs out the orange thread is its edge, and an edge is sharp: blurred, it would glow. */
const blurred = (f: number) => {
  const edge = f >= M.run && f < M.tail;
  return shutter(f, (t) => (edge ? {lay: except(layAt(t), {[LOST]: looped(f)})} : momentAt(t)));
};

const Drawn: React.FC<{ink: readonly string[]}> = ({ink}) => {
  const f = useCurrentFrame();
  const fast = (f >= N.back + 2 && f < N.wide - 3) || (f >= M.run && f < M.laid) || (f >= Z.wind + 2 && f < Z.wound);
  return <Threads n={COUNT} lay={fast ? blurred(f) : [momentAt(f)]} ink={ink} own={{[LOST]: C.lost}} points={f < S.key ? 200 : 640} print={{of: record, family: F.voice, weight: 500, run: -f * 0.35}} />;
};

const Words: React.FC = () => <Line words={`${TOTAL} payments came in.`.split(' ')} at={N.words} stagger={3} style={say(88, {color: '#FFE3E8'})} x={SAID} y={LINE_Y - 27} align="left" enter={{how: 'mask'}} />;

const Ledger: React.FC = () => {
  const f = useCurrentFrame();
  if (f < M.run) return null;
  const found = f >= M.join + 6;
  return (
    <>
      <Runs runs={[{text: `${found ? TOTAL : TOTAL - 1}`, color: found ? C.wine : C.lost}, {text: `of ${TOTAL} matched`}]} style={say(52)} at={M.laid - 8} x={LEFT} y={128} align="left" leave={{at: Z.wind - 2, how: 'mask', frames: 9}} />
      {ROWS.map((r, i) => {
        const lostRow = i === LOST_ROW;
        // a row is written when the sheet has reached it and its threads are nearly down
        const at = Math.max(M.laid - 12, M.laid - 12 + Math.round(Math.abs(rowY(i) - (KEY.y + KEY.h / 2)) / 60));
        const y = rowY(i) - 14;
        const out = {at: M.clear, how: 'mask' as const, frames: 9};
        const text = (style: Partial<TypeStyle>) => (
          <>
            <Line words={[r.no]} at={at} style={say(46, {weight: 400, ...style})} x={LEFT} y={y} align="left" enter={{how: 'mask'}} leave={out} />
            <Line words={r.who.split(' ')} at={at + 1} stagger={0} style={say(46, style)} x={LEFT + 190} y={y} align="left" enter={{how: 'mask'}} leave={out} />
            <Line words={[r.amount]} at={at + 2} style={say(46, style)} x={RIGHT} y={y} align="right" enter={{how: 'mask'}} leave={out} />
          </>
        );
        if (!lostRow) return <React.Fragment key={r.no}>{text({})}</React.Fragment>;
        // the unpaid one is written faintly; the thread writes it in full as it runs along under it
        const run = lerp(LEFT, RIGHT + 20, ramp(f, M.join, M.join + 13, ease.out));
        return (
          <React.Fragment key={r.no}>
            <AbsoluteFill style={{clipPath: `inset(0 0 0 ${f < M.join ? 0 : run}px)`}}>{text({color: '#7FA6BA'})}</AbsoluteFill>
            {f >= M.join && <AbsoluteFill style={{clipPath: `inset(0 ${W - run}px 0 0)`}}>{text({})}</AbsoluteFill>}
          </React.Fragment>
        );
      })}
    </>
  );
};

/** What the key says. It is written twice, once on each ground, and the edge of the ink goes through the letters. */
const Key: React.FC<{color: string}> = ({color}) => <Line words={['Match', 'them']} at={S.key + 5} stagger={2} style={say(50, {color})} x={KEY.x + KEY.w / 2} y={KEY.y + 73} enter={{how: 'mask'}} leave={{at: M.run + 1, how: 'mask', frames: 7}} />;

const Named: React.FC = () => (
  <>
    <Line words={[NAME]} at={Z.name} style={say(168, {weight: 400, tracking: -0.02})} x={930} y={FLOOR - 24} align="left" enter={{how: 'mask', frames: 12}} />
    <Line words={LINE.split(' ')} at={Z.line} stagger={2} style={say(46)} x={938} y={FLOOR + 66} align="left" enter={{how: 'mask'}} />
    <Line words={[ADDRESS]} at={Z.address} style={say(46, {weight: 400, color: '#2A27CF'})} x={938} y={FLOOR + 126} align="left" enter={{how: 'mask'}} />
  </>
);

/** The ink in the key: it rises from the thread when the key goes down, and then it is as large as the key becomes. */
const inkIn = (f: number) => {
  const s = keyRoom(f);
  const h = s.h * ramp(f, M.down, M.run + 1, ease.inOut);
  const [top, right, bottom, left] = [s.y + s.h - h, W - s.x - s.w, H - s.y - s.h, s.x];
  return {shown: h > 0, covers: Math.max(top, right, bottom, left) <= 0, clip: `inset(${top}px ${right}px ${bottom}px ${left}px)`};
};

const World: React.FC = () => {
  const f = useCurrentFrame();
  const ink = inkIn(f);
  return (
    <AbsoluteFill style={{background: ink.covers ? C.sheet : C.plate}}>
      {!ink.covers && (
        <>
          <Drawn ink={ON_PLATE} />
          <Words />
          <Key color="#FFE3E8" />
        </>
      )}
      {ink.shown && (
        <AbsoluteFill style={{background: C.sheet, clipPath: ink.covers ? undefined : ink.clip}}>
          <Drawn ink={ON_SHEET} />
          <Ledger />
          <Key color={C.wine} />
          <Named />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** The person: it presses the key, takes the loose end, carries it to its row and lets go. */
const Hand: React.FC = () => {
  const f = useCurrentFrame();
  const come = ramp(f, S.comes, M.down - 3, ease.travel);
  const over = ramp(f, M.laid - 6, M.grab, ease.travel);
  const go = ramp(f, M.join + 6, M.join + 24, ease.leave);
  const [ex, ey] = endAt(f);
  let [x, y] = [lerp(1990, KEY.x + KEY.w / 2 + 120, come), lerp(860, KEY.y + 84, come) + 60 * Math.sin(Math.PI * come)];
  if (f >= M.laid - 6) [x, y] = [lerp(x, ex, over), lerp(y, ey, over)];
  x += 300 * go;
  y += 760 * go;
  if (y > H + 40 || x > W + 40) return null;
  const held = f > M.grab && f < M.join + 2 ? 0.9 : 1 - 0.1 * press(f, M.down);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <path transform={`translate(${x} ${y}) scale(${1.9 * held})`} d="M0 0 L0 25.5 L6.2 19.8 L10.4 29.6 L14.6 27.8 L10.5 18.2 L18.6 17.6 Z" fill={C.wine} stroke="#fff" strokeWidth={1.7} strokeLinejoin="round" />
    </svg>
  );
};

const Place: React.FC = () => (
  <>
    <World />
    <Hand />
  </>
);

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.plate}}>
    <Cuts timing={TIMING} shots={{}} world={Place} />
    <Mix />
  </AbsoluteFill>
);
