// One question, four people. The hands are the actors: each has a temper of its own (src/engine/hands.tsx). The product is one sentence with a name in it.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {flow, flowBox, go, type Box} from '../../src/engine/flow';
import {Hand, hop, pose, taps, type Hold, type Way} from '../../src/engine/hands';
import {lerp, press, ramp} from '../../src/engine/motion';
import {C, FOCUS, H, Mix, NAME, PEOPLE, PICS, Photo, W, abs, sans, serif, useWide, type Pic, type Who} from './kit';
import {E} from './timing';

type Wide = (t: string) => number;
const FULL: Box = {x: 0, y: 0, w: W, h: H, r: 0};
const seen = (v: boolean): React.CSSProperties => ({visibility: v ? 'visible' : 'hidden'});

// ------------------------------------------------------------------------ the pictures
/** Who drags which picture in, from where, and what is said with it. The words stand on the calm part of the picture, and go with it. */
type Drag = {pic: Pic; at: number; w: number; from: [number, number]; say: string; put: [number, number]; size: number; ink: string};
const DRAGS: Drag[] = [
  {pic: 'sea', at: E.sea - 1, w: 0.5, from: [-W - 80, 0], say: 'This one.', put: [100, 96], size: 250, ink: '#04332F'},
  {pic: 'town', at: E.town, w: 0.56, from: [W + 80, 0], say: 'No. This one.', put: [950, 92], size: 160, ink: '#fff'},
  {pic: 'dune', at: E.dune, w: 0.56, from: [0, -H - 80], say: 'Ooh, this one.', put: [100, 64], size: 230, ink: '#0C2A52'},
  {pic: 'terrace', at: E.terrace, w: 0.68, from: [W + 80, 0], say: 'Or this?', put: [480, 380], size: 290, ink: '#fff'},
  {pic: 'loungers', at: E.pool, w: 0.72, from: [0, -H - 80], say: 'No.', put: [420, 350], size: 330, ink: '#06242C'},
  {pic: 'snow', at: E.snow, w: 0.72, from: [0, H + 80], say: 'This!', put: [1130, 740], size: 280, ink: '#5B0F16'},
  {pic: 'sea', at: E.again, w: 0.72, from: [-W - 80, 0], say: 'This one!', put: [100, 96], size: 250, ink: '#04332F'},
];
/** Where the sheet of a drag is. Kit only shows a little of his, takes it back, and then does it after all. */
const slide = (d: Drag, f: number): [number, number] => {
  if (d.pic === 'terrace') return [flow(f, [[0, d.from[0]], [E.peek, W - 330], [E.peek + 7, W - 40, 0.7], [d.at, 0, d.w]], 0.5), 0];
  const k = 1 - go(f, d.at, d.w);
  return [d.from[0] * k, d.from[1] * k];
};
/** A line is there when all of it is in the frame, and it is gone when the next picture comes near it. */
const spoken = (i: number, f: number, m: Wide) => {
  const d = DRAGS[i];
  const [dx, dy] = slide(d, f);
  const [x, y, w] = [d.put[0] + dx, d.put[1] + dy, m(d.say) * d.size];
  if (x < 24 || x + w > W - 24 || y < 10 || y + d.size > H - 10) return false;
  const n = DRAGS[i + 1];
  if (!n) return f < E.let - 4;
  const [nx, ny] = slide(n, f);
  return nx >= x + w || nx + W <= x || ny >= y + d.size || ny + H <= y;
};
/** All four pull at the same one: to and fro, one after another, and harder every time. */
const pull = (f: number): [number, number, number] => (f < E.again + 4 ? [0, 0, 0] : [
  flow(f, [[0, 0], [E.tug, -70], [E.tug + 7, 96], [E.tug + 13, -104], [E.tug + 18, 110], [E.tug + 23, -90], [E.let - 1, 0]], 0.75),
  flow(f, [[0, 0], [E.tug + 2, -30], [E.tug + 8, 44], [E.tug + 15, -48], [E.tug + 20, 50], [E.let - 1, 0]], 0.75),
  flow(f, [[0, 0], [E.tug + 1, -1], [E.tug + 9, 1.5], [E.tug + 15, -1.8], [E.tug + 20, 2], [E.let - 1, 0]], 0.75),
]);

const CARD = {w: 272, h: 350, gap: 22, y: 366};
const card = (i: number): Box => ({x: 89 + i * (CARD.w + CARD.gap), y: CARD.y, w: CARD.w, h: CARD.h, r: 30});

// ------------------------------------------------------------------------ the name at the end. The sea is inside its last letter
const BIG = 540;
const nameAt = (m: Wide) => ({x: (W - m('Sayso') * BIG) / 2, y: 150});
/** The hole of the o, as shares of the size of the letters. */
const O = {x: 0.135, y: 0.225, w: 0.307, h: 0.508};
const hole = (m: Wide): Box => ({x: nameAt(m).x + (m('Says') + O.x) * BIG, y: nameAt(m).y + O.y * BIG, w: O.w * BIG, h: O.h * BIG, r: (O.w * BIG) / 2});

// ------------------------------------------------------------------------ the sentence
const LINE = {size: 176, y: 132};
/** They are large, because they are the actors. */
const SIZE = 2;
/** From near a picture is as large as a window. `seenAt` is which one stands in the middle, and `pulled` how far the row has been pulled for that. */
const NEAR = {w: 640, h: 620, gap: 36, y: 350};
const seenAt = (f: number) => flow(f, [[0, 3], [E.look, 2], [E.look2, 1], [E.look3, 0], [E.doubt, 0.42], [E.sure, 0]], 0.85);
const pulled = (f: number, from: number) => (from - seenAt(f)) * (NEAR.w + NEAR.gap);
const nearCard = (i: number, f: number): Box => ({x: (W - NEAR.w) / 2 + (i - seenAt(f)) * (NEAR.w + NEAR.gap), y: NEAR.y, w: NEAR.w, h: NEAR.h, r: 40});
const mix = (a: Box, b: Box, k: number): Required<Box> => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k), r: lerp(a.r ?? 0, b.r ?? 0, k)});
/** A picture in the row, small and then near. */
const inRow = (i: number, f: number) => mix(flowBox(f, [[0, FULL], [E.let + (i ? 1 + i * 0.6 : 0), card(i)]], 0.5), nearCard(i, f), go(f, E.near, 0.42));
const lineAt = (m: Wide) => { const all = (m('Nobody') + m(' ') + m('decides.')) * LINE.size; const x = (W - all) / 2; return {x, verb: x + (m('Nobody') + m(' ')) * LINE.size}; };
const CHIP = {h: 196, pad: 44};
const chipAt = (m: Wide): Box => { const w = m('Ines') * LINE.size + 2 * CHIP.pad; return {x: lineAt(m).verb - 26 - w, y: LINE.y - 32, w, h: CHIP.h, r: CHIP.h / 2}; };
const TAG = {size: 42, h: 72, pad: 25};
const BUTTON: Box = {x: 770, y: 772, w: 380, h: 124, r: 62};

// ------------------------------------------------------------------------ the four of them
const gripOf = (d: Drag, gx: number, gy: number, to: number): Hold => ({from: d.at - 9, to, at: (f) => { const [x, y] = slide(d, f); return [x + gx, y + gy]; }});
const corner = (gx: number, gy: number, lean: [number, number]): Hold => ({from: E.tug - 2, to: E.let - 3, at: (f) => {
  const [x, y, r] = pull(f);
  const a = (r * Math.PI) / 180;
  const [ox, oy] = [gx - W / 2, gy - H / 2];
  return [W / 2 + ox * Math.cos(a) - oy * Math.sin(a) + x + lean[0], H / 2 + ox * Math.sin(a) + oy * Math.cos(a) + y + lean[1]];
}});
/** Where Ines waits when she is named: the corner of her tag, and the name begins its way there. */
const NAMED = [398, 837];
/** The sea: a card, the site, and the picture in the last letter. Ines carries it there, by this place in it. */
const sea = (f: number, m: Wide) => f < E.close - 14 ? mix(inRow(0, f), FULL, go(f, E.open, 0.42)) : flowBox(f, [[0, FULL], [E.close, hole(m)]], 0.4);
const CARRY = [0.33, 0.7];
/** Everybody else stands on the picture they want, and goes with it. */
const ON = [186, 215];
const stand = (i: number): Hold => ({from: E.near + 11, to: E.open - 1, at: (f) => { const b = nearCard(i, f); return [b.x + ON[0], b.y + ON[1]]; }});
const by = (i: number, f: number, as?: Way[3]): Way => [f, nearCard(i, f < E.look - 8 ? 0 : E.pick).x + ON[0], NEAR.y + ON[1], as];
/** She takes hold of the row and pulls the next picture to the middle. */
const GRAB = [540, 830];
const haul = (at: number, from: number): Hold => ({from: at - 4, to: at + 6, at: (f) => [GRAB[0] + pulled(f, from), GRAB[1]]});
const hauls = (at: number): Way[] => [[at - 8, GRAB[0], GRAB[1], {w: 0.85, over: 0}], [at, GRAB[0] + NEAR.w + NEAR.gap, GRAB[1], {w: 0.85, over: 0}]];
const WAYS: Record<Who, (m: Wide) => {ways: Way[]; holds: Hold[]; taps: number[]}> = {
  // first everywhere. She stops short of the button like everybody else
  ines: (m) => ({
    ways: [[-40, 1500, 640], [26, 1500, 800], [E.town - 2, 220, 520], [E.pool - 6, -200, 640], [E.again, 230, 560, {w: 0.72, over: 0}], [E.let + 1, 90, 640, {over: 0.2}],
      [E.all + 4, 250, 780], [E.nobody - 6, 852, 904, {w: 0.7}], [E.nobody + 13, 400, 790], [E.nobody + 34, NAMED[0] - 68, NAMED[1] - 92, {over: 0}],
      // she is named, and it takes her a moment
      [E.near + 3, GRAB[0] + 60, GRAB[1] + 40, {over: 0}], ...hauls(E.look), ...hauls(E.look2), ...hauls(E.look3), [E.doubt - 7, 1010, 830, {w: 0.7, over: 0}], [E.pick - 6, 985, 720, {w: 0.6, over: 0}],
      [E.go + 4, W * CARRY[0], H * CARRY[1]], [E.close + 3, 1500, 600, {over: 0}], [E.close + 17, 1610, 850], [E.last - 7, 1640, 620, {over: 0}], [E.last + 12, 1740, 800]],
    holds: [gripOf(DRAGS[0], 1500, 640, 18), gripOf(DRAGS[6], 230, 560, E.again + 7), corner(230, 560, [-14, 0]), haul(E.look, 3), haul(E.look2, 2), haul(E.look3, 1), {from: E.doubt - 4, to: E.sure + 6, at: (f) => [1010 + pulled(f, 0), 830]}, {from: E.close - 5, to: E.close + 8, at: (f) => { const b = sea(f, m); return [b.x + b.w * CARRY[0], b.y + b.h * CARRY[1]]; }}],
    taps: [E.tug + 1, E.look - 3, E.look2 - 3, E.look3 - 3, E.doubt - 3, E.pick, E.close - 4, E.last],
  }),
  // slow, straight, and sure. He is the one who gives it away
  bo: (m) => { const c = chipAt(m); return ({
    ways: [[0, 2100, 620], [E.town, 420, 620], [E.town + 22, 640, 800], [E.dune + 6, 1640, 620], [E.terrace - 7, 1560, -300], [E.terrace + 4, 460, -400], [E.pool, 460, 760, {w: 0.72}], [E.snow - 1, 560, 830], [E.tug - 1, 1650, 850, {w: 0.5}], [E.let + 3, 1700, 870],
      [E.all + 10, 1310, 830], [E.nobody + 1, 1196, 850], [E.grab - 7, lineAt(m).x + 250, LINE.y + 120, {w: 0.42}], [E.out, lineAt(m).x - 60, -60, {w: 0.42}],
      // the word goes out at the top with him, and he comes back with a name
      [E.take - 7, NAMED[0] + 102, NAMED[1] + 52, {w: 0.55}], [E.name, c.x + c.w * 0.62, c.y + c.h * 0.72, {w: 0.42}], by(1, E.near), by(1, E.look3), [E.go, 1490, 780], [E.close + 14, 1010, 890], [E.last + 2, 960, 870]],
    holds: [gripOf(DRAGS[1], 420, 620, E.town + 13), gripOf(DRAGS[4], 460, 760, E.pool + 6), corner(1650, 850, [14, 10]),
      {from: E.grab, to: E.out + 4, at: (f) => { const [x, y] = thrown(f); return [lineAt(m).x + 250 + x, LINE.y + 120 + y]; }},
      {from: E.take, to: E.flood - 1, at: (f) => { const b = chip(f, m); return [b.x + b.w * 0.62, b.y + b.h * 0.72]; }}, stand(1)],
    taps: [E.tug + 2, E.grab, E.take],
  }); },
  // never straight. Olu looks at everything
  olu: () => ({
    ways: [[0, 1600, -400], [E.dune, 1600, 360, {w: 0.56, bow: 0}], [E.dune + 22, 1330, 640], [E.terrace + 4, 1700, 800], [E.snow - 14, 1560, 1300], [E.snow, 1560, 480, {w: 0.72, bow: 0}], [E.tug, 1600, 220, {w: 0.5, bow: 0.1}], [E.let + 3, 1720, 640, {bow: 0}],
      [E.all + 12, 1650, 800], [E.nobody + 24, 1450, 880], [E.out, 1620, 790], by(2, E.near, {bow: -0.1, w: 0.42}), by(2, E.look3), [E.go + 2, 1660, 500], [E.close + 14, 1680, 250, {bow: 0}], [E.last + 4, 1680, 330]],
    holds: [gripOf(DRAGS[2], 1600, 360, E.dune + 13), gripOf(DRAGS[5], 1560, 480, E.snow + 6), corner(1600, 220, [14, -10]), stand(2)],
    taps: [E.tug + 3],
  }),
  // would rather not
  kit: () => ({
    ways: [[0, 2200, 800], [E.terrace, 130, 800, {w: 0.5}], [E.terrace + 15, 560, 830], [E.snow, 860, 860], [E.tug + 1, 230, 870, {w: 0.5}], [E.let + 1, 90, 900],
      [E.all + 14, 610, 860], [E.nobody + 27, 940, 908, {w: 0.34, bow: 0.16}], [E.nobody + 39, 700, 1220, {w: 0.8}], [E.out + 10, 650, 870, {w: 0.35}], by(3, E.near), [E.look3, 2300, 560], [E.go + 3, 1160, 790], [E.close + 15, 470, 870, {bow: 0.06}], [E.last + 5, 420, 860]],
    holds: [{...gripOf(DRAGS[3], 130, 800, E.terrace + 7), from: E.peek - 16}, corner(230, 870, [-14, 10]), stand(3)],
    taps: [E.tug + 4],
  }),
};
/** The word "Nobody", after somebody has taken it. */
const thrown = (f: number): [number, number] => [flow(f, [[0, 0], [E.out, -330]], 0.42), flow(f, [[0, 0], [E.out - 2, 26, 0.7], [E.out + 2, -470]], 0.42)];
/** Ines's name: it leaves her tag, is carried to the sentence, and is as large as the other words when it gets there. */
const chip = (f: number, m: Wide): Box => {
  const small = {w: m('Ines') * TAG.size + 2 * TAG.pad, h: TAG.h};
  const b = chipAt(m);
  const k = go(f, E.name, 0.42);
  const s = lerp(small.h / b.h, 1, k);
  return {x: lerp(NAMED[0], b.x, k), y: lerp(NAMED[1], b.y, go(f, E.name + 1.5, 0.42)), w: b.w * s, h: b.h * s, r: (b.h * s) / 2};
};

/** From this frame the frame has her colour, as far as the sentence goes. */
const OURS = E.flood + 6;

const Tag: React.FC<{who: Who; f: number; m: Wide}> = ({who, f, m}) => {
  const p = PEOPLE[who];
  // it is as wide as what is on it: the name, then the note word by word
  const n = p.note && f < E.open ? Math.floor((f - E.near - {kit: 5, olu: 9, bo: 13, ines: 0}[who]) / 4) + 1 : 0;
  const says = n < 1 ? p.name : n === 1 ? p.note!.split(' ')[0] : p.note!;
  return <div style={{width: m(says) * TAG.size + 2 * TAG.pad, height: TAG.h, borderRadius: TAG.h / 2, background: p.color, boxShadow: '0 0 0 4px #fff, 0 6px 14px rgba(0,0,0,.18)', ...sans(TAG.size, p.on), lineHeight: `${TAG.h}px`, paddingLeft: TAG.pad, boxSizing: 'border-box'}}>{says}</div>;
};
const Person: React.FC<{who: Who; f: number; m: Wide}> = ({who, f, m}) => {
  const {ways, holds, taps: at} = WAYS[who](m);
  const p = pose(f, ways, PEOPLE[who].temper, holds);
  const joy = {ines: 0, bo: 9, olu: 4, kit: 2}[who];
  const up = who === 'ines' ? hop(f, E.flood + 5, 60) + hop(f, E.flood + 16, 34, 9) : hop(f, E.go + 2 + joy) + hop(f, E.go + 14 + joy, 28, 9);
  // her name is in the sentence now, and not on her tag
  const bare = who === 'ines' && f >= E.take;
  return <Hand p={p} s={SIZE} up={up} down={taps(f, at)} ink={who === 'ines' && f >= OURS ? C.white : PEOPLE[who].color} edge={who === 'ines' && f >= OURS ? PEOPLE.ines.color : C.white}>{!bare && <Tag who={who} f={f} m={m} />}</Hand>;
};

// ------------------------------------------------------------------------ the film
const Pictures: React.FC<{f: number; m: Wide}> = ({f, m}) => {
  const now = f < E.let ? DRAGS.filter((d) => f >= (d.pic === 'terrace' ? E.peek : d.at) - 16) : [];
  const order = (p: Pic) => (f >= E.let - 6 ? (p === 'sea' ? 99 : PICS.indexOf(p)) : now.map((d) => d.pic).lastIndexOf(p));
  const [px, py, pr] = pull(f);
  return (
    <>
      {[...PICS].sort((a, b) => order(a) - order(b)).map((p) => {
        const i = PICS.indexOf(p);
        const mine = now.map((d) => d.pic).lastIndexOf(p);
        const d = mine >= 0 ? now[mine] : undefined;
        // the second time the sea comes in it lies on top, and nobody has seen it go from below
        const [dx, dy] = d && f < E.let ? slide(d, f) : [0, 0];
        if (!d && f < E.let && p !== 'snow') return null;
        const drop = p === 'sea' ? 0 : flow(f, [[0, 0], [E.go + 14, 900]], 0.6);
        const box = p === 'sea' ? sea(f, m) : inRow(i, f);
        const give = p === 'sea' ? 10 * press(f, E.pick) : 0;
        const b = {x: box.x + give, y: box.y + give, w: box.w - 2 * give, h: box.h - 2 * give, r: box.r};
        if (f > E.go + 20 && p !== 'sea') return null;
        if (d === undefined && (b.x > W || b.x + b.w < 0)) return null;
        const over = p === 'sea' ? [px, py, pr] : [0, 0, 0];
        // what is inside the o runs through all six once, and stays on hers
        const turn = f >= E.line - 4 && f < E.last ? PICS[(Math.floor((f - E.line + 4) / 3) + 1) % 6] : 'sea';
        const show = p === 'sea' ? turn : p;
        const talk = d && f < E.let - 4 && spoken(DRAGS.indexOf(d), f, m);
        // the site has its words in it from the moment it opens, and takes them with it when it closes
        const site = p === 'sea' && f >= E.open - 4 && b.w > 330 ? Math.min(b.w / W, b.h / 560) : 0;
        return (
          <div key={p} style={{...abs(b.x + dx + over[0], b.y + dy + over[1] + drop, b.w, b.h), borderRadius: f > E.close - 4 && p === 'sea' ? `${b.r}px / ${lerp(b.r, b.h / 2, go(f, E.close))}px` : b.r, overflow: 'hidden', transform: `rotate(${over[2]}deg)`,
            boxShadow: f < E.let ? '0 0 90px 10px rgba(0,0,0,.38)' : `0 16px 38px rgba(10,25,50,${0.18 * (1 - go(f, E.close, 0.6))})`}}>
            <Photo name={show} w={b.w} h={b.h} fx={FOCUS[show][0]} fy={FOCUS[show][1]} />
            {talk && <div style={{...abs(...d.put), ...serif(d.size, d.ink)}}>{d.say}</div>}
            {site > 0 && <div style={{...abs(0, 0, W, 560), transform: `scale(${site})`, transformOrigin: '0 0'}}>
              <div style={{...abs(100, 96), ...serif(250, '#04332F')}}>Go somewhere.</div>
              <div style={{...abs(106, 392, 330, 112), borderRadius: 56, background: '#04332F', display: 'grid', placeItems: 'center', ...sans(50, C.white)}}>Book a trip</div>
            </div>}
          </div>
        );
      })}
    </>
  );
};
/** Her colour comes out of her name, as a disc. */
const floodOf = (f: number) => go(f, E.flood + 6, 0.34) * 2300;
const Sentence: React.FC<{f: number; m: Wide}> = ({f, m}) => {
  if (f < E.all) return null;
  const {x, verb} = lineAt(m);
  const mine = f >= OURS;
  if (f < E.nobody) return <div style={{...abs(0, LINE.y + 14, W), ...serif(150), textAlign: 'center'}}>{'Everybody has a favourite.'.split(' ').map((w, i) => <span key={w} style={seen(f >= E.all + i * 3)}>{i ? ' ' : ''}{w}</span>)}</div>;
  const [dx, dy] = f < E.grab ? [0, 0] : thrown(f);
  const b = chip(f, m);
  const [home, flood] = [chipAt(m), floodOf(f)];
  const blank = ramp(f, E.out + 2, E.out + 9);
  return (
    <>
      <div style={{...abs(verb, LINE.y), ...serif(LINE.size), ...seen(f >= E.nobody + 4 && flood < 1500)}}>decides.</div>
      {/* white where the colour is, and ink where it is not yet */}
      {flood > 1 && <div style={{...abs(verb, LINE.y), ...serif(LINE.size, C.white), clipPath: `circle(${flood}px at ${home.x + home.w / 2 - verb}px ${home.y + home.h / 2 - LINE.y}px)`}}>decides.</div>}
      {blank > 0 && f < E.flood - 6 && <div style={{...abs(chipAt(m).x + 12, LINE.y + 158, (chipAt(m).w - 24) * blank, 7), background: C.ink, borderRadius: 4}} />}
      {f < E.out + 14 && <div style={{...abs(x + dx, LINE.y + dy), ...serif(LINE.size), transform: `rotate(${flow(f, [[0, 0], [E.out, -7]], 0.42)}deg) scale(${1 + 0.05 * go(f, E.grab, 0.8)})`, transformOrigin: '250px 120px'}}>Nobody</div>}
      {f >= E.take && <div style={{...abs(b.x, b.y, b.w, b.h), borderRadius: b.r, background: mine ? C.white : PEOPLE.ines.color, boxShadow: mine ? undefined : '0 0 0 4px #fff, 0 14px 34px rgba(0,0,0,.22)'}}>
        <div style={{...abs((CHIP.pad * b.h) / CHIP.h, (32 * b.h) / CHIP.h), ...serif(LINE.size, mine ? PEOPLE.ines.color : C.white), transform: `scale(${b.h / CHIP.h})`, transformOrigin: '0 0'}}>Ines</div>
      </div>}
    </>
  );
};
const End: React.FC<{f: number; m: Wide}> = ({f, m}) => {
  if (f < E.spell) return null;
  const {x, y} = nameAt(m);
  return (
    <>
      <div style={{...abs(x, y), ...serif(BIG, C.white)}}>{NAME.split('').map((c, i) => <span key={i} style={seen(f >= E.spell + i * 2)}>{c}</span>)}</div>
      <div style={{...abs(0, 752, W), ...serif(100, C.white), textAlign: 'center'}}>{'One question. One name.'.split(' ').map((w, i) => <span key={i} style={seen(f >= E.line + [0, 3, 15, 18][i])}>{i ? ' ' : ''}{w}</span>)}</div>
    </>
  );
};

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const m = useWide();
  if (!m) return <AbsoluteFill style={{background: C.ground}} />;
  const from = chipAt(m);
  const flood = floodOf(f);
  const button = {...BUTTON, y: flow(f, [[0, 1140], [E.all + 5, BUTTON.y], [E.flood + 6, 1140]], 0.46)};
  const people: Who[] = ['olu', 'kit', 'bo', 'ines'];
  return (
    <AbsoluteFill style={{background: C.ground, overflow: 'hidden'}}>
      {flood > 1 && <div style={{...abs(from.x + from.w / 2 - flood, from.y + from.h / 2 - flood, 2 * flood, 2 * flood), borderRadius: '50%', background: PEOPLE.ines.color}} />}
      {button.y < H && <div style={{...abs(button.x, button.y, button.w, button.h), borderRadius: button.r, background: C.ink, display: 'grid', placeItems: 'center', ...sans(58, C.white)}}>Choose</div>}
      <Pictures f={f} m={m} />
      {f < E.open - 4 && <Sentence f={f} m={m} />}
      <End f={f} m={m} />
      {people.map((who) => <Person key={who} who={who} f={f} m={m} />)}
      <Mix />
    </AbsoluteFill>
  );
};
