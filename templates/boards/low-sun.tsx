import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {filmFonts} from '../../../../src/engine/fonts';
import type {Look} from '../../../../src/engine/look';
import {useWidths} from '../../../../src/engine/measure';
import {clamp01, ease, lerp, ramp} from '../../../../src/engine/motion';
import {Sunlit, type Thing} from '../../../../src/engine/Sunlit';
import {blend, type Cut, slab, type Sun, type View} from '../../../../src/engine/sun';
import fonts from '../../fonts.json';

// The taste is Low sun (docs/tastes/low-sun.md): a thing stands in the way of a low sun, and its shadow says what the thing itself does not.
// Here a card on a bakery's shelf says "2 kg left". Its shadow says whose bread that is. One press, the card lies down, and the sun is back.

const F = filmFonts('__ID__', fonts);

const SAY = {
  shadow: ['Sunday’s', 'bread.'], // PLACEHOLDER: what is lost if nobody acts, in two short lines. Never the name of the feature
  sun: ['Sunday', 'is sorted.'], // PLACEHOLDER: the same place when it is done. Begin with the same word
  press: 'Order two sacks', // PLACEHOLDER: the control people know from your product, with its own words
};
type Item = {name: string; have: number; need: number; from: string};
/** The one that is in the way comes first. What stands high is what is short, so the numbers draw the picture: keep them true. */
const CASE: Item[] = [
  {name: 'Rye flour', have: 2, need: 30, from: 'Hale Mill'}, // PLACEHOLDER: the one thing in your product that holds up everything else
  {name: 'Sea salt', have: 5, need: 3, from: 'Orde & Son'}, // PLACEHOLDER: a neighbour that is fine
  {name: 'Butter', have: 6, need: 10, from: 'Low Farm'}, // PLACEHOLDER: a neighbour that is a little short
  {name: 'Sunflower seed', have: 3, need: 4, from: 'Orde & Son'}, // PLACEHOLDER: and so on, as many as your screen really shows
  {name: 'Strong white', have: 80, need: 64, from: 'Hale Mill'}, // PLACEHOLDER
];
const amount = (n: number) => `${n} kg`; // PLACEHOLDER: how your product writes its numbers
const CARD = {
  before: `${amount(CASE[0].have)} left`, // PLACEHOLDER: the state, as the product says it
  after: '30 kg on Friday', // PLACEHOLDER: the state after the press
};
const DETAIL = {
  list: 'For the weekend', // PLACEHOLDER: the name of the list, as it is in the product
  title: 'Sunday needs 30 kg', // PLACEHOLDER: what the open item is about
  rows: [['Seeded rye', '24 loaves', '12 kg'], ['Dark rye', '18 loaves', '13.5 kg'], ['Rye rolls', '90', '4.5 kg']], // PLACEHOLDER: real rows that add up to the title
  note: 'Two 15 kg sacks from Hale Mill, here on Friday', // PLACEHOLDER: what the press will do, before anybody presses
};
const INK = {
  ground: '#FBD08A', // PLACEHOLDER: your warm colour, as the sun makes it. For a cold brand turn it round: cold page, warm shade
  shade: '#5A52CC', // PLACEHOLDER: straight across the wheel from the ground, never grey. The page is multiplied by it
  early: '#8A7CFF', // PLACEHOLDER: the same shade earlier in the day, for a screen people have to read
  rim: '#FF7A3D', // PLACEHOLDER: the thin warm edge of every shadow
  paper: '#FFF6E2', // PLACEHOLDER: what the parts are made of in the sun
  back: '#EFA061', // PLACEHOLDER: the same paper with the sun behind it: warmer and deeper
  ink: '#2A1744', // PLACEHOLDER: the first ink, the darkest form of the shade
  soft: '#6B4760', // PLACEHOLDER: the second ink
  press: '#F2542D', // PLACEHOLDER: the one colour that is held back. Only what can be pressed has it
};

/** Everything below takes its colour, line, corner and letters from here, the screen of the product too: that is why it belongs to the place. */
export const LOOK = {grounds: [INK.ground, INK.shade], surface: INK.paper, ink: INK.ink, soft: INK.soft, accent: INK.press, line: INK.ink, rule: 3, corner: 10, voice: F.voice, weight: 500, size: 44, inks: {back: INK.back, early: INK.early, rim: INK.rim}} satisfies Look;

const words = (size: number, color = LOOK.ink): React.CSSProperties => ({fontFamily: LOOK.voice, fontWeight: LOOK.weight, fontSize: size, lineHeight: 1.1, letterSpacing: '-0.02em', color, whiteSpace: 'nowrap'});
const font = (size: number) => `${LOOK.weight} ${size}px ${LOOK.voice}`;

/** The light that everything here shares. A larger `size` is a softer evening, and it eats small letters. */
const LIGHT = {ground: LOOK.grounds[0], shade: LOOK.grounds[1], rim: LOOK.inks.rim, size: 0.0047};

const Press: React.FC = () => <div style={{...words(LOOK.size, LOOK.surface), height: '100%', display: 'grid', placeItems: 'center'}}>{SAY.press}</div>;
const press = (x: number, y: number, tall: number, flat = 0): Thing => {
  const box = [x, y, 400, 104] as const;
  return {id: 'press', shape: slab(...box, LOOK.corner), box, tall, flat, top: LOOK.accent, side: blend(LOOK.accent, LOOK.grounds[1], 0.55), face: <Press />};
};

// ---- The key picture and the move are one place: cards on a shelf, seen from above. ----

/** One card: how wide, and how high when it stands. Its shadow is the page the words are written on, so it may not be small. */
const W = 880;
const H = 400;
/** The line the cards stand on, and the left edge of the one that stands. It is off the middle, because its shadow leans the other way. */
const FOOT = 448;
const LEFT = 590;
/** Card is not nothing: this much of it still stands up when it lies. */
const THICK = 5;
/** How far up the page a thing 1 px tall shows its top. At 0.88 the letters on a standing card keep their shape. */
const HOME: View = {x: 960, y: 540, zoom: 1, lift: 0.88};
/** The sun may stand anywhere behind the things, but it never moves without a reason. Here it stands so that the shadow is one and a half
 * times as long as the card is high, which is room for two lines, and still ends inside the frame. */
const LOW: Sun = [-0.5, 1.46];

const Card: React.FC<{item: Item; done?: number; right?: boolean}> = ({item, done = 0, right}) => (
  <div style={{position: 'absolute', inset: 0, padding: '36px 56px', display: 'flex', flexDirection: 'column', textAlign: right ? 'right' : 'left'}}>
    <div style={words(104)}>{item.name}</div>
    <div style={{...words(68), height: 80, marginTop: 14, overflow: 'hidden'}}>
      {/* the state rolls over, driven by the press: a word never blinks into another */}
      <div style={{transform: `translateY(${-80 * done}px)`}}>
        <div style={{height: 80}}>{item === CASE[0] ? CARD.before : amount(item.have)}</div>
        <div style={{height: 80}}>{CARD.after}</div>
      </div>
    </div>
    <div style={{...words(LOOK.size, LOOK.soft), marginTop: 'auto'}}>{item.from}</div>
  </div>
);

/** A neighbour lies flat, in the sun. The frame cuts it: there are more of them than we can see. */
const lying = (item: Item, x: number, right = false): Thing => {
  const box = [x, FOOT - H, W, H] as const;
  return {id: item.name, shape: slab(...box, LOOK.corner), box, tall: THICK, top: LOOK.surface, side: LOOK.inks.back, face: <Card item={item} right={right} />};
};

/** What the shelf looks like at one moment. Every number is 0 before and 1 after: `down` the card, `pressed`, `said` the state on the card,
 * `gone` the control, `come` the second sentence. */
const Shelf: React.FC<{down?: number; pressed?: number; said?: number; gone?: number; come?: number; sun?: Sun}> = ({down = 0, pressed = 0, said = 0, gone = 0, come = 0, sun = LOW}) => {
  const lines = [...SAY.shadow, ...SAY.sun];
  const wide = useWidths(lines.map((text) => ({text, font: font(100)})));
  if (!wide) return null;
  // both sentences have one size and one seat: they are the same place in another light. The longest line decides, and it stays inside the shadow
  const size = Math.min(196, (100 * (W - 150)) / Math.max(...wide));
  const cuts = ([a, b]: string[]): Cut[] => [{text: a, font: font(size), x: 78, y: 236}, {text: b, font: font(size), x: 78, y: 236 + size * 1.08}];
  // the card falls over backwards round its foot, and all of this follows from its angle: how high it looks, how long its shadow is, when the sun is on its face
  const angle = ((1 - down) * Math.PI) / 2;
  const tall = H * lerp(1, HOME.lift, Math.sin(angle));
  const edge = THICK * HOME.lift * (1 - Math.sin(angle));
  const long = Math.max(THICK / H, Math.sin(angle) - Math.cos(angle) / sun[1]);
  const high = Math.atan(1 / sun[1]);
  const lit = clamp01(Math.sin(high - angle) / Math.sin(high));
  const lean = (sun[0] / sun[1]) * 236;
  const second = cuts(SAY.sun).map((c) => ({...c, x: LEFT + lean + 78, y: FOOT + ('y' in c ? c.y : 0)})) as Cut[];
  return (
    <Sunlit
      {...LIGHT}
      sun={sun}
      view={HOME}
      things={[lying(CASE[1], LEFT - W - 44, true), lying(CASE[2], LEFT + W + 44), press(1430, 838, lerp(30, 7, pressed) * (1 - gone), gone)]}
      walls={[{at: [LEFT, FOOT], w: W, h: H * sun[1], reach: sun[1], up: long, cuts: long > 0.03 ? cuts(SAY.shadow) : []}]}
      plates={come > 0 ? [{high: lerp(2600, 12, come), thin: 1 - clamp01(come * 1.6), cuts: second}] : []}
    >
      {/* the shelf: the only line on the page, and everything stands on it */}
      <div style={{position: 'absolute', left: -200, top: FOOT - LOOK.rule, width: 2400, height: LOOK.rule, background: LOOK.line}} />
      <div style={{position: 'absolute', left: LEFT, top: FOOT - H, width: W, height: H, transformOrigin: '50% 100%', transform: `translateY(${-edge}px) scaleY(${tall / H})`, borderRadius: LOOK.corner, background: blend(LOOK.inks.back, LOOK.surface, lit), boxShadow: `inset 0 5px ${LOOK.surface}, 0 ${edge}px ${LOOK.inks.back}`}}>
        <Card item={CASE[0]} done={said} />
      </div>
    </Sunlit>
  );
};

/** The key picture: the card is small, what it costs is large, and the words are the only light in its shadow. */
export const Key: React.FC = () => <Shelf />;

/** Every frame number of the move. Each thing begins because the one before it has arrived, and the last 24 frames are rest.
 * The first sentence has more than a second before the press: words made of light are slower to read than ink. */
const AT = {press: 36, pressed: 41, said: 52, tip: 46, flat: 71, gone: 79, come: 64, sharp: 96};
export const frames = 120;

export const Move: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Shelf
      // while somebody reads, the sun creeps. It is the only thing that moves before the press
      sun={[lerp(LOW[0] - 0.05, LOW[0], ramp(f, 0, AT.press, ease.sway)), LOW[1]]}
      pressed={ramp(f, AT.press, AT.pressed, ease.out)}
      said={ramp(f, AT.pressed, AT.said, ease.inOut)}
      down={ramp(f, AT.tip, AT.flat, ease.inOut)}
      gone={ramp(f, AT.flat, AT.gone, ease.leave)}
      come={ramp(f, AT.come, AT.sharp, ease.arrive)}
    />
  );
};

// ---- The product at work: its list and its open item, straight from above, in the same sun. ----

/** The list. A row is as high as what is missing, so the longest shadow is the first thing to do, and nobody had to write "urgent". */
const ROW = {x: 96, y: 318, w: 720, h: 108, step: 146};
const PER_KG = 14;
/** The open item lies where the longest shadow ends: the shadow points at what it is about. */
const SHEET = {x: 960, y: 122, w: 864, h: 652};
const SIDE: Sun = [1.35, 0.42];
/** Less lift here, or a high row hides the one above it. */
const DESK: View = {x: 960, y: 540, zoom: 1, lift: 0.22};
/** Most is missing on top, as the product sorts it. So the shadow falls down the list and across to the open item. */
const ORDER = [0, 2, 3, 1, 4];
/** Earlier in the day than the key picture: the shade is lighter, because people have to read what lies in it. */
const DAY = {...LIGHT, shade: LOOK.inks.early};

const Row: React.FC<{item: Item}> = ({item}) => (
  <div style={{height: '100%', padding: '0 36px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
    <span style={words(LOOK.size)}>{item.name}</span>
    <span style={words(LOOK.size * 0.8, item.have < item.need ? LOOK.ink : LOOK.soft)}>{item.have < item.need ? `${amount(item.need - item.have)} short` : 'enough'}</span>
  </div>
);
const Sheet: React.FC = () => (
  <div style={{padding: '52px 56px'}}>
    <div style={words(LOOK.size * 1.5)}>{DETAIL.title}</div>
    <div style={{marginTop: 34, borderTop: `${LOOK.rule}px solid ${LOOK.line}`}}>
      {DETAIL.rows.map(([what, many, much]) => (
        <div key={what} style={{display: 'grid', gridTemplateColumns: '1fr 200px 150px', alignItems: 'center', height: 112, borderBottom: `${LOOK.rule / 2}px solid ${LOOK.line}`}}>
          <span style={words(LOOK.size * 0.9)}>{what}</span>
          <span style={words(LOOK.size * 0.75, LOOK.soft)}>{many}</span>
          <span style={{...words(LOOK.size * 0.9), textAlign: 'right'}}>{much}</span>
        </div>
      ))}
    </div>
    <div style={{...words(LOOK.size * 0.75), marginTop: 40}}>{DETAIL.note}</div>
  </div>
);

export const Use: React.FC = () => {
  const sheet = [SHEET.x, SHEET.y, SHEET.w, SHEET.h] as const;
  const rows = ORDER.map((n, i): Thing => {
    const item = CASE[n];
    const box = [ROW.x, ROW.y + i * ROW.step, ROW.w, ROW.h] as const;
    return {id: item.name, shape: slab(...box, LOOK.corner), box, tall: 6 + PER_KG * Math.max(0, item.need - item.have), top: LOOK.surface, side: LOOK.inks.back, face: <Row item={item} />};
  });
  return (
    <AbsoluteFill>
      <Sunlit {...DAY} sun={SIDE} view={DESK} things={[...rows, {id: 'sheet', shape: slab(...sheet, LOOK.corner), box: sheet, tall: 8, top: LOOK.surface, side: LOOK.inks.back, face: <Sheet />}, press(SHEET.x + SHEET.w - 400, 882, 34)]}>
        <div style={{...words(LOOK.size * 1.5), position: 'absolute', left: ROW.x, top: 110}}>{DETAIL.list}</div>
      </Sunlit>
    </AbsoluteFill>
  );
};
