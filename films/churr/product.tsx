import React from 'react';
import {Img, staticFile} from 'remotion';
import type {Ramp} from '../../src/engine/picture';
import {toned} from '../../src/engine/picture';
import calls from './calls.json';
import {F} from './theme';

// Everything that belongs to the product: its mark, the birds it knows, and how it draws a sound. Churr is made up, and so is Pine Hollow; the birds and their songs are real.

export const NAME = 'Churr';
export const PLACE = 'Pine Hollow';

export type Bird = {name: string; latin: string; photo: string; fx: number; fy: number; zoom?: number; sings: string; sure: number; times: number};
export const BIRDS = {
  whip: {name: 'Whip-poor-will', latin: 'Antrostomus vociferus', photo: 'whip', fx: 0.52, fy: 0.5, zoom: 1.25, sings: 'Says its own name', sure: 97, times: 64},
  screech: {name: 'Eastern screech owl', latin: 'Megascops asio', photo: 'screech', fx: 0.42, fy: 0.24, zoom: 1.2, sings: 'A soft, falling whinny', sure: 94, times: 11},
  thrush: {name: 'Wood thrush', latin: 'Hylocichla mustelina', photo: 'thrush', fx: 0.6, fy: 0.42, zoom: 1.15, sings: 'Two notes at once', sure: 99, times: 38},
  cardinal: {name: 'Northern cardinal', latin: 'Cardinalis cardinalis', photo: 'cardinal', fx: 0.72, fy: 0.45, zoom: 1.35, sings: 'Clear whistles, then a trill', sure: 98, times: 21},
  wren: {name: 'Carolina wren', latin: 'Thryothorus ludovicianus', photo: 'wren', fx: 0.45, fy: 0.4, zoom: 1.1, sings: 'Very loud for its size', sure: 96, times: 47},
  robin: {name: 'American robin', latin: 'Turdus migratorius', photo: 'robin', fx: 0.42, fy: 0.45, zoom: 1.2, sings: 'First up, last to stop', sure: 99, times: 52},
  barredowl: {name: 'Barred owl', latin: 'Strix varia', photo: 'owl', fx: 0.49, fy: 0.42, zoom: 1.5, sings: 'Eight hoots, two lines', sure: 98, times: 16},
  oriole: {name: 'Baltimore oriole', latin: 'Icterus galbula', photo: 'oriole', fx: 0.65, fy: 0.45, zoom: 1.3, sings: 'Short, rich whistles', sure: 93, times: 7},
  towhee: {name: 'Eastern towhee', latin: 'Pipilo erythrophthalmus', photo: 'towhee', fx: 0.36, fy: 0.4, zoom: 1.3, sings: 'Drink your tea', sure: 95, times: 13},
  veery: {name: 'Veery', latin: 'Catharus fuscescens', photo: 'veery', fx: 0.38, fy: 0.55, zoom: 1.4, sings: 'A song going downstairs', sure: 92, times: 9},
  nighthawk: {name: 'Common nighthawk', latin: 'Chordeiles minor', photo: 'nighthawk', fx: 0.58, fy: 0.5, zoom: 1.5, sings: 'One buzz, on the wing', sure: 91, times: 5},
  jay: {name: 'Blue jay', latin: 'Cyanocitta cristata', photo: 'jay', fx: 0.6, fy: 0.42, zoom: 1.15, sings: 'Shouts, and can do a hawk', sure: 97, times: 18},
  tanager: {name: 'Scarlet tanager', latin: 'Piranga olivacea', photo: 'tanager', fx: 0.55, fy: 0.45, zoom: 1.3, sings: 'A robin with a sore throat', sure: 94, times: 6},
  phoebe: {name: 'Eastern phoebe', latin: 'Sayornis phoebe', photo: 'phoebe', fx: 0.6, fy: 0.35, zoom: 1.1, sings: 'Says its own name, too', sure: 96, times: 24},
} satisfies Record<string, Bird>;
export type BirdId = keyof typeof BIRDS;

const SIZE: Record<string, [number, number]> = {screech: [800, 640], phoebe: [800, 824], cardinal: [1000, 562], jay: [1000, 750], nighthawk: [1000, 666], oriole: [1000, 726], owl: [1000, 750], robin: [1000, 676], tanager: [1000, 668], thrush: [1200, 860], towhee: [1000, 666], veery: [1000, 704], whip: [1000, 722], wren: [1000, 846]};
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** The bird's photograph in a box, looking at the bird. */
export const Shot: React.FC<{id: BirdId; w: number; h: number; r?: number; zoom?: number; style?: React.CSSProperties}> = ({id, w, h, r = 0, zoom = 1, style}) => {
  const b: Bird = BIRDS[id];
  const [W, H] = SIZE[b.photo];
  const s = Math.max(w / W, h / H) * (b.zoom ?? 1) * zoom;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, borderRadius: r, overflow: 'hidden', ...style}}>
      <Img src={staticFile(`churr/photos/${b.photo}.jpg`)} style={{position: 'absolute', maxWidth: 'none', width: W * s, height: H * s, left: clamp(w / 2 - b.fx * W * s, w - W * s, 0), top: clamp(h / 2 - b.fy * H * s, h - H * s, 0)}} />
    </div>
  );
};

export type Call = {name: BirdId; at: number; from: number; to: number; low: number; high: number};
export const CALLS = calls.calls as Call[];
/** Columns of the picture of the sound in one frame of the film, and its height. */
export const COLS = calls.cols / 30;
export const ROWS = calls.rows;
export const SONG = staticFile('churr/photos/song.png');
/** Where a pitch is, 0 at the foot of the picture and 1 at its top. */
export const pitch = (hz: number) => Math.log(hz / calls.low) / Math.log(calls.high / calls.low);

/** The sound from film frame a to b, between two heights of pitch, drawn into a box. It is the film's own track of birds, not a drawing of one. */
export const drawSong = (g: CanvasRenderingContext2D, img: HTMLImageElement, ramp: Ramp, a: number, b: number, x: number, y: number, w: number, h: number, low = 0, high = 1) => {
  const c = toned(img, ramp);
  const [A, B] = [Math.max(0, a), Math.min(c.width / COLS, b)];
  if (B <= A) return;
  const s = w / (b - a);
  g.drawImage(c, A * COLS, (1 - high) * ROWS, (B - A) * COLS, (high - low) * ROWS, x + (A - a) * s, y, (B - A) * s, h);
};

/** A Latin name, in italics as every field guide sets it. `y` is the baseline. */
export const Latin: React.FC<{x: number; y: number; s: number; c: string; o?: number; children: string}> = ({x, y, s, c, o = 1, children}) => (
  <div style={{position: 'absolute', left: x, top: y - s, height: s * 1.4, opacity: o, whiteSpace: 'pre'}}>
    <svg width="0" height={s} style={{display: 'inline-block', verticalAlign: 'baseline', width: 0}} />
    <span style={{fontFamily: F.latin, fontStyle: 'italic', fontWeight: 400, fontSize: s, color: c, lineHeight: 0}}>{children}</span>
  </div>
);

/** The mark: whip, poor, will. Three notes as the app draws them, the last one highest. `p` writes them. */
export const Mark: React.FC<{x: number; y: number; s: number; c: string; p?: number}> = ({x, y, s, c, p = 1}) => (
  <svg width={s} height={s} viewBox="0 0 48 48" style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    {['M8 37C10.500 36 12.500 33 13.500 29', 'M20 39C23.500 36 26.500 29 27.500 20', 'M32 41C37.500 36 41.500 24 42 7'].map((d, i) => {
      const q = clamp(p * 3 - i, 0, 1);
      return q > 0 ? <path key={i} d={d} fill="none" stroke={c} strokeWidth={6.4} strokeLinecap="round" pathLength={1} strokeDasharray={`${q} 2`} /> : null;
    })}
  </svg>
);
