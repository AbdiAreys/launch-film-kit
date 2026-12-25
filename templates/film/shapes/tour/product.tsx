import React from 'react';
import {Img, staticFile} from 'remotion';
import type {Skin} from '../../src/engine/app/skin';
import type {Tile} from '../../src/engine/app/Tiles';
import {assets} from '../../src/engine/assets';
import {corners, facing, laid, type Quad, type Spot} from '../../src/engine/doors-math.ts';
import {filmFonts} from '../../src/engine/fonts';
import {rand} from '../../src/engine/motion';
import {fill, pad} from '../../src/engine/picture';
import fonts from './fonts.json';
import * as Made from './placeholder';

// Everything in this film that belongs to __NAME__, and nothing that does not. Film.tsx puts it in order, timing.ts says when. What is
// marked PLACEHOLDER is made up: replace it and delete the mark. npm run check fails while one is left.

export const NAME = __NAME_JSON__;
export const LINE = 'Far from everyone.'; // PLACEHOLDER: what it is, in a few words
export const ADDRESS = 'yourproduct.com'; // PLACEHOLDER: where to get it

const F = filmFonts('__ID__', fonts);
export const VOICE = F.voice;
export const {Mix} = assets('__ID__');

// PLACEHOLDER: the product's own dark and light theme. From a look somebody approved: skinOf(LOOK) in src/engine/app/skin.ts
export const NIGHT: Skin = {ground: '#0a0e17', panel: '#121826', raised: '#1c2436', line: '#2a3448', ink: '#f4efe6', soft: '#a7b0c2', dim: '#6d778c', accent: '#ffb35c', onAccent: '#2a1500', good: '#8fd6a8', warn: '#ff8a5c', voice: F.voice, detail: F.voice, weight: 500, corner: 18};
export const DAY: Skin = {ground: '#f3ede4', panel: '#fffdf9', raised: '#e9e1d5', line: '#dbd1c3', ink: '#1b1a22', soft: '#5f5a63', dim: '#948d91', accent: '#e2762a', onAccent: '#fffaf3', good: '#1e7a56', warn: '#b3650a', voice: F.voice, detail: F.voice, weight: 500, corner: 18};

// ---------------------------------------------------------------- the place
// PLACEHOLDER: one real place, photographed, where somebody has this product or needs it. It must have something flat in it that can become the screen: a
// window, a wall, a door, a page, a shop front. The pictures come from one 360 degree photograph, so the same place can be seen from anywhere in it (docs/tastes/in-place.md).
export const photo = (n: string) => staticFile(`__ID__/photos/${n}`);
/** The place at dusk; the same with its sky cut out; the sky it has later; and the moon. */
export const PLACE = {dusk: photo('house.jpg'), near: photo('house-near.webp'), stars: photo('stars.jpg'), moon: photo('moon.webp')};
/** The corners of the flat thing in the picture, 1920 by 1080: its three rows of windows. Measure them, never guess: a grid laid over the photograph shows them. */
export const WALL: Quad = [[969, 611.2], [1492.8, 506.8], [1549.8, 859.6], [969, 847.6]];
/** The edge that letters stand on, and how tall they are at each end of it. */
export const EDGE: Quad = [[958, 514], [1586, 214], [1602, 300], [958, 560]];
export const SIGN = 'Nobody for 14 km'; // PLACEHOLDER: the situation, in the words of somebody who is in it. It stands in the place and is lit like it
export const MORNING = 'Bring a book.'; // PLACEHOLDER: what it feels like afterwards

export type Pane = {x: number; y: number; w: number; h: number; /** The same, without the bars between the windows. */ full: {x: number; y: number; w: number; h: number}; at: number};
/** Every window on the wall, laid flat. `at`, 0 to 1, is its turn. */
export const PANES: readonly Pane[] = ([[0, 615], [652, 606], [1312, 603]] as const).flatMap(([x0, w], side) =>
  Array.from({length: 25}, (_, i) => {
    const [c, r] = [i % 5, Math.floor(i / 5)];
    const [cw, ch] = [w / 5, 216];
    const [left, right] = [[0, 633.5, 1285][side], [633.5, 1285, 1920][side]];
    const l = c === 0 ? left : x0 + c * cw;
    const e = c === 4 ? right : x0 + (c + 1) * cw;
    return {x: x0 + c * cw + 6, y: r * ch + 8, w: cw - 12, h: ch - 16, full: {x: l, y: r * ch, w: e - l, h: ch}, at: rand(side * 25 + i + 3)};
  }),
);
const onWall = facing(corners({x: 0, y: 0, w: 1920, h: 1080}), WALL);
/** Four windows of it, as they lie in the picture: they become the mark. */
export const FOUR = corners({x: 1433, y: 216, w: 242, h: 432}).map((p) => laid(onWall, p)) as unknown as Quad;

const SIDE: readonly Spot[] = [[1506, 420], [1626, 556], [1676, 838], [1570, 874]];
/** The place at any hour. `night` 0 is dusk and 1 is deep night; `lamp` says how far each window is lit; `sky` turns the stars, in degrees. Draw it 2560 by 1440. */
export const paintPlace = (g: CanvasRenderingContext2D, [dusk, near, stars]: readonly HTMLImageElement[], night: number, lamp: (p: Pane) => number, sky: number) => {
  const [W, H] = [2560, 1440];
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(dusk, 0, 0, W, H);
  g.save();
  g.globalAlpha = night;
  // the sky goes round one point of it, as it does
  g.translate(700, 260);
  g.rotate((sky * Math.PI) / 180);
  g.drawImage(stars, -1500, -1000, 3680, 2224);
  g.restore();
  // far from any town the sky is blue-black, not grey
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = night;
  const air = g.createLinearGradient(0, 0, 0, 1000);
  air.addColorStop(0, '#7f8fd0');
  air.addColorStop(1, '#a9a3c4');
  g.fillStyle = air;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  const all = PANES.reduce((s, p) => s + lamp(p), 0) / PANES.length;
  const a = pad('place-near', W, H);
  a.drawImage(near, 0, 0, W, H);
  a.globalCompositeOperation = 'multiply';
  a.globalAlpha = night;
  a.fillStyle = '#3d4870';
  a.fillRect(0, 0, W, H);
  a.globalAlpha = 1;
  a.setTransform(4 / 3, 0, 0, 4 / 3, 0, 0);
  // light falls out of the windows onto the stones, and shows in the wall round the corner
  const fall = (r: number, colour: string, v: number) => {
    a.save();
    a.translate(1262, 866);
    a.scale(1, 0.3);
    const c = a.createRadialGradient(0, 0, 0, 0, 0, r);
    c.addColorStop(0, `rgba(${colour},${v * all})`);
    c.addColorStop(0.5, `rgba(${colour},${v * 0.42 * all})`);
    c.addColorStop(1, `rgba(${colour},0)`);
    a.fillStyle = c;
    a.beginPath();
    a.rect(-1300, -20, 2000, 1000);
    a.fill();
    a.restore();
  };
  a.globalCompositeOperation = 'overlay';
  fall(700, '255,196,128', 0.95);
  a.globalCompositeOperation = 'lighter';
  fall(620, '150,84,30', 0.34);
  a.globalCompositeOperation = 'lighter';
  a.beginPath();
  SIDE.forEach((p) => a.lineTo(p[0], p[1]));
  a.closePath();
  a.fillStyle = `rgba(236,138,58,${0.34 * all})`;
  a.fill();
  a.setTransform(1, 0, 0, 1, 0, 0);
  a.globalCompositeOperation = 'destination-in';
  a.drawImage(near, 0, 0, W, H);
  g.drawImage(a.canvas, 0, 0);
  g.setTransform(4 / 3, 0, 0, 4 / 3, 0, 0);
  g.globalCompositeOperation = 'lighter';
  for (const p of PANES) {
    const v = lamp(p);
    if (v <= 0) continue;
    const q = corners(p).map((c) => laid(onWall, c));
    g.beginPath();
    q.forEach((c) => g.lineTo(c[0], c[1]));
    g.closePath();
    const up = g.createLinearGradient(0, q[0][1], 0, q[3][1]);
    up.addColorStop(0, `rgba(255,186,104,${(0.72 + 0.2 * p.at) * v})`);
    up.addColorStop(1, `rgba(238,128,48,${(0.5 + 0.2 * p.at) * v})`);
    g.fillStyle = up;
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  g.setTransform(1, 0, 0, 1, 0, 0);
};
/** The same place the next morning. */
export const paintMorning = (g: CanvasRenderingContext2D, dusk: HTMLImageElement, zoom = 1) => {
  fill(g, dusk, 0, 0, 1920, 1080, 0.6, 0.6, zoom);
  g.globalCompositeOperation = 'soft-light';
  const sun = g.createLinearGradient(1920, 200, 300, 900);
  sun.addColorStop(0, 'rgba(255,214,160,.95)');
  sun.addColorStop(1, 'rgba(255,236,214,.6)');
  g.fillStyle = sun;
  g.fillRect(0, 0, 1920, 1080);
  g.globalCompositeOperation = 'source-over';
};

/** A photograph in a box, filled edge to edge. `n` is its name in public/__ID__/photos. */
export const Shot: React.FC<{n: string; w: number; h: number; r?: number; fy?: number; s?: number; style?: React.CSSProperties}> = ({n, w, h, r = 0, fy = 0.5, s = 1, style}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, borderRadius: r, overflow: 'hidden', ...style}}>
    <Img src={photo(`${n}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `50% ${fy * 100}%`, transform: `scale(${s})`, display: 'block'}} />
  </div>
);

// ---------------------------------------------------------------- the screens
export const TILES: readonly Tile[] = Made.PLACES.map((p) => ({title: p.name, line: p.where, note: `${p.far} km`, Art: ({w, h}) => <Shot n={p.photo} w={w} h={h} fy={p.fy} />})); // PLACEHOLDER
export const {SHOWN, Search, knob, SEEN, PAGE, sections, MONTH, Kept} = Made; // PLACEHOLDER: the search, one result, its page, the choice, and what somebody has at the end

// ---------------------------------------------------------------- the mark
/** One lit window of four. `p` puts the panes in, `lit` turns the lamp on. */
export const Mark: React.FC<{w: number; h: number; ink: string; lamp: string; p?: number; lit?: number}> = ({w, h, ink, lamp, p = 1, lit = 1}) => { // PLACEHOLDER
  const gap = w * 0.09;
  const [pw, ph] = [(w - gap) / 2, (h - gap) / 2];
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: p}}>
      {[0, 1, 2, 3].map((i) => <rect key={i} x={(i % 2) * (pw + gap)} y={Math.floor(i / 2) * (ph + gap)} width={pw} height={ph} rx={w * 0.05} fill={i === 1 ? lamp : ink} opacity={i === 1 ? 0.25 + 0.75 * lit : 1} />)}
    </svg>
  );
};
