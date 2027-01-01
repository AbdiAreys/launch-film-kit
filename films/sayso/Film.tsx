// One question, four people. The hands are the actors: each has a temper of its own (src/engine/hands.tsx). The product is one sentence with a name in it.
// places.ts says where everything is, and Turns.tsx is the peak.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {flow, go, struck} from '../../src/engine/flow';
import {Hand, hop, pose, taps, type Way} from '../../src/engine/hands';
import {press, ramp} from '../../src/engine/motion';
import {C, Card, DARK, H, Mix, NAME, PEOPLE, PICS, SITE, W, abs, label, say, seen, useWide, type Pic, type Who, type Wide} from './kit';
import {BIG, BUTTON, CHIP, FULL, LINE, ON_TOP, PRESSES, SEAT, SIZE, TAG, WANTS, WAYS, chip, chipAt, hole, inRow, lineAt, nameAt, nearCard, pressed, ringAt, sea, thrown, thrownOpen, thumb} from './places';
import {E} from './timing';
import {TAPS, TURNS, Turns, turnAt} from './Turns';

// ------------------------------------------------------------------------ the picker, until it stops
/** The terraces are the lightest and the busiest of the six. As large as the frame the whole photograph is darker, so that a white line reads on it as on the others. */
const dusk = (pic: Pic) => pic === 'terrace' && <div style={{position: 'absolute', inset: 0, background: 'rgba(0,0,0,.34)'}} />;
const Picker: React.FC<{f: number}> = ({f}) => {
  if (f > E.let) return null;
  const n = pressed(f);
  const b = thrownOpen(n, f);
  const [now, before] = [WANTS[PRESSES[n].who], WANTS[PRESSES[Math.max(0, n - 1)].who]];
  const ring = thumb(ringAt(f));
  const said = PRESSES[n].said;
  // a line is there when its picture has the whole frame, and it goes when the next one is pressed
  const all = b.x <= 0 && b.x + b.w >= W && b.y <= 0 && b.y + b.h >= H;
  return (
    <>
      <Card b={FULL} name={before}>{dusk(before)}</Card>
      <Card b={b} name={now} shadow={all ? 'none' : '0 0 90px 10px rgba(0,0,0,.34)'}>{dusk(now)}</Card>
      {said && all && <div style={{...abs(...said.put), ...say(said.size, said.ink)}}>{said.line}</div>}
      {PICS.map((pic, i) => { const g = 7 * taps(f, PRESSES.filter((q) => WANTS[q.who] === pic).map((q) => q.at)); const t = thumb(i); return <Card key={pic} b={{...t, x: t.x + g, y: t.y + g, w: t.w - 2 * g, h: t.h - 2 * g}} name={pic} shadow="0 10px 30px rgba(0,0,0,.28)" />; })}
      <div style={{...abs(ring.x - 11, ring.y - 11, ring.w + 22, ring.h + 22), borderRadius: 37, boxShadow: `inset 0 0 0 7px ${C.white}, 0 10px 30px rgba(0,0,0,.25)`}} />
    </>
  );
};

// ------------------------------------------------------------------------ the six in a row, and hers as the site
const SHADOW = '0 16px 38px rgba(10,25,50,.18)';
const Pictures: React.FC<{f: number}> = ({f}) => {
  if (f <= E.let || f > E.ask[0]) return null;
  const big = sea(f);
  const give = 10 * press(f, E.pick);
  const b = {x: big.x + give, y: big.y + give, w: big.w - 2 * give, h: big.h - 2 * give, r: big.r};
  const order = PICS.map((_, i) => i).filter((i) => i !== ON_TOP).concat(ON_TOP);
  // from near the row goes round: left of the first picture comes the last one
  if (f > E.near + 12) order.unshift(-1);
  return (
    <>
      {order.map((i) => { const c = i < 0 ? {...nearCard(i, f), r: 40} : inRow(i, f); return (i === 0 && f >= E.pick) || c.x > W || c.x + c.w < 0 ? null : <Card key={i} b={c} name={PICS[(i + 6) % 6]} shadow={SHADOW} />; })}
      {f >= E.pick && <Card b={b} name="sea" shadow={SHADOW}>
        {f > E.pick && <div style={{...abs(0, 0, W, 560), transform: `scale(${Math.min(b.w / W, b.h / 560)})`, transformOrigin: '0 0'}}>
          <div style={{...abs(100, 60), ...say(230, DARK)}}>{SITE.first}</div>
          <div style={{...abs(106, 352, 344, 116), borderRadius: 58, background: DARK, display: 'grid', placeItems: 'center', ...label(50, C.white)}}>{SITE.button}</div>
        </div>}
      </Card>}
    </>
  );
};

// ------------------------------------------------------------------------ the sentence
/** Her colour comes out of her name, as a disc. */
const floodOf = (f: number) => struck(f, E.flood, 0.42) * 1900;
const Sentence: React.FC<{f: number; m: Wide}> = ({f, m}) => {
  if (f < E.all || f > E.pick) return null;
  const {x, verb} = lineAt(m);
  const mine = f > E.flood;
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
      {blank > 0 && f < E.flood - 4 && <div style={{...abs(home.x + 12, LINE.y + 164, (home.w - 24) * blank, 8), background: C.ink, borderRadius: 4}} />}
      {f < E.out + 14 && <div style={{...abs(x + dx, LINE.y + dy), ...say(LINE.size), transform: `rotate(${flow(f, [[0, 0], [E.out, -7]], 0.34)}deg) scale(${1 + 0.05 * go(f, E.grab, 0.5)})`, transformOrigin: '250px 120px'}}>Nobody</div>}
      {f >= E.take && <div style={{...abs(b.x, b.y, b.w, b.h), borderRadius: b.r, background: mine ? C.white : PEOPLE.ines.color, boxShadow: mine ? undefined : '0 0 0 4px #fff, 0 14px 34px rgba(0,0,0,.22)'}}>
        <div style={{...abs((CHIP.pad * b.h) / CHIP.h, (CHIP.up * b.h) / CHIP.h), ...say(LINE.size, mine ? PEOPLE.ines.color : C.white), transform: `scale(${b.h / CHIP.h})`, transformOrigin: '0 0'}}>Ines</div>
      </div>}
    </>
  );
};
const End: React.FC<{f: number; m: Wide}> = ({f, m}) => {
  if (f < E.spell) return null;
  const {x, y} = nameAt(m);
  // what is inside the o runs through all six once, and stays on hers
  const show = f >= E.line && f < E.line + 6 * 4 ? PICS[(Math.floor((f - E.line) / 4) + 1) % 6] : 'sea';
  return (
    <>
      {show !== 'sea' && <Card b={hole(m)} name={show} />}
      <div style={{...abs(x, y), ...say(BIG, C.white)}}>{NAME}</div>
      <div style={{...abs(0, 742, W), ...say(92, C.white), textAlign: 'center'}}>{'One question. One name.'.split(' ').map((w, i) => <span key={i} style={seen(f >= E.line + [0, 3, 15, 18][i])}>{i ? ' ' : ''}{w}</span>)}</div>
    </>
  );
};

// ------------------------------------------------------------------------ the hands
/** It is as wide as what is on it: the name, and from near the whole of what they think. */
const onTag = (who: Who, f: number, m: Wide) => {
  const p = PEOPLE[who];
  const says = p.note && f <= E.pick && f >= E.near + {olu: 4, bo: 9, kit: 14, ines: 0}[who] ? p.note : p.name;
  return {says, w: m.tagged(says) * TAG.size + 2 * TAG.pad};
};
const Tag: React.FC<{who: Who; f: number; m: Wide}> = ({who, f, m}) => {
  const p = PEOPLE[who];
  const {says, w} = onTag(who, f, m);
  return <div style={{width: w, height: TAG.h, borderRadius: TAG.h / 2, background: p.color, boxShadow: '0 0 0 4px #fff, 0 6px 14px rgba(0,0,0,.18)', ...label(TAG.size, p.on), lineHeight: `${TAG.h}px`, paddingLeft: TAG.pad, boxSizing: 'border-box'}}>{says}</div>;
};
const Person: React.FC<{who: Who; f: number; m: Wide}> = ({who, f, m}) => {
  const {ways, holds, taps: at} = WAYS[who](m);
  const {color, temper} = PEOPLE[who];
  const mine = who === 'ines' && f > E.flood;
  const jump = E.joy[{bo: 3, kit: 1, olu: 2, ines: 0}[who]];
  // her name is in the sentence now, and not on her tag
  const bare = who === 'ines' && f >= E.take;
  const p = pose(f, ways, temper, holds);
  // a tag is there when all of it is in the frame: nobody reads half a name
  const [left, top] = [p.x + 34 * SIZE + p.tag[0], p.y + 46 * SIZE + p.tag[1]];
  const whole = left > 4 && top > 4 && left + onTag(who, f, m).w < W - 4 && top + TAG.h < H - 4;
  return <Hand p={p} s={SIZE} up={hop(f, jump, 110, 18)} down={taps(f, at)} ink={mine ? C.white : color} edge={mine ? color : C.white}>{!bare && whole && <Tag who={who} f={f} m={m} />}</Hand>;
};
/** The hand of the one who has the say: first Bo's, and in the end hers. */
const LEAVES: Way[] = [[0, ...SEAT], [E.last - 13, 1600, 584, {w: 0.24, bow: -0.1}]];
const Say: React.FC<{f: number}> = ({f}) => { const {color, on} = TURNS[turnAt(f)].by; return <Hand p={pose(f, LEAVES, PEOPLE.ines.temper)} s={SIZE} down={taps(f, [...TAPS, E.last])} ink={on} edge={color} />; };

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const m = useWide();
  if (!m) return <AbsoluteFill style={{background: C.ground}} />;
  const from = chipAt(m);
  const flood = floodOf(f);
  const people: Who[] = ['olu', 'kit', 'bo', 'ines'];
  return (
    <AbsoluteFill style={{background: C.ground, overflow: 'hidden'}}>
      {f > E.let && flood < 1500 && <div style={{...abs(BUTTON.x, BUTTON.y, BUTTON.w, BUTTON.h), borderRadius: BUTTON.r, background: C.ink, display: 'grid', placeItems: 'center', ...label(58, C.white)}}>Choose</div>}
      {flood > 1 && <div style={{...abs(from.x + from.w / 2 - flood, from.y + from.h / 2 - flood, 2 * flood, 2 * flood), borderRadius: '50%', background: PEOPLE.ines.color}} />}
      <Picker f={f} />
      <Pictures f={f} />
      <Sentence f={f} m={m} />
      {f <= E.ask[0] && people.filter((who) => f < E.ask[0] || who !== 'bo').map((who) => <Person key={who} who={who} f={f} m={m} />)}
      <Turns f={f} m={m} />
      <End f={f} m={m} />
      {f >= E.ask[0] && <Say f={f} />}
      <Mix />
    </AbsoluteFill>
  );
};
