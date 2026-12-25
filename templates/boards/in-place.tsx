import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {App, Icon, Paint, Pointer, Txt, useSkin, wide} from '../../../../src/engine/app/core';
import {Slider, Toggle} from '../../../../src/engine/app/parts';
import {keyed, land, part, skinOf, tint, travel} from '../../../../src/engine/app/skin';
import {type Shown, type Slot, type Tile, Tiles} from '../../../../src/engine/app/Tiles';
import {Facing} from '../../../../src/engine/Doors';
import {corners, css, facing, laid, type Quad} from '../../../../src/engine/doors-math.ts';
import {filmFonts} from '../../../../src/engine/fonts';
import type {Look} from '../../../../src/engine/look';
import {ease, rand, ramp} from '../../../../src/engine/motion';
import {pad, usePictures} from '../../../../src/engine/picture';
import fonts from '../../fonts.json';

// The taste is In place (docs/tastes/in-place.md): one real place, photographed, and the product is a part of it. Here a house stands alone at night. Its
// windows come on, the lit wall turns to face us, and it is the search that finds such houses. Nothing is put on the picture: the screen was the wall.

const F = filmFonts('__ID__', fonts);

const SAY = 'Nobody for 14 km'; // PLACEHOLDER: the situation, said by somebody who is in it. It stands in the place, on an edge that is there
const ASK = {what: 'houses that stand alone', of: 'Next person'}; // PLACEHOLDER: what is counted, and what people choose by
const WISH = [['wifi', 'No signal'], ['flame', 'A stove'], ['moon', 'Dark sky'], ['car', 'Road all the way']] as const; // PLACEHOLDER: the other choices, in the product's words
const FOUND = [['Glass House', 'High plateau', 14, 'inside'], ['Long Pier', 'East bank, by boat', 11, 'pier'], ['Spruce Point', 'North shore of the lake', 9, 'spruce'], ['Reed Camp', 'Dry river, east side', 7, 'reed'], ['Top Deck', 'Above the tree line', 5, 'deck'], ['Brick Hearth', 'Farm at the river bend', 3, 'hearth'], ['Old Lodge', 'Pine village, last street', 1, 'lodge']] as const; // PLACEHOLDER: true results, with pictures of them
const COUNT = [214, 77, 38, 6]; // PLACEHOLDER: how many are left after each step
const photo = (n: string) => staticFile(`__ID__/photos/${n}`);
const PLACE = {far: photo('house.jpg'), near: photo('house-near.webp'), sky: photo('stars.jpg')}; // PLACEHOLDER: your place: npm run photos -- place, look, view
const WALL: Quad = [[969, 611.2], [1492.8, 506.8], [1549.8, 859.6], [969, 847.6]]; // PLACEHOLDER: the four corners of the flat thing in it: npm run photos -- corners
const EDGE: Quad = [[958, 514], [1586, 214], [1602, 300], [958, 560]]; // PLACEHOLDER: the edge the words stand on, and how tall they are at each end

/** The film's look. The product wears it as its own dark theme, and the lamp in the windows is its one colour. */
export const LOOK: Look = {grounds: ['#0a0e17', '#f3ede4'], surface: '#121826', ink: '#f4efe6', soft: '#a7b0c2', accent: '#ffb35c', line: '#2a3448', rule: 1.4, corner: 18, voice: F.voice, weight: 500, size: 56};
const SKIN = skinOf(LOOK);

/** Every frame number of the move: the lamps, the turn, then the product at work. */
const E = {lamps: 2, turn: 38, there: 62, steps: [70, 82], tick: 96};
export const frames = 120;

// ---------------------------------------------------------------- the place
/** The windows: three in a row with 25 panes each, laid flat on the wall. `at` is a pane's turn. */
const PANES = ([[0, 615], [652, 606], [1312, 603]] as const).flatMap(([x0, w], side) => Array.from({length: 25}, (_, i) => ({x: x0 + (i % 5) * (w / 5) + 6, y: Math.floor(i / 5) * 216 + 8, w: w / 5 - 12, h: 200, at: rand(side * 25 + i + 3)})));
const onWall = facing(corners({x: 0, y: 0, w: 1920, h: 1080}), WALL);

const Place: React.FC<{f: number; lit: (at: number) => number}> = ({f, lit}) => {
  const pics = usePictures([PLACE.far, PLACE.near, PLACE.sky]);
  const k = useSkin();
  const [w, h] = [2100, 200];
  return pics && (
    <>
      <Paint
        draw={(g) => {
          const [far, near, sky] = pics;
          g.drawImage(far, 0, 0, 1920, 1080);
          g.save();
          g.translate(525, 195);
          g.rotate((-2 + f * 0.05) * (Math.PI / 180));
          g.drawImage(sky, -1125, -750, 2760, 1668);
          g.restore();
          g.globalCompositeOperation = 'multiply';
          g.fillStyle = '#8f98cc';
          g.fillRect(0, 0, 1920, 1080);
          g.globalCompositeOperation = 'source-over';
          // the ground and the house, without the sky they were photographed under
          const a = pad('in-place', 1920, 1080);
          a.drawImage(near, 0, 0, 1920, 1080);
          a.globalCompositeOperation = 'multiply';
          a.fillStyle = '#3d4870';
          a.fillRect(0, 0, 1920, 1080);
          a.globalCompositeOperation = 'destination-in';
          a.drawImage(near, 0, 0, 1920, 1080);
          g.drawImage(a.canvas, 0, 0);
          // light in the windows
          g.globalCompositeOperation = 'lighter';
          for (const p of PANES) {
            const v = lit(p.at);
            if (v <= 0) continue;
            g.beginPath();
            corners(p).map((c) => laid(onWall, c)).forEach((c) => g.lineTo(c[0], c[1]));
            g.closePath();
            g.fillStyle = `rgba(250,160,78,${(0.62 + 0.24 * p.at) * v})`;
            g.fill();
          }
          g.globalCompositeOperation = 'source-over';
        }}
      />
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '0 0', transform: css(facing(corners({x: 0, y: 0, w, h}), EDGE))}}>
        {[...SAY].map((ch, i) => <Txt key={i} x={60 + wide(SAY.slice(0, i), 218, k.voice, 500, -0.02)} y={h - 14} s={218} track={-0.02} c="#ffd9a6" o={land(f, E.lamps + 4 + i * 1.4, E.lamps + 13 + i * 1.4)}>{ch}</Txt>)}
        <div style={{position: 'absolute', left: 20, top: h - 8, width: w - 60, height: 8, background: '#07090e'}} />
      </div>
    </>
  );
};

// ---------------------------------------------------------------- the product
const TILES: readonly Tile[] = FOUND.map(([title, line, far, n]) => ({title, line, note: `${far} km`, Art: ({w, h}) => <Img src={photo(`${n}.jpg`)} style={{width: w, height: h, objectFit: 'cover', display: 'block'}} />}));
/** The fewer are left, the larger they are. */
const slots = (rows: number): readonly Slot[] => Array.from({length: rows * 2}, (_, i) => ({x: 652 + (i % 2) * 628, y: 40 + Math.floor(i / 2) * (1020 / rows), w: 600, h: 1020 / rows - 20}));
// each house keeps to its own column, so that no picture ever passes over another
const STAGES: readonly Shown[] = [[-99, [6, 5, 4, 0, 1, 2]], [E.steps[0], [4, 0, 1, 2, 3]], [E.steps[1], [1, 0, 3, 2]], [E.tick, [1, 0]]].map(([at, show]) => ({at: at as number, show: show as number[], slots: slots(Math.ceil((show as number[]).length / 2))}));
const SPREAD = [30, 41, 38, 27, 22, 15, 11, 9, 7, 5, 4, 3, 2];

const Screen: React.FC<{f: number}> = ({f}) => {
  const k = useSkin();
  const p = keyed(f, [[E.steps[0] - 8, 0.03], [E.steps[0], 0.24], [E.steps[1], 0.54]]);
  const on = land(f, E.tick, E.tick + 7);
  const count = keyed(f, [[E.steps[0] - 1, COUNT[0]], [E.steps[0] + 7, COUNT[1]], [E.steps[1] - 1, COUNT[1]], [E.steps[1] + 7, COUNT[2]], [E.tick, COUNT[2]], [E.tick + 8, COUNT[3]]]);
  const knob = 48 + 11 + 530 * p;
  const [x, y] = f < E.steps[1] + 5 ? [knob, 482] : travel(f, [[E.steps[1] + 5, knob, 482], [E.tick - 2, 578, 616], [E.tick + 6, 578, 616], [E.tick + 20, 1560, 440]]);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: k.ground}}>
      <div style={{position: 'absolute', left: 48, top: 0, width: 552, height: 1080}}>
        <Txt x={0} y={178} s={184}>{String(Math.round(count))}</Txt>
        <Txt x={4} y={232} s={31} c={k.soft}>{ASK.what}</Txt>
        {/* how many there are at each step of the slider that lies under them */}
        {SPREAD.map((v, i) => <div key={i} style={{position: 'absolute', left: (i / 13) * 552 + 3, top: 460 - v * 3.7, width: 552 / 13 - 6, height: v * 3.7, borderRadius: 5, background: (i + 0.5) / 13 > p ? k.accent : tint(k.ink, 0.16)}} />)}
        <Slider x={0} y={474} w={552} p={p} />
        <Txt x={0} y={538} s={24} c={k.soft}>{ASK.of}</Txt>
        <Txt x={552} y={538} s={24} a="r">{`at least ${Math.round(p * 13)} km away`}</Txt>
        {WISH.map(([icon, text], i) => {
          const v = i === 0 ? on : i < 3 ? 1 : 0;
          return (
            <div key={text} style={{position: 'absolute', left: 0, top: 596 + i * 78, width: 552, height: 78, borderTop: `1.4px solid ${k.line}`}}>
              <Icon n={icon} s={30} c={v > 0.5 ? k.accent : k.dim} x={2} y={24} />
              <Txt x={52} y={49} s={27} c={v > 0.5 ? k.ink : k.soft}>{text}</Txt>
              <Toggle x={486} y={21} s={36} p={v} />
            </div>
          );
        })}
      </div>
      <Tiles f={f} items={TILES} stages={STAGES} />
      <Pointer x={x} y={y} s={50} down={f > E.there && f < E.steps[1] + 4 ? 1 : 0} o={part(f, E.there - 4, E.there + 2)} />
    </div>
  );
};

// ---------------------------------------------------------------- the three boards
/** The picture people would send to a friend. */
export const Key: React.FC = () => <AbsoluteFill style={{background: LOOK.grounds[0], overflow: 'hidden'}}><App skin={SKIN}><Place f={60} lit={() => 1} /></App></AbsoluteFill>;
/** The product doing its job, at the moment two are left of 214. */
export const Use: React.FC = () => <AbsoluteFill style={{overflow: 'hidden'}}><App skin={SKIN}><Screen f={frames - 6} /></App></AbsoluteFill>;
/** The windows come on, the wall turns to face us pane by pane, and it is at work before it has stopped. */
export const Move: React.FC = () => {
  const f = useCurrentFrame();
  const p = ramp(f, E.turn, E.there, ease.inOut);
  const lit = (at: number) => land(f, E.lamps + at * 26, E.lamps + at * 26 + 7, 2);
  const cells = PANES.map((c) => ({c, t: land(p, 0.1 + 0.4 * c.at, 0.36 + 0.4 * c.at, 2)})).filter(({t}) => t > 0);
  return (
    <AbsoluteFill style={{background: LOOK.grounds[0], overflow: 'hidden'}}>
      <App skin={SKIN}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + 0.07 * (f / E.there) * (1 - p)})`, transformOrigin: '1250px 690px'}}>
          <Facing quad={WALL} p={p} picture={<Place f={f} lit={lit} />}>
            {cells.length > 0 && <div style={{position: 'absolute', inset: 0, clipPath: `path('${cells.map(({c, t}) => `M${c.x - 36 * t} ${c.y - 10 * t}h${c.w + 72 * t}v${c.h + 20 * t}h${-(c.w + 72 * t)}z`).join('')}')`}}><Screen f={f} /></div>}
            {cells.map(({c, t}, i) => t < 1 && <div key={i} style={{position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h, background: 'linear-gradient(#ffc27a,#f08a3c)', opacity: 1 - t}} />)}
          </Facing>
        </div>
      </App>
    </AbsoluteFill>
  );
};
