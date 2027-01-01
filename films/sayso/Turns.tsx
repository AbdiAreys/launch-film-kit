// The peak: the same sentence for other questions. "decides." and the hand do not move. The name, the colour of the frame and the thing that was asked about do.
import React from 'react';
import {struck} from '../../src/engine/flow';
import {lerp} from '../../src/engine/motion';
import {C, Card, DARK, H, OTHERS, PEOPLE, SITE, W, abs, label, say, type Pic, type Wide} from './kit';
import {CHIP, LINE, STAGE, SEAT, chipAt, grown, hers, lineAt, shut} from './places';
import {E} from './timing';

type Turn = {by: {name: string; color: string; on: string}; at: number; asks?: [string, string]; done: number; Thing: React.FC<{f: number; at: number; m: Wide}>};

/** A page of the site, as wide as it can be, and it runs out at the bottom. */
const Page: React.FC<{f: number; at: number; pic?: Pic; focus?: [number, number]; children: React.ReactNode}> = ({f, at, pic, focus, children}) => (
  <div style={{...abs(0, 0, W, H), transform: `scale(${grown(f, at)})`, transformOrigin: `${SEAT[0]}px ${SEAT[1]}px`}}>
    {pic ? <Card b={STAGE} name={pic} focus={focus}>{children}</Card> : <div style={{...abs(STAGE.x, STAGE.y, STAGE.w, STAGE.h), borderRadius: STAGE.r, overflow: 'hidden', background: C.black}}>{children}</div>}
  </div>
);
const Headline: Turn['Thing'] = ({f, at}) => <Page f={f} at={at} pic="town" focus={[0.47, 0.34]}><div style={{...abs(74, 4), ...say(330, C.white)}}>{SITE.headline}</div></Page>;
const Dark: Turn['Thing'] = ({f, at}) => (
  <Page f={f} at={at}>
    {SITE.headline.split(' ').map((w, i) => <div key={w} style={{...abs(74, 36 + i * 218), ...say(250, C.white)}}>{w}</div>)}
    <div style={{...abs(82, 560, 420, 124), borderRadius: 62, background: C.white, display: 'grid', placeItems: 'center', ...label(58, C.black)}}>{SITE.button}</div>
    <Card b={{x: 680, y: 60, w: 960, h: 800, r: 30}} name="dune" />
  </Page>
);
const Price: Turn['Thing'] = ({f, at}) => <Page f={f} at={at} pic="terrace" focus={[0.42, 0.45]}><div style={{...abs(64, 60), ...say(600, C.white)}}>{SITE.price}</div></Page>;
/** Round, and not square: they come out of one pile. */
const ROUND = {d: 580, gap: 40, y: 424};
const Round: Turn['Thing'] = ({f, at}) => {
  const k = struck(f + 1, at);
  return <>{(['loungers', 'snow', 'sea'] as const).map((pic, i) => <Card key={pic} b={{x: (W - ROUND.d) / 2 + (i - 1) * (ROUND.d + ROUND.gap) * k, y: ROUND.y, w: ROUND.d, h: ROUND.d, r: ROUND.d / 2}} name={pic} focus={pic === 'sea' ? [0.42, 0.6] : undefined} />)}</>;
};
/** A month. The day is under the point of the hand. */
const MONTH = {x: 284, y: 402, dx: 226, dy: 138, size: 108, first: 3, days: 31, day: 25, tries: [18, 24]};
const Day: Turn['Thing'] = ({f, at}) => {
  const day = MONTH.tries[Math.floor(f - at)] ?? MONTH.day;
  return <>{Array.from({length: MONTH.days}, (_, i) => {
    const [c, r] = [(i + MONTH.first) % 7, Math.floor((i + MONTH.first) / 7)];
    const on = i + 1 === day;
    return <div key={i} style={{...abs(MONTH.x + c * MONTH.dx - 75, MONTH.y + r * MONTH.dy - 75, 150, 150), borderRadius: 75, background: on ? OTHERS.tom.on : undefined, display: 'grid', placeItems: 'center', ...say(MONTH.size, on ? OTHERS.tom.color : OTHERS.tom.on)}}>{i + 1}</div>;
  })}</>;
};
const Button: Turn['Thing'] = ({f, at}) => <div style={{...abs(0, 0, W, H), transform: `scale(${grown(f, at)})`, transformOrigin: `${SEAT[0]}px ${SEAT[1]}px`}}><div style={{...abs(130, 434, 1660, 480), borderRadius: 240, background: C.ink, display: 'grid', placeItems: 'center', ...label(262, C.white)}}>{SITE.button}</div></div>;
/** The site as it is now that everything has been decided: her picture, and what the others said. */
const Site: Turn['Thing'] = ({f, m}) => {
  const b = hers(f, m);
  const k = shut(f);
  // the words are gone when it closes: small words are nobody's to read
  return <Card b={b} name="sea" focus={[lerp(0.05, 0.505, k), lerp(0.554, 0.66, k)]} zoom={lerp(1.25, 1, k)}>{f <= E.close && <div style={{...abs(0, 0, W, 600), transform: `scale(${b.w / W})`, transformOrigin: '0 0'}}>
    <div style={{...abs(100, 24), ...say(330, DARK)}}>{SITE.headline}</div>
    <div style={{...abs(108, 404, 460, 136), borderRadius: 68, background: DARK, display: 'grid', placeItems: 'center', ...label(64, C.white)}}>{SITE.button}</div>
    <div style={{...abs(612, 412), ...say(120, DARK)}}>{SITE.price}</div>
  </div>}</Card>;
};

const [A, D, Q] = [E.ask, E.answer, E.quick];
export const TURNS: Turn[] = [
  {by: PEOPLE.bo, at: A[0], asks: ['Which', 'headline?'], done: D[0], Thing: Headline},
  {by: PEOPLE.kit, at: A[1], asks: ['Light', 'or dark?'], done: D[1], Thing: Dark},
  {by: PEOPLE.olu, at: A[2], asks: ['How', 'much?'], done: D[2], Thing: Price},
  {by: OTHERS.ada, at: Q[0], done: Q[0], Thing: Round},
  {by: OTHERS.mia, at: Q[1], done: Q[1], Thing: Button},
  // his dark red stands before hers, so that the edge of her sea is seen when it comes
  {by: OTHERS.tom, at: Q[2], done: Q[2], Thing: Day},
  {by: PEOPLE.ines, at: E.hers, done: E.hers, Thing: Site},
];
export const turnAt = (f: number) => TURNS.filter((t) => f >= t.at).length - 1;
/** When the hand presses: for every thing that is decided. */
export const TAPS = [A[0], ...D, ...Q, E.hers, E.close];

/** A colour comes out of the name and has the frame on the second frame. */
const REACH = 1850;
export const Turns: React.FC<{f: number; m: Wide}> = ({f, m}) => {
  const n = turnAt(f);
  if (n < 0) return null;
  const {by, at, asks, done, Thing} = TURNS[n];
  const before = TURNS[n - 1];
  const home = chipAt(m, by.name);
  const r = struck(f + 1, at, 0.8) * REACH;
  const all = r > 1460;
  const closing = f > E.close;
  return (
    <>
      {!all && before && <><div style={{...abs(0, 0, W, H), background: before.by.color}} /><before.Thing f={f} at={before.done} m={m} /></>}
      <div style={all ? {...abs(0, 0, W, H), background: by.color} : {...abs(home.x + home.w / 2 - r, home.y + home.h / 2 - r, 2 * r, 2 * r), borderRadius: '50%', background: by.color}} />
      {asks && all && f < done && asks.map((w, i) => <div key={w} style={{...abs(300, 352 + i * 322), ...say(350, by.on)}}>{w}</div>)}
      {f >= done && (all || Thing !== Day) && <Thing f={f} at={done} m={m} />}
      {!closing && <>
        <div style={{...abs(lineAt(m).verb, LINE.y), ...say(LINE.size, by.on)}}>decides.</div>
        <div style={{...abs(home.x, home.y, home.w, home.h), borderRadius: home.r, background: by.on}}><div style={{...abs(CHIP.pad, CHIP.up), ...say(LINE.size, by.color)}}>{by.name}</div></div>
      </>}
    </>
  );
};
