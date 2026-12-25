import React from 'react';
import {AbsoluteFill, Img, Sequence, useCurrentFrame} from 'remotion';
import {App, Button, Icon, Paint, Pointer, Txt, useSkin, wide} from '../../src/engine/app/core';
import {dayAt, Nights} from '../../src/engine/app/Nights';
import {Page} from '../../src/engine/app/Page';
import {Phone} from '../../src/engine/app/plan';
import {cl, keyed, land, part, tap, tint, travel} from '../../src/engine/app/skin';
import {artOf, Tiles, type Shown, type Slot, tileAt} from '../../src/engine/app/Tiles';
import {Facing, Opening, Standing} from '../../src/engine/Doors';
import {css, corners, facing, into, moon, opened} from '../../src/engine/doors-math.ts';
import {ease, ramp} from '../../src/engine/motion';
import {fill, Found, pad, toned, usePictures} from '../../src/engine/picture';
import * as P from './product';
import {G, type ShotId, T} from './timing';

// The order of the film. Each shot is drawn from its own frame `f`, and goes on being drawn, under the next one, for as long as the way between them takes:
// that is why a shot is asked for frames before its first and after its last.

type F = React.FC<{f: number}>;
const len = (id: ShotId) => T[id].to - T[id].from;
const b = G.beat;
const near = (f: number, from: number, to: number) => ramp(f, from, to, ease.inOut);

// ---------------------------------------------------------------- the place
const Lit: F = ({f}) => {
  const pics = usePictures([P.PLACE.dusk, P.PLACE.near, P.PLACE.stars]);
  const e = T.place.events;
  const on = (i: number) => land(f, e.lit[Math.floor(i * 4)] + ((i * 4) % 1) * b * 1.4, e.lit[Math.floor(i * 4)] + ((i * 4) % 1) * b * 1.4 + 7, 2);
  const [w, h] = [2100, 200];
  const m = facing(corners({x: 0, y: 0, w, h}), P.EDGE);
  return pics && (
    <>
      <Paint w={2560} h={1440} style={{transform: 'scale(.75)', transformOrigin: '0 0'}} draw={(g) => P.paintPlace(g, pics, 0.3 + 0.7 * part(f, 0, e.lit[2] + b), (p) => on(p.at), -2 + f * 0.05)} />
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '0 0', transform: css(m)}}>
        <Letters f={f} text={P.SIGN} x={60} y={h - 14} s={218} at={(i) => e.lit[0] + 3 + i * 1.6} c="#ffd9a6" glow />
        <div style={{position: 'absolute', left: 20, top: h - 8, width: w - 60, height: 8, background: '#07090e'}} />
      </div>
    </>
  );
};
/** A line whose letters come one after the other. */
const Letters: React.FC<{f: number; text: string; x: number; y: number; s: number; at: (i: number) => number; c?: string; glow?: boolean; w?: number; rise?: number}> = ({f, text, x, y, s, at, c, glow, w = 500, rise = 0}) => {
  const k = useSkin();
  return (
    <>
      {[...text].map((ch, i) => {
        const p = land(f, at(i), at(i) + 9);
        return p <= 0 ? null : <Txt key={i} x={x + wide(text.slice(0, i), s, k.voice, w, -0.02) + (i ? -0.02 * s : 0)} y={y + rise * (1 - p)} s={s} w={w} track={-0.02} c={c} o={p} style={glow ? {textShadow: '0 0 34px rgba(255,170,80,.75)'} : undefined}>{ch}</Txt>; // on purpose: these letters are lamps on the roof
      })}
    </>
  );
};
const PlaceShot: F = ({f}) => {
  const k = useSkin();
  const e = T.place.events;
  const p = near(f, e.turn, len('place'));
  const z = 1 + 0.085 * (f / len('place')) * (1 - p);
  const q = (i: number) => land(p, 0.1 + 0.4 * i, 0.36 + 0.4 * i, 2);
  const cells = P.PANES.map((c) => {
    const t = q(c.at);
    const m = (a: number, o: number) => a + (o - a) * t;
    return {c, t, x: m(c.x, c.full.x - 1), y: m(c.y, c.full.y - 1), w: m(c.w, c.full.w + 2), h: m(c.h, c.full.h + 2)};
  });
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '1250px 690px'}}>
      <Facing quad={P.WALL} p={p} picture={<Lit f={f} />}>
        {cells.some((c) => c.t > 0) && (
          <>
            {/* every window that is lit becomes the piece of the screen that lies on it */}
            <div style={{position: 'absolute', inset: 0, background: k.ground, clipPath: `path('${cells.filter((c) => c.t > 0).map((c) => `M${c.x.toFixed(1)} ${c.y.toFixed(1)}h${c.w.toFixed(1)}v${c.h.toFixed(1)}h${(-c.w).toFixed(1)}z`).join('')}')`}}><FindShot f={f - len('place')} /></div>
            {cells.map((c, i) => c.t > 0 && c.t < 1 && <div key={i} style={{position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h, background: 'linear-gradient(#ffc27a,#f08a3c)', opacity: 1 - c.t}} />)}
          </>
        )}
      </Facing>
    </div>
  );
};

// ---------------------------------------------------------------- the search
/** Two columns of results in as many rows as they need: the fewer are left, the larger they are. */
const slots = (rows: number): readonly Slot[] => Array.from({length: rows * 2}, (_, i) => ({x: 652 + (i % 2) * 628, y: 40 + Math.floor(i / 2) * (1020 / rows), w: 600, h: 1020 / rows - 20}));
const E2 = T.find.events;
const STAGES: readonly Shown[] = P.SHOWN.map((show, i) => ({at: [-99, ...E2.narrow, E2.tick][i], show, slots: slots(Math.min(3, Math.ceil(show.length / 2)))}));
/** The card that is pressed, and its picture in the frame. */
const HIT = artOf(tileAt(E2.press, 0, STAGES));
const IN = 10;
/** The wall while the picture is on its way out of its card: that card keeps its words and gives the picture up. */
const TAKEN = P.TILES.map((t, i) => (i === 0 ? {...t, Art: () => null} : t));
const FindShot: F = ({f}) => {
  const k = useSkin();
  const way = near(f, E2.press + 1, len('find') + IN);
  const cam = into(HIT, way * 0.72);
  const kx = 48 + 11 + 530 * P.knob(f, E2.narrow);
  const mouse = f < E2.narrow[2] + 6 ? null : travel(f, [[E2.narrow[2] + 6, kx, 482], [E2.tick - 2, 578, 616], [E2.tick + 5, 578, 616], [E2.press - 3, HIT.x + HIT.w * 0.46, HIT.y + HIT.h * 0.62]]);
  const start = travel(f, [[-6, 330, 760], [E2.hold - 2, kx, 482]]);
  const [x, y] = mouse ?? (f < E2.hold ? start : [kx, 482]);
  const held = f >= E2.hold - 2 && f < E2.narrow[2] + 4 ? 1 : 0;
  const pic = opened(HIT, way);
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: k.ground, transformOrigin: '0 0', transform: way > 0 ? `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})` : undefined}}>
        <div style={{position: 'absolute', left: 48, top: 0, width: 552, height: 1080}}><P.Search f={f} steps={E2.narrow} tick={E2.tick} w={552} /></div>
        <Tiles f={f} items={way > 0 ? TAKEN : P.TILES} stages={STAGES} pick={{i: 0, at: E2.press}} />
      </div>
      {way > 0 && <P.Shot n="inside" w={pic.w} h={pic.h} fy={0.42 + 0.08 * way} r={k.corner * (1 - way)} style={{left: pic.x, top: pic.y}} />}
      <Pointer x={x} y={y} down={Math.max(held, tap(f, E2.tick), tap(f, E2.press))} o={part(f, -8, 0) * (1 - part(f, E2.press + 3, E2.press + 8))} s={50} />
    </>
  );
};

// ---------------------------------------------------------------- the room
const E3 = T.inside.events;
const Room: React.FC<{f: number; s: number}> = ({f, s}) => {
  const k = useSkin();
  const gone = part(f, len('inside') - 6, len('inside'));
  return (
    <>
      {E3.seen.map((from, i) => {
        const t = P.SEEN[i];
        const p = land(f, from - 3, from + 6);
        const [x, y] = [960 + (t.x - 960) * s, 540 + (t.y - 540) * s];
        const w = wide(t.text, 30, k.voice, 500, -0.012);
        const up = land(f, from, from + 9);
        return (
          <React.Fragment key={t.text}>
            <Found x={x} y={y} w={t.w * s} h={t.h * s} p={p} c={P.DAY.accent} arm={34} thick={6} o={1 - gone} />
            {up > 0 && (
              <div style={{position: 'absolute', left: x, top: y - 66, width: (w + 82) * up, height: 54, overflow: 'hidden', borderRadius: 14, background: k.ground, opacity: 1 - gone}}>
                <Icon n={t.icon} s={28} c={k.accent} x={16} y={13} />
                <Txt x={56} y={38} s={30}>{t.text}</Txt>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
};
const slow = (f: number) => 1 + 0.075 * ramp(f, IN - 2, len('inside') + 20, ease.linear);
const InsideShot: F = ({f}) => (
  <>
    {f < IN ? <FindShot f={len('find') + f} /> : <P.Shot n="inside" w={1920} h={1080} s={slow(f)} />}
    <Room f={f} s={slow(f)} />
  </>
);

// ---------------------------------------------------------------- its page
const SHEET = {x: 150, y: 46, w: 1620, h: 1100};
const HERO = {x: SHEET.x + 36, y: SHEET.y + 188 + 24, w: 960, h: 500};
const E4 = T.page.events;
/** The tab that opens the night: as wide as its word, where the page sets it. */
const useTab = () => {
  const k = useSkin();
  const w = P.PAGE.tabs.map((t) => wide(t, 26, k.voice, k.weight ?? 500, -0.012));
  return {x: SHEET.x + 36 + w[0] + w[1] + 72 - 20, y: SHEET.y + 122, w: w[2] + 40, h: 52};
};
const PageShot: F = ({f}) => {
  const k = useSkin();
  const back = land(f, 0, 17, 4);
  const pic = opened(HERO, 1 - back);
  const tab = useTab();
  const [x, y] = travel(f, [[E4.next + 26, 1500, 900], [E4.press - 3, tab.x + tab.w * 0.6, tab.y + 32]]);
  return (
    <div style={{position: 'absolute', inset: 0, background: k.ground, overflow: 'hidden'}}>
      {/* the room stays behind its page */}
      <P.Shot n="inside" w={1920} h={1080} s={1.16 - 0.0006 * f} />
      <div style={{position: 'absolute', inset: 0, background: tint(k.ground, 0.4 + 0.42 * back)}} />
      <Page f={f} {...SHEET} {...P.PAGE} sections={P.sections(E4, HERO, back >= 1)} stops={[[E4.next, 1]]} />
      {back < 1 && <P.Shot n="inside" w={pic.w} h={pic.h} s={1 + (slow(len('inside')) - 1) * (1 - back)} r={16 * back} style={{left: pic.x, top: pic.y}} />}
      <Pointer x={x} y={y} down={tap(f, E4.press)} o={part(f, E4.next + 24, E4.next + 30)} s={50} />
      <Opening box={tab} corner={18} p={near(f, E4.press, len('page') + 10)} edge={k.accent}><NightsShot f={f - len('page')} /></Opening>
    </div>
  );
};

// ---------------------------------------------------------------- the choice
const E5 = T.nights.events;
const M = P.MONTH;
const CAL = {x: 640, y: 74, w: 1210, h: 990, d: 118};
const onDay = (day: number) => {
  const [x, y] = dayAt(day, M.first, CAL.w, CAL.h);
  return [CAL.x + x, CAL.y + y] as const;
};
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const NightsShot: F = ({f}) => {
  const k = useSkin();
  const [from, to] = M.take;
  const last = keyed(f, [[E5.take, from], ...E5.night.map((t, i) => [t, from + i + 1] as const)]);
  const [ax, ay] = onDay(from);
  const done = E5.night[E5.night.length - 1];
  const held = f >= E5.take && f < done + 5;
  const [x, y] = f < E5.take ? travel(f, [[-4, 1180, 1000], [E5.take - 1, ax + 14, ay + 16]]) : held ? [ax + (last - from) * (CAL.w / 7) + 14, ay + 16] : travel(f, [[done + 5, onDay(to)[0] + 14, ay + 16], [E5.open - 3, 420, 862]]);
  const nights = f < E5.take ? 0 : 1 + E5.night.filter((t) => f >= t).length;
  // the nights that are kept: all of them open as one
  const r = (CAL.d / 2) * 1.2;
  const kept = {x: ax - r, y: ay - r, w: onDay(to)[0] - ax + r * 2, h: r * 2};
  const quiet = land(f, E5.take, E5.take + 12);
  return (
    <div style={{position: 'absolute', inset: 0, background: k.ground, overflow: 'hidden'}}>
      <Img src={P.PLACE.stars} style={{position: 'absolute', left: -330, top: -260, width: 2580, height: 1560, transformOrigin: '520px 420px', transform: `rotate(${-3 + (f + 20) * 0.055}deg)`}} />
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${tint(k.ground, 0.86)}, ${tint(k.ground, 0.5)} 60%, ${tint(k.ground, 0.62)})`}} />
      <Letters f={f} text={M.name} x={76} y={232} s={176} at={(i) => -4 + i * 1.5} rise={26} />
      <Txt x={84} y={318} s={33} c={k.soft} o={part(f, 2, 10)}>Take the nights with no moon.</Txt>
      {Array.from({length: nights}, (_, i) => {
        const day = from + i;
        const p = land(f, [E5.take, ...E5.night][i], [E5.take, ...E5.night][i] + 9);
        const light = (1 - Math.cos(2 * Math.PI * moon(M.year, M.month, day))) / 2;
        return (
          <div key={day} style={{position: 'absolute', left: 84, top: 384 + i * 92 + 20 * (1 - p), width: 440, height: 92, opacity: p, borderTop: `1.4px solid ${tint(k.ink, 0.24)}`}}>
            <Txt x={0} y={60} s={46}>{String(day)}</Txt>
            <Txt x={82} y={58} s={27} c={k.soft}>{WEEK[(M.first + day - 1) % 7]}</Txt>
            <Txt x={440} y={58} s={27} a="r" c={k.accent}>{`moon ${Math.round(light * 100)}%`}</Txt>
          </div>
        );
      })}
      {nights > 0 && <Button x={84} y={812} w={440} h={88} text={`Keep ${nights} ${nights === 1 ? 'night' : 'nights'}`} icon="moon" o={part(f, E5.take, E5.take + 8)} down={tap(f, E5.open)} />}
      <Nights f={f} from={-6} x={CAL.x} y={CAL.y} w={CAL.w} h={CAL.h} year={M.year} month={M.month} days={M.days} first={M.first} src={P.PLACE.moon} d={CAL.d} take={f < E5.take ? undefined : [from, last]} quiet={quiet} />
      <Pointer x={x} y={y} down={Math.max(held ? 1 : 0, tap(f, E5.open))} o={part(f, 0, 6) * (1 - part(f, E5.open + 2, E5.open + 8))} s={50} />
      <App skin={P.DAY}><Opening box={kept} corner={r} p={near(f, E5.open + 1, len('nights') + 6)} edge={k.accent} thick={5}><MorningShot f={f - len('nights')} /></Opening></App>
    </div>
  );
};

// ---------------------------------------------------------------- the morning
const E6 = T.morning.events;
/** The camera goes in slowly all through the morning, and lets go when the wall turns. */
const closer = (f: number) => 1 + 0.035 * Math.max(0, f / len('morning'));
const MorningShot: F = ({f}) => <div style={{position: 'absolute', inset: 0, transformOrigin: '960px 520px', transform: `scale(${closer(f)})`}}><Morning f={f} /></div>;
const Morning: F = ({f}) => {
  const k = useSkin();
  const pics = usePictures([P.PLACE.dusk, P.PLACE.near]);
  if (!pics) return null;
  const up = land(f, E6.phone - 8, E6.phone + 16, 4);
  const h = 912;
  return (
    <div style={{position: 'absolute', inset: 0, background: k.ground, overflow: 'hidden'}}>
      <Paint draw={(g) => P.paintMorning(g, pics[0])} />
      <Standing img={pics[0]} text={P.MORNING} x={790} y={404} size={92} font={P.VOICE} c={k.ink} at={(n) => land(f, 2 + n * 1.3, 14 + n * 1.3)} />
      <div style={{position: 'absolute', inset: 0, perspective: 2400}}>
        <div style={{position: 'absolute', left: 176, top: 66 + 1050 * (1 - up), width: h * 0.485, height: h, transform: `rotateY(${14 - 5 * part(f, 0, len('morning') + 30)}deg) rotateX(2deg) rotateZ(${-1.4 * up}deg)`, filter: 'drop-shadow(0 40px 50px rgba(30,20,30,.4))'}}>
          <Phone x={0} y={0} h={h} time="07:02" bar={{icons: ['home', 'map-pin', 'moon', 'user'], on: 0}}><P.Kept f={f} rows={E6.row} /></Phone>
        </div>
      </div>
      {/* the grass stands in front of it: the ground whole, and above it only its dark blades */}
      <Paint
        draw={(g) => {
          const down = (a: CanvasRenderingContext2D, y0: number, y1: number) => {
            a.globalCompositeOperation = 'destination-in';
            const m = a.createLinearGradient(0, y0, 0, y1);
            m.addColorStop(0, 'rgba(0,0,0,0)');
            m.addColorStop(1, 'rgba(0,0,0,1)');
            a.fillStyle = m;
            a.fillRect(0, 0, 1920, 1080);
            g.drawImage(a.canvas, 0, 0);
          };
          const ground = pad('morning-near', 1920, 1080);
          P.paintMorning(ground, pics[0]);
          down(ground, 972, 1000);
          const blades = pad('morning-near', 1920, 1080);
          P.paintMorning(blades, pics[0]);
          blades.globalCompositeOperation = 'destination-in';
          fill(blades, toned(pics[0], [[0, '#000000', 1], [0.34, '#000000', 1], [0.4, '#000000', 0], [1, '#000000', 0]]), 0, 0, 1920, 1080, 0.6, 0.6);
          down(blades, 938, 972);
        }}
      />
    </div>
  );
};

// ---------------------------------------------------------------- the name
const E7 = T.close.events;
const BIG = {x: 780, y: 290, w: 360, h: 460};
const CloseShot: F = ({f}) => {
  const k = useSkin();
  const p = near(f, E7.turn, E7.mark);
  const size = 190;
  const w = wide(P.NAME, size, k.voice, 500, -0.02);
  const small = {w: 132, h: 168};
  const all = small.w + 44 + w;
  const go = near(f, E7.mark - 4, E7.name);
  const s = (1 + (small.w / BIG.w - 1) * go) * (1 + (closer(len('morning')) - 1) * (1 - p));
  const [cx, cy] = [960 + (960 - all / 2 + small.w / 2 - 960) * go, 520 + (458 - 520) * go];
  const left = 960 - all / 2 + small.w + 44;
  return (
    <div style={{position: 'absolute', inset: 0, background: k.ground, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '960px 520px', transform: `translate(${cx - 960}px, ${cy - 520}px) scale(${s})`}}>
        <Facing quad={P.FOUR} p={p} to={BIG} fade={1 - part(p, 0.66, 0.96)} picture={<Morning f={len('morning') + f} />}>
          <P.Mark w={BIG.w} h={BIG.h} ink={k.ink} lamp={k.accent} p={part(p, 0.12, 0.62)} lit={land(f, E7.mark, E7.mark + 8)} />
        </Facing>
      </div>
      <Letters f={f} text={P.NAME} x={left} y={526} s={size} at={(i) => E7.name - 1 + i * 1.6} rise={30} />
      <Letters f={f} text={P.LINE} x={left + 8} y={632} s={56} at={(i) => E7.line - 3 + i * 0.7} c={k.soft} rise={12} />
      <Txt x={left + 8} y={716} s={38} c={k.accent} o={part(f, E7.address, E7.address + 9)}>{P.ADDRESS}</Txt>
    </div>
  );
};

const SHOTS: Record<ShotId, F> = {place: PlaceShot, find: FindShot, inside: InsideShot, page: PageShot, nights: NightsShot, morning: MorningShot, close: CloseShot};
/** The product's light theme comes with the morning. */
const LIGHT: readonly ShotId[] = ['morning', 'close'];

const At: React.FC<{id: ShotId}> = ({id}) => {
  const f = useCurrentFrame();
  const S = SHOTS[id];
  return <App skin={LIGHT.includes(id) ? P.DAY : P.NIGHT}><S f={f} /></App>;
};
/** What is still under way when the next shot has begun: the opening the last one ended in goes on over it. */
const OVER: Partial<Record<ShotId, {last: F; id: ShotId; frames: number}>> = {nights: {last: PageShot, id: 'page', frames: 10}, morning: {last: NightsShot, id: 'nights', frames: 6}};
const Both: React.FC<{id: ShotId}> = ({id}) => {
  const f = useCurrentFrame();
  const o = OVER[id];
  if (o && f < o.frames) return <App skin={P.NIGHT}><o.last f={len(o.id) + f} /></App>;
  return <At id={id} />;
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: P.NIGHT.ground, overflow: 'hidden'}}>
    {(Object.keys(SHOTS) as ShotId[]).map((id) => (
      <Sequence key={id} name={id} from={T[id].from} durationInFrames={len(id)}>
        <AbsoluteFill style={{overflow: 'hidden'}}><Both id={id} /></AbsoluteFill>
      </Sequence>
    ))}
    <P.Mix />
  </AbsoluteFill>
);
