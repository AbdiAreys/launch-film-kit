// PLACEHOLDER FILE: what a made-up product has on its screens. A finder of houses that stand alone does not exist; its photographs do (assets/pictures/starter).
// Learn from it how much a real screen holds, put the product's own screens in product.tsx, and delete this file.
import React from 'react';
import {at, Button, Count, Icon, Txt, useSkin} from '../../src/engine/app/core';
import {Bars, Grid, Heading, Line as Graph, Quotes, Stats, Timeline, type PageSection} from '../../src/engine/app/Page';
import {Slider, Toggle} from '../../src/engine/app/parts';
import {cl, keyed, land, part, tint} from '../../src/engine/app/skin';
import {Shot} from './product';

export type Place = {name: string; where: string; far: number; photo: string; fy?: number};
/** The houses: how far the next person is, in km. */
export const PLACES: readonly Place[] = [
  {name: 'Glass House', where: 'High plateau', far: 14, photo: 'inside', fy: 0.42},
  {name: 'Old Lodge', where: 'Pine village, last street', far: 1, photo: 'lodge'},
  {name: 'Spruce Point', where: 'North shore of the lake', far: 9, photo: 'spruce'},
  {name: 'Brick Hearth', where: 'Farm at the river bend', far: 3, photo: 'hearth'},
  {name: 'Long Pier', where: 'East bank, by boat', far: 11, photo: 'pier'},
  {name: 'Reed Camp', where: 'Dry river, east side', far: 7, photo: 'reed'},
  {name: 'Top Deck', where: 'Above the tree line', far: 5, photo: 'deck'},
];
/** What is on the wall at first, and after each step of the slider and the switch, two to a row. Each house keeps to its own column, so that no picture passes over another. */
export const SHOWN: readonly (readonly number[])[] = [[1, 3, 0, 6, 5, 4], [0, 3, 5, 6, 2, 4], [0, 6, 5, 4, 2], [0, 4, 5, 2], [0, 4]];
export const COUNT = [214, 131, 77, 38, 6];
const KM = [0, 3, 5, 7, 7];
/** How many houses stand at each distance: the slider lies under them. */
const SPREAD = [30, 41, 38, 27, 22, 15, 11, 9, 7, 5, 4, 3, 2];

/** The left side of the search. `steps` are the frames the slider passes a mark, `tick` is the switch. */
export const Search: React.FC<{f: number; steps: readonly number[]; tick: number; w: number}> = ({f, steps, tick, w}) => {
  const k = useSkin();
  const count = keyed(f, [[-30, COUNT[0]], ...steps.flatMap((s, i) => [[s - 1, COUNT[i]], [s + 7, COUNT[i + 1]]] as const), [tick, COUNT[3]], [tick + 8, COUNT[4]]]);
  const km = keyed(f, [[steps[0] - 10, KM[0]], ...steps.map((s, i) => [s, KM[i + 1]] as const)]);
  const p = knob(f, steps);
  const on = land(f, tick, tick + 7);
  return (
    <>
      <Count x={0} y={178} s={184} v={Math.round(count)} />
      <Txt x={4} y={232} s={31} c={k.soft}>houses that stand alone</Txt>
      <div style={at(0, 300, {width: w, height: 168})}>
        {SPREAD.map((v, i) => {
          const x = (i / SPREAD.length) * w;
          const past = cl((i + 1) / SPREAD.length - p + 0.5 / SPREAD.length > 0 ? 1 : 0);
          return <div key={i} style={at(x + 3, 160 - v * 3.7, {width: w / SPREAD.length - 6, height: v * 3.7, borderRadius: 5, background: past ? k.accent : tint(k.ink, 0.16)})} />;
        })}
      </div>
      <Slider x={0} y={474} w={w} p={p} />
      <Txt x={0} y={538} s={24} c={k.soft}>Next person</Txt>
      <Txt x={w} y={538} s={24} a="r">{`at least ${Math.round(km)} km away`}</Txt>
      {([['wifi', 'No signal', on], ['flame', 'A stove', 1], ['moon', 'Dark sky', 1], ['car', 'Road all the way', 0]] as const).map(([icon, text, v], i) => (
        <div key={text} style={at(0, 596 + i * 78, {width: w, height: 78, borderTop: `1.4px solid ${k.line}`})}>
          <Icon n={icon} s={30} c={v > 0.5 ? k.accent : k.dim} x={2} y={24} />
          <Txt x={52} y={49} s={27} c={v > 0.5 ? k.ink : k.soft}>{text}</Txt>
          <Toggle x={w - 66} y={21} s={36} p={v} />
        </div>
      ))}
    </>
  );
};
/** How far along its rail the slider is. */
export const knob = (f: number, steps: readonly number[]) => keyed(f, [[steps[0] - 10, 0.02], ...steps.map((s, i) => [s, KM[i + 1] / 13] as const)]);

/** What somebody who has just come in sees: a box in the picture, and its name. */
export const SEEN: readonly {x: number; y: number; w: number; h: number; text: string; icon: string}[] = [
  {x: 226, y: 356, w: 320, h: 452, text: 'Nobody out there', icon: 'eye'},
  {x: 1024, y: 578, w: 196, h: 160, text: 'Brass telescope', icon: 'star'},
  {x: 836, y: 804, w: 258, h: 146, text: 'Fresh towels', icon: 'droplet'},
  {x: 1384, y: 660, w: 360, h: 372, text: 'Sleeps two', icon: 'moon'},
];

export const PAGE = {title: 'Glass House', under: 'High plateau, 14 km from the next person', badge: 'free in April', tabs: ['The house', 'The way there', 'Dark nights']};
/** The page of one house. The first section has the room's picture in the corner the camera leaves it in. */
export const sections = (e: {next: number}, hero: {w: number; h: number}, shown: boolean): PageSection[] => [
  {
    h: 860,
    at: 5,
    Body: ({f, w}) => (
      <>
        {shown && <Shot n="inside" w={hero.w} h={hero.h} r={16} />}
        <div style={at(hero.w + 20, 0, {})}><Grid f={f} w={w - hero.w - 20} items={[{icon: 'users', label: 'next person', value: '14 km'}, {icon: 'signal', label: 'signal', value: 'none', extra: 'try the hill'}, {icon: 'flame', label: 'stove', value: 'wood', extra: 'dry and split'}, {icon: 'moon', label: 'stars', value: 'all of them'}, {icon: 'droplet', label: 'water', value: 'rain', extra: 'off the roof'}, {icon: 'sun', label: 'light', value: 'sun', extra: 'then candles'}, {icon: 'route', label: 'road', value: '31 km', extra: 'gravel'}, {icon: 'bird', label: 'neighbours', value: 'two owls'}]} /></div>
        <div style={at(0, hero.h + 20, {})}><Quotes f={f} w={hero.w} h={300} items={[{text: 'We heard a beetle walk. On the roof.', who: 'Ines, 3 nights', score: 5, tag: 'quiet'}, {text: 'My phone gave up before I did.', who: 'Tom, 5 nights', score: 5, tag: 'signal'}]} /></div>
        <div style={at(hero.w + 20, hero.h + 20, {})}><Timeline f={f} w={w - hero.w - 20} h={300} title="the day you come" items={[{at: '12:10', text: 'Last petrol', state: 'done'}, {at: '13:25', text: 'Tar ends, gravel starts', state: 'now'}, {at: '14:40', text: 'Key under the third stone', state: 'next'}]} /></div>
      </>
    ),
  },
  {
    h: 900,
    at: e.next + 8,
    Body: ({f, w}) => (
      <>
        <Heading f={f} w={w} label="THE WAY THERE" title="Two hours, then nothing" note="31 km of gravel" />
        <div style={at(0, 116, {})}><Graph f={f} w={w * 0.62} h={380} title="metres above the sea" values={[212, 240, 380, 410, 620, 900, 1130, 1090, 1240, 1410]} labels={['Town', 'Petrol', 'Gravel', 'House']} mark={9} /></div>
        <div style={at(w * 0.62 + 20, 116, {})}><Bars f={f} w={w * 0.38 - 20} h={380} title="people you pass" items={[{label: 'Town', value: 420}, {label: 'Petrol', value: 12}, {label: 'Gravel', value: 1, note: 'waves back'}, {label: 'House', value: 0}]} /></div>
        <div style={at(0, 516, {})}><Stats f={f - 4} w={w} h={230} items={[{label: 'gates to open', value: 3}, {label: 'last signal', value: 6, after: ' km', values: [5, 5, 4, 4, 2, 1, 0, 0]}, {label: 'cars a day', value: 1, values: [1, 0, 0, 2, 1, 0, 1, 0]}, {label: 'lights in sight', value: 0}]} /></div>
      </>
    ),
  },
];

/** The month, and the nights that are taken: moonless ones. The first of April 2026 is a Wednesday. */
export const MONTH = {name: 'April', year: 2026, month: 4, days: 30, first: 2, take: [15, 18]} as const;

/** On the phone, the morning after. */
export const Kept: React.FC<{f: number; rows: readonly number[]}> = ({f, rows}) => {
  const k = useSkin();
  return (
    <>
      <div style={at(16, 8, {width: 358, height: 214})}><Shot n="kitchen" w={358} h={214} r={20} /></div>
      <Txt x={20} y={266} s={33} w={600}>Glass House</Txt>
      <Txt x={20} y={294} s={18} c={k.soft}>15 to 19 April, four nights</Txt>
      {([['key', 'Key', 'under the third stone'], ['coffee', 'Coffee', 'on the blue shelf'], ['phone', 'Calls', 'none until Sunday']] as const).map(([icon, a, b], i) => {
        const p = land(f, rows[i], rows[i] + 10);
        return (
          <div key={a} style={at(16, 322 + i * 84 + 18 * (1 - p), {width: 358, height: 74, borderRadius: 18, background: k.panel, boxShadow: `inset 0 0 0 1.2px ${k.line}`, opacity: cl(p * 1.6)})}>
            <div style={at(12, 12, {width: 50, height: 50, borderRadius: 14, background: tint(k.accent, 0.16)})}><Icon n={icon} s={26} c={k.accent} x={12} y={12} /></div>
            <Txt x={76} y={33} s={16} c={k.soft}>{a}</Txt>
            <Txt x={76} y={56} s={20} w={600} room={230}>{b}</Txt>
          </div>
        );
      })}
      <div style={{opacity: part(f, rows[2] + 6, rows[2] + 14)}}><Button x={16} y={584} w={358} h={62} text="The way there" icon="route" /></div>
    </>
  );
};
