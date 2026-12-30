// One question, four people. The hands are the actors: each has a temper of its own (src/engine/hands.tsx). The product is one sentence with a name in it.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {flow, flowBox, go, type Box} from '../../src/engine/flow';
import {Hand, hop, pose, taps, type Hold, type Way} from '../../src/engine/hands';
import {lerp, press, ramp} from '../../src/engine/motion';
import {C, FOCUS, H, LINES, Mix, NAME, PEOPLE, PICS, Photo, W, abs, label, say, useWide, type Pic, type Who, type Wide} from './kit';
import {E} from './timing';

const FULL: Box = {x: 0, y: 0, w: W, h: H, r: 0};
const seen = (v: boolean): React.CSSProperties => ({visibility: v ? 'visible' : 'hidden'});

// ------------------------------------------------------------------------ the picker: one picture as large as the frame, and all six small under it
const THUMB = {w: 204, h: 140, gap: 16, y: 800};
const thumb = (i: number): Required<Box> => ({x: 308 + i * (THUMB.w + THUMB.gap), y: THUMB.y, w: THUMB.w, h: THUMB.h, r: 26});
/** Where the point of a hand is when it presses on a small picture. */
const TIP = (i: number): [number, number] => [thumb(i).x + 74, thumb(i).y + 56];
/** Who presses on what, and what is said with it. The first ones grow out of their small picture. When it gets quick a press simply exchanges the picture. */
type Press = {pic: Pic; at: number; grows?: boolean; said?: {put: [number, number]; size: number; ink: string}};
const DARK = '#04332F';
const PRESSES: Press[] = [
  {pic: 'sea', at: E.sea, said: {put: [100, 60], size: 230, ink: DARK}},
  {pic: 'town', at: E.town, grows: true, said: {put: [1066, 34], size: 128, ink: C.white}},
  {pic: 'terrace', at: E.third, grows: true, said: {put: [348, 290], size: 215, ink: C.white}},
  {pic: 'dune', at: E.fourth, said: {put: [900, 36], size: 270, ink: '#0C2A52'}},
  {pic: 'loungers', at: E.pool, said: {put: [330, 270], size: 320, ink: '#06242C'}},
  {pic: 'snow', at: E.snow, said: {put: [150, 10], size: 310, ink: C.white}},
  {pic: 'sea', at: E.again, said: {put: [100, 60], size: 230, ink: DARK}},
  {pic: 'loungers', at: E.rush}, {pic: 'dune', at: E.rush + 6}, {pic: 'snow', at: E.rush + 12}, {pic: 'sea', at: E.rush + 18},
];
const pressed = (f: number) => PRESSES.filter((p) => f >= p.at).length - 1;
const grown = (p: Press, f: number): Required<Box> => (p.grows ? flowBox(f, [[0, thumb(PICS.indexOf(p.pic))], [p.at + 6, FULL]], 0.36, 0, 1.12) : {...FULL, r: 0});
/** The white ring round the small picture that is chosen. It slides while there is time, and jumps when there is none. */
const ringAt = (f: number) => (f < E.fourth ? flow(f, [[0, 0], [E.town + 4, 1], [E.third + 4, 3]], 0.42) : PICS.indexOf(PRESSES[pressed(f)].pic));

const CARD = {w: 272, h: 350, gap: 22, y: 366};
const card = (i: number): Box => ({x: 89 + i * (CARD.w + CARD.gap), y: CARD.y, w: CARD.w, h: CARD.h, r: 30});

// ------------------------------------------------------------------------ the name at the end. The sea is inside its last letter
const BIG = 540;
const nameAt = (m: Wide) => ({x: (W - m.said(NAME) * BIG) / 2, y: 96});
/** The hole of the o, as shares of the size of the letters. */
const O = {x: 0.143, y: 0.44, w: 0.29, h: 0.324};
const hole = (m: Wide): Box => ({x: nameAt(m).x + (m.said('Says') + O.x) * BIG, y: nameAt(m).y + O.y * BIG, w: O.w * BIG, h: O.h * BIG, r: (O.w * BIG) / 2});

// ------------------------------------------------------------------------ the sentence
const LINE = {size: 176, y: 112};
/** They are large, because they are the actors. */
const SIZE = 2;
/** From near a picture is as large as a window. `seenAt` is which one stands in the middle: one long pull, and the row runs out by itself. */
const NEAR = {w: 640, h: 620, gap: 36, y: 350};
const seenAt = (f: number) => flow(f, [[0, 3], [E.look, 0]], 0.09);
const pulled = (f: number) => (3 - seenAt(f)) * (NEAR.w + NEAR.gap);
const nearCard = (i: number, f: number): Box => ({x: (W - NEAR.w) / 2 + (i - seenAt(f)) * (NEAR.w + NEAR.gap), y: NEAR.y, w: NEAR.w, h: NEAR.h, r: 40});
const mix = (a: Box, b: Box, k: number): Required<Box> => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k), r: lerp(a.r ?? 0, b.r ?? 0, k)});
/** A picture in the row, small and then near. */
const inRow = (i: number, f: number, from: Box = thumb(i)) => mix(flowBox(f, [[0, from], [E.let, card(i)]], 0.36, 0, 1.12), nearCard(i, f), go(f, E.near, 0.34));
const lineAt = (m: Wide) => { const all = (m.said('Nobody') + m.said(' ') + m.said('decides.')) * LINE.size; const x = (W - all) / 2; return {x, verb: x + (m.said('Nobody') + m.said(' ')) * LINE.size}; };
const CHIP = {h: 196, pad: 44};
const chipAt = (m: Wide): Box => { const w = m.said('Ines') * LINE.size + 2 * CHIP.pad; return {x: lineAt(m).verb - 34 - w, y: LINE.y - 4, w, h: CHIP.h, r: CHIP.h / 2}; };
const TAG = {size: 42, h: 72, pad: 25};
const BUTTON: Box = {x: 770, y: 772, w: 380, h: 124, r: 62};

// ------------------------------------------------------------------------ the four of them
/** Where Ines waits when she is named: the corner of her tag, and the name begins its way there. */
const NAMED = [398, 837];
/** The sea: as large as the frame, a card, the site, and the picture in the last letter. Ines carries it there, by this place in it. */
const sea = (f: number, m: Wide) => f < E.close - 14 ? mix(inRow(0, f, FULL), FULL, go(f, E.open, 0.34)) : flowBox(f, [[0, FULL], [E.close, hole(m)]], 0.34);
const CARRY = [0.33, 0.7];
/** Everybody else stands on the picture they want, and goes with it. While they wait below, they stand in the order of their pictures: so nobody has to go through anybody. */
const ON = [186, 215];
const stand = (i: number): Hold => ({from: E.near + 12, to: E.open - 1, at: (f) => { const b = nearCard(i, f); return [b.x + ON[0], b.y + ON[1]]; }});
const by = (i: number, as: Way[3] = {}): Way[] => [[E.near - 1, nearCard(i, 0).x + ON[0], NEAR.y + ON[1], {w: 0.26, ...as}], [E.look + 12, Math.min(2080, nearCard(i, E.pick).x + ON[0]), NEAR.y + ON[1]]];
/** She takes hold of the row, pulls, and lets go of it while it runs. */
const GRAB = [560, 830];
const WAYS: Record<Who, (m: Wide) => {ways: Way[]; holds: Hold[]; taps: number[]}> = {
  // first everywhere. She stops short of the button like everybody else
  ines: (m) => ({
    ways: [[-40, ...TIP(0)], [E.sea + 22, 600, 480], [E.town + 16, 190, 600, {w: 0.3}], [E.again - 12, ...TIP(0)], [E.let + 6, 230, 800, {bow: 0}],
      [E.nobody + 36, NAMED[0] - 68, NAMED[1] - 92, {w: 0.3}],
      // she is named, and it takes her a moment
      [E.near + 4, GRAB[0], GRAB[1], {w: 0.34, bow: 0}], [E.look - 6, 1310, GRAB[1], {w: 0.34, bow: 0}], [E.pick - 22, 985, 735, {w: 0.26}],
      [E.go + 4, W * CARRY[0], H * CARRY[1], {w: 0.34}], [E.close, hole(m).x + hole(m).w * CARRY[0], hole(m).y + hole(m).h * CARRY[1], {w: 0.34, bow: 0}], [E.close + 22, 1600, 860, {w: 0.3}], [E.last - 12, 1600, 584, {w: 0.3, bow: 0}]],
    holds: [{from: E.look - 20, to: E.look + 1, at: (f) => [GRAB[0] + pulled(f), GRAB[1]]}, {from: E.close - 8, to: E.close + 6, at: (f) => { const b = sea(f, m); return [b.x + b.w * CARRY[0], b.y + b.h * CARRY[1]]; }}],
    taps: [E.sea, E.again, E.rush + 18, E.look - 20, E.pick, E.close - 6, E.last],
  }),
  // slow, straight, and sure. He is the one who gives it away
  bo: (m) => { const c = chipAt(m); return ({
    ways: [[0, 2060, 660], [E.town - 14, ...TIP(1), {w: 0.25}], [E.town + 26, 700, 560], [E.pool - 13, ...TIP(4), {bow: -0.25}], [E.let + 8, 1310, 830],
      [E.nobody + 4, 1200, 850], [E.grab - 14, lineAt(m).x + 250, LINE.y + 130], [E.out + 1, lineAt(m).x - 80, LINE.y - 340, {w: 0.34}],
      // the word goes out at the top with him, and he comes back with a name
      [E.take - 10, NAMED[0] + 102, NAMED[1] + 52, {w: 0.34}], [E.name, c.x + c.w * 0.62, c.y + c.h * 0.76, {w: 0.34}], ...by(1), [E.go + 4, 1160, 790], [E.close + 14, 420, 905]],
    holds: [{from: E.grab, to: E.out + 3, at: (f) => { const [x, y] = thrown(f); return [lineAt(m).x + 250 + x, LINE.y + 130 + y]; }},
      {from: E.take, to: E.name + 9, at: (f) => { const b = chip(f, m); return [b.x + b.w * 0.62, b.y + b.h * 0.76]; }}, stand(1)],
    taps: [E.town, E.pool, E.rush, E.grab, E.take],
  }); },
  // never straight. Olu looks at everything
  olu: () => ({
    ways: [[0, 2060, 240], [E.third - 22, ...TIP(3), {bow: 0.16}], [E.third + 24, 1640, 560], [E.snow - 16, ...TIP(5)], [E.let + 10, 1650, 800, {bow: 0}],
      [E.nobody + 20, 1470, 880], [E.out, 1620, 790], ...by(3, {bow: -0.1}), [E.go + 4, 1660, 500], [E.close + 14, 1660, 200, {bow: 0}]],
    holds: [stand(3)],
    taps: [E.third, E.snow, E.rush + 12],
  }),
  // would rather not: it looks in from below, draws back, and does it after all. It makes room when Bo comes for the name
  kit: () => ({
    ways: [[0, 600, 1240], [E.hint - 20, 650, 868], [E.hint + 2, 596, 888], [E.fourth - 11, ...TIP(2)], [E.let + 8, 540, 850],
      [E.nobody - 8, 716, 846, {w: 0.28}], [E.nobody + 22, 560, 880, {w: 0.3}], [E.out, 694, 902, {w: 0.28}], [E.name + 9, 556, 902], ...by(2, {bow: 0.35}), [E.go + 8, 1490, 780], [E.close + 15, 1040, 905, {bow: 0.06}]],
    holds: [stand(2)],
    taps: [E.fourth, E.rush + 6],
  }),
};
/** The word "Nobody", after somebody has taken it. */
const thrown = (f: number): [number, number] => [flow(f, [[0, 0], [E.out, -330]], 0.34), flow(f, [[0, 0], [E.out + 1, -470]], 0.34)];
/** Ines's name: it leaves her tag, is carried to the sentence, and is as large as the other words when it gets there. */
const chip = (f: number, m: Wide): Box => {
  const small = {h: TAG.h};
  const b = chipAt(m);
  const k = go(f, E.name, 0.34);
  const s = lerp(small.h / b.h, 1, k);
  return {x: lerp(NAMED[0], b.x, k), y: lerp(NAMED[1], b.y, go(f, E.name + 1.5, 0.34)), w: b.w * s, h: b.h * s, r: (b.h * s) / 2};
};

/** From this frame the frame has her colour, as far as the sentence goes. */
const OURS = E.flood + 6;

const Tag: React.FC<{who: Who; f: number; m: Wide}> = ({who, f, m}) => {
  const p = PEOPLE[who];
  // it is as wide as what is on it: the name, then the note word by word
  const n = p.note && f < E.open ? Math.floor((f - E.near - {kit: 5, olu: 9, bo: 13, ines: 0}[who]) / 4) + 1 : 0;
  const says = n < 1 ? p.name : n === 1 ? p.note!.split(' ')[0] : p.note!;
  return <div style={{width: m.tagged(says) * TAG.size + 2 * TAG.pad, height: TAG.h, borderRadius: TAG.h / 2, background: p.color, boxShadow: '0 0 0 4px #fff, 0 6px 14px rgba(0,0,0,.18)', ...label(TAG.size, p.on), lineHeight: `${TAG.h}px`, paddingLeft: TAG.pad, boxSizing: 'border-box'}}>{says}</div>;
};
const Person: React.FC<{who: Who; f: number; m: Wide}> = ({who, f, m}) => {
  const {ways, holds, taps: at} = WAYS[who](m);
  const p = pose(f, ways, PEOPLE[who].temper, holds);
  const joy = {ines: 0, bo: 9, olu: 4, kit: 2}[who];
  const up = who === 'ines' ? hop(f, E.flood + 3) : hop(f, E.go + 10 + joy);
  // her name is in the sentence now, and not on her tag
  const bare = who === 'ines' && f >= E.take;
  return <Hand p={p} s={SIZE} up={up} down={taps(f, at)} ink={who === 'ines' && f >= OURS ? C.white : PEOPLE[who].color} edge={who === 'ines' && f >= OURS ? PEOPLE.ines.color : C.white}>{!bare && <Tag who={who} f={f} m={m} />}</Hand>;
};

// ------------------------------------------------------------------------ the film
const Card: React.FC<{b: Required<Box>; name: Pic; shadow: string; children?: React.ReactNode; style?: React.CSSProperties}> = ({b, name, shadow, children, style}) => (
  <div style={{...abs(b.x, b.y, b.w, b.h), borderRadius: b.r, overflow: 'hidden', boxShadow: shadow, ...style}}><Photo name={name} w={b.w} h={b.h} fx={FOCUS[name][0]} fy={FOCUS[name][1]} />{children}</div>
);
const Picker: React.FC<{f: number; m: Wide}> = ({f, m}) => {
  if (f >= E.let - 5) return null;
  const n = pressed(f);
  const [p, before] = [PRESSES[n], PRESSES[n - 1]];
  const b = grown(p, f);
  const ring = thumb(ringAt(f));
  // a line is there when its picture has got to all of it, and it goes when the next one is pressed
  const s = p.said;
  const there = s && b.x < s.put[0] - 20 && b.x + b.w > s.put[0] + m.said(LINES[n]) * s.size + 20 && b.y < s.put[1];
  return (
    <>
      {p.grows && <Card b={{...FULL, r: 0}} name={before.pic} shadow="none" />}
      <Card b={b} name={p.pic} shadow={p.grows ? '0 0 90px 10px rgba(0,0,0,.34)' : 'none'} />
      {there && <div style={{...abs(...s.put), ...say(s.size, s.ink)}}>{LINES[n]}</div>}
      {PICS.map((pic, i) => { const g = 5 * taps(f, PRESSES.filter((q) => q.pic === pic).map((q) => q.at)); const t = thumb(i); return <Card key={pic} b={{...t, x: t.x + g, y: t.y + g, w: t.w - 2 * g, h: t.h - 2 * g}} name={pic} shadow="0 10px 30px rgba(0,0,0,.28)" />; })}
      <div style={{...abs(ring.x - 11, ring.y - 11, ring.w + 22, ring.h + 22), borderRadius: 37, boxShadow: `inset 0 0 0 7px ${C.white}, 0 10px 30px rgba(0,0,0,.25)`}} />
    </>
  );
};
const Pictures: React.FC<{f: number; m: Wide}> = ({f, m}) => {
  if (f < E.let - 5) return null;
  const box = sea(f, m);
  const give = 10 * press(f, E.pick);
  const b = {x: box.x + give, y: box.y + give, w: box.w - 2 * give, h: box.h - 2 * give, r: box.r};
  // what is inside the o runs through all six once, and stays on hers
  const show = f >= E.line - 4 && f < E.last ? PICS[(Math.floor((f - E.line + 4) / 3) + 1) % 6] : 'sea';
  // the site has its words in it from the moment it opens, and they are gone when it closes: small words are nobody's to read
  const site = f >= E.open - 4 && f < E.close - 5 ? Math.min(b.w / W, b.h / 560) : 0;
  const shadow = `0 16px 38px rgba(10,25,50,${0.18 * (1 - go(f, E.close, 0.6))})`;
  return (
    <>
      {f < E.open + 22 && PICS.map((pic, i) => { const c = inRow(i, f); return (i === 0 && f > E.let + 24) || c.x > W || c.x + c.w < 0 ? null : <Card key={pic} b={c} name={pic} shadow={shadow} />; })}
      <Card b={b} name={show} shadow={shadow} style={f > E.close - 8 ? {borderRadius: (Math.min(b.w, b.h) / 2) * go(f, E.close - 1, 0.34)} : undefined}>
        {site > 0 && <div style={{...abs(0, 0, W, 560), transform: `scale(${site})`, transformOrigin: '0 0'}}>
          <div style={{...abs(100, 60), ...say(230, DARK)}}>Go somewhere.</div>
          <div style={{...abs(106, 352, 344, 116), borderRadius: 58, background: DARK, display: 'grid', placeItems: 'center', ...label(50, C.white)}}>Book a trip</div>
        </div>}
      </Card>
    </>
  );
};
/** Her colour comes out of her name, as a disc. */
const floodOf = (f: number) => go(f, E.flood + 6, 0.34) * 2300;
const Sentence: React.FC<{f: number; m: Wide}> = ({f, m}) => {
  if (f < E.all) return null;
  const {x, verb} = lineAt(m);
  const mine = f >= OURS;
  if (f < E.nobody) return <div style={{...abs(0, LINE.y + 18, W), ...say(140), textAlign: 'center'}}>{'Everybody has a favourite.'.split(' ').map((w, i) => <span key={w} style={seen(f >= E.all + i * 3)}>{i ? ' ' : ''}{w}</span>)}</div>;
  const [dx, dy] = f < E.grab ? [0, 0] : thrown(f);
  const b = chip(f, m);
  const [home, flood] = [chipAt(m), floodOf(f)];
  const blank = ramp(f, E.out + 2, E.out + 9);
  return (
    <>
      <div style={{...abs(verb, LINE.y), ...say(LINE.size), ...seen(f >= E.nobody + 4 && flood < 1500)}}>decides.</div>
      {/* white where the colour is, and ink where it is not yet */}
      {flood > 1 && <div style={{...abs(verb, LINE.y), ...say(LINE.size, C.white), clipPath: `circle(${flood}px at ${home.x + home.w / 2 - verb}px ${home.y + home.h / 2 - LINE.y}px)`}}>decides.</div>}
      {blank > 0 && f < E.flood - 6 && <div style={{...abs(chipAt(m).x + 12, LINE.y + 164, (chipAt(m).w - 24) * blank, 8), background: C.ink, borderRadius: 4}} />}
      {f < E.out + 14 && <div style={{...abs(x + dx, LINE.y + dy), ...say(LINE.size), transform: `rotate(${flow(f, [[0, 0], [E.out, -7]], 0.34)}deg) scale(${1 + 0.05 * go(f, E.grab, 0.5)})`, transformOrigin: '250px 120px'}}>Nobody</div>}
      {f >= E.take && <div style={{...abs(b.x, b.y, b.w, b.h), borderRadius: b.r, background: mine ? C.white : PEOPLE.ines.color, boxShadow: mine ? undefined : '0 0 0 4px #fff, 0 14px 34px rgba(0,0,0,.22)'}}>
        <div style={{...abs((CHIP.pad * b.h) / CHIP.h, (4 * b.h) / CHIP.h), ...say(LINE.size, mine ? PEOPLE.ines.color : C.white), transform: `scale(${b.h / CHIP.h})`, transformOrigin: '0 0'}}>Ines</div>
      </div>}
    </>
  );
};
const End: React.FC<{f: number; m: Wide}> = ({f, m}) => {
  if (f < E.spell) return null;
  const {x, y} = nameAt(m);
  return (
    <>
      <div style={{...abs(x, y), ...say(BIG, C.white)}}>{NAME.split('').map((c, i) => <span key={i} style={seen(f >= E.spell + i * 2)}>{c}</span>)}</div>
      <div style={{...abs(0, 742, W), ...say(92, C.white), textAlign: 'center'}}>{'One question. One name.'.split(' ').map((w, i) => <span key={i} style={seen(f >= E.line + [0, 3, 15, 18][i])}>{i ? ' ' : ''}{w}</span>)}</div>
    </>
  );
};

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const m = useWide();
  if (!m) return <AbsoluteFill style={{background: C.ground}} />;
  const from = chipAt(m);
  const flood = floodOf(f);
  const button = {...BUTTON, y: flow(f, [[0, 1140], [E.all + 10, BUTTON.y], [E.flood + 6, 1140]], 0.36)};
  const people: Who[] = ['olu', 'kit', 'bo', 'ines'];
  return (
    <AbsoluteFill style={{background: C.ground, overflow: 'hidden'}}>
      {flood > 1 && <div style={{...abs(from.x + from.w / 2 - flood, from.y + from.h / 2 - flood, 2 * flood, 2 * flood), borderRadius: '50%', background: PEOPLE.ines.color}} />}
      {button.y < H && <div style={{...abs(button.x, button.y, button.w, button.h), borderRadius: button.r, background: C.ink, display: 'grid', placeItems: 'center', ...label(58, C.white)}}>Choose</div>}
      <Picker f={f} m={m} />
      <Pictures f={f} m={m} />
      {f < E.open - 4 && <Sentence f={f} m={m} />}
      <End f={f} m={m} />
      {people.map((who) => <Person key={who} who={who} f={f} m={m} />)}
      <Mix />
    </AbsoluteFill>
  );
};
