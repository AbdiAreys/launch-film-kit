import React, {useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender, useCurrentFrame} from 'remotion';
import {allFontsLoaded} from '../../src/engine/fontGate';
import {clamp01, ease, ramp} from '../../src/engine/motion.ts';
import {bender, type Spot} from './bend.ts';
import {type Book, drawLeaves, drawLetters, makeBook, pagesNow} from './page.ts';
import {paint} from './paint.ts';
import {CUP, LAMP, PENCIL, PHONE, SPECS} from './place.ts';
import {type Pen, sheet} from './solid.ts';
import {bendAt, eyeAt, lidAt, lit, moments, shakes, slowTable, steamAt} from './state.ts';
import {drawSteam} from './steam.ts';
import {drawScreen, makeThings} from './things.ts';
import {BUZZES, LEAF, SHUT, T} from './timing.ts';

// The whole film is this one picture: a table, seen from above, at a moment. `draw` paints it for any f, also between two frames, and a
// frame that moves fast is several of them laid over each other, as an open shutter does it.

const [W, H] = [1920, 1080];
type Cast = {things: ReturnType<typeof makeThings>; book: Book};
type Sheets = {now: Pen; image: ImageData};

/** A thing with weight comes nearer than the cloth would carry it, and stops before the phone: `stop` is how close it may come. */
const drawn = (home: Spot, near: (r: number) => number, grip: number, stop: number) => {
  const [dx, dy] = [home.x - PHONE.x, home.y - PHONE.y];
  const r = Math.hypot(dx, dy);
  const now = Math.max(Math.min(stop, r), r + (near(r) - r) * grip);
  return {x: PHONE.x + (dx * now) / r, y: PHONE.y + (dy * now) / r, gone: (r - now) / r};
};

const put = (g: Pen, x: number, y: number, turn: number, size: number, draw: () => void) => {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(size, size);
  draw();
  g.restore();
};

const draw = ({things, book}: Cast, {now: g, image}: Sheets, f: number, repaint: boolean) => {
  const {width: pw, height: ph} = g.canvas;
  const [eye, bend] = [eyeAt(f), bendAt(f)];
  const [bent, light] = [bender(bend), lit(f)];
  if (repaint) paint(image.data, pw, ph, eye, bend, light);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.putImageData(image, 0, 0);
  const k = (eye.z * pw) / W;
  g.setTransform(k, 0, 0, k, pw / 2 - eye.x * k, ph / 2 - eye.y * k);

  // print, and the pages that turn
  const turned = T.turn.events.leaf.map((e) => clamp01((f - T.turn.from - e) / LEAF));
  if (f < T.turn.from) drawLetters(g, book, f, bent, false);
  else {
    const {left, right} = pagesNow(turned);
    book.print(g, left);
    book.print(g, right);
  }

  // things, each on its own shadow
  const cup = drawn(CUP, bent.near, 0.4, 378);
  const pencil = drawn(PENCIL, bent.near, 0.55, 330);
  const specs = drawn(SPECS, bent.near, 0.8, 470);
  const pose = [
    [things.pencil, pencil.x, pencil.y, PENCIL.turn + 2.6 * pencil.gone, 1, 5],
    [things.specs, specs.x, specs.y, SPECS.turn + 0.9 * specs.gone, 1, 6],
    [things.cup, cup.x, cup.y, -0.5 * cup.gone, 1, 11],
  ] as const;
  for (const [t, x, y, turn, size, high] of pose) {
    g.globalAlpha = 0.6;
    put(g, x + high, y + high * 1.15, turn, size, () => t.shadow(g));
    g.globalAlpha = 1;
    put(g, x, y, turn, size, () => t.draw(g));
  }

  const lid = lidAt(f);
  const shut = f >= SHUT;
  if (!shut) {
    const shake = shakes(f) * 2.2 * Math.sin(f * 2.9);
    const down = 1 - 0.03 * Math.min(3, bend.pull);
    g.globalAlpha = 0.7;
    put(g, PHONE.x + 6, PHONE.y + 7, PHONE.turn, down, () => things.phone.shadow(g));
    g.globalAlpha = 1;
    put(g, PHONE.x + shake, PHONE.y, PHONE.turn, down, () => {
      things.phone.draw(g);
      const came = BUZZES.filter((b) => f >= b);
      drawScreen(g, came.length, came.length ? ramp(f, came[came.length - 1], came[came.length - 1] + 9, ease.out) : 0, light);
    });
  }
  if (f < T.turn.from) drawLetters(g, book, f, bent, true);
  if (f >= T.turn.from) drawLeaves(g, book, turned, eye);

  const off = 13 + 26 * lid.high;
  g.globalAlpha = 0.68;
  put(g, lid.x + off, lid.y + off * 1.15, lid.turn, lid.size, () => things.lid.shadow(g, lid.high));
  g.globalAlpha = 1;
  put(g, lid.x, lid.y, lid.turn, lid.size, () => things.lid.draw(g));
  if (steamAt(f) > 0) drawSteam(g, f, steamAt(f));
  lampshade(g);
};

/** The lamp itself, from above: linen, and the light in the middle of it. It says where all the light comes from. */
const lampshade = (g: Pen) => {
  const {x, y, r} = LAMP;
  const c = g.createRadialGradient(x, y, 0, x, y, r);
  [[0, '#FFFDF4'], [0.42, '#FFF6DC'], [0.47, '#E9D3A4'], [0.94, '#CDB384'], [0.985, '#B59B6E'], [1, 'rgba(181,155,110,0)']].forEach(([at, ink]) => c.addColorStop(at as number, ink as string));
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
};

const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  [c.width, c.height] = [w, h];
  return c.getContext('2d', {willReadFrequently: true})!;
};

export const Table: React.FC = () => {
  const f = useCurrentFrame();
  const shown = useRef<HTMLCanvasElement>(null);
  const sheets = useRef<Sheets | null>(null);
  const [cast, setCast] = useState<Cast | null>(null);
  const [wait] = useState(() => delayRender('the table'));
  const q = typeof window === 'undefined' ? 1 : Math.min(2, window.devicePixelRatio || 1);
  const [pw, ph] = [Math.round(W * q), Math.round(H * q)];
  useLayoutEffect(() => {
    allFontsLoaded().then(() => setCast({things: makeThings(), book: makeBook(sheet(10, 10))}));
  }, []);
  useLayoutEffect(() => {
    if (!cast || !shown.current) return;
    if (!sheets.current) {
      const now = canvas(pw, ph);
      sheets.current = {now, image: now.createImageData(pw, ph)};
    }
    const g = shown.current.getContext('2d')!;
    const n = moments(f);
    for (let i = 0; i < n; i++) {
      draw(cast, sheets.current, f + (0.5 * i) / n, i === 0 || !slowTable(f));
      g.globalAlpha = 1 / (i + 1); // the average of all of them so far
      g.drawImage(sheets.current.now.canvas, 0, 0);
    }
    continueRender(wait);
  });
  return <canvas ref={shown} width={pw} height={ph} style={{position: 'absolute', width: W, height: H}} />;
};
