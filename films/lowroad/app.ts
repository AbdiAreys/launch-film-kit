// The app, printed on the shelf the land makes for it. Its chart is the section through the land under the walk, in the land's own inks.
import type {Pen} from '../../src/engine/Relief';
import {clamp01, lerp} from '../../src/engine/motion.ts';
import {decibels} from './city.ts';
import {C, F, LAYERS} from './theme';

export const PANEL = {x: 92, y: 92, w: 572, h: 896};
const [L, R] = [PANEL.x + 52, PANEL.x + PANEL.w - 52];
const BASE = 806;
const TALL = 286;
export const levelY = (h: number) => BASE - TALL * h;
export const GRIP = R - 22;

export type State = {/** heights along the walk */ heights: readonly number[]; /** the line somebody pulls */ cap: number; minutes: number; /** 0 to 1: held */ held: number; done: boolean};

/** What is read in the app: capitals of 32 px in this letter. Smaller is texture. */
const READ = 48;

export const drawApp = (g: Pen, {heights, cap, minutes, held, done}: State) => {
  const say = (text: string, x: number, y: number, size: number, weight = 450, colour: string = C.ink, align: CanvasTextAlign = 'left') => {
    g.font = `${weight} ${size}px ${F.voice}`;
    g.fillStyle = colour;
    g.textAlign = align;
    g.fillText(text, x, y);
  };
  say('Marsh Lane 14', L, 176, READ, 600);
  say('to Quay Library', L, 230, READ, 450, C.soft);
  say('8:40', R, 176, READ, 450, C.soft, 'right');

  const peak = Math.max(...heights);
  g.letterSpacing = '-7px';
  say(String(decibels(peak)), L - 8, 412, 184, 420);
  const wide = g.measureText(String(decibels(peak))).width;
  g.letterSpacing = '0px';
  say('dB', L + wide + 14, 412, 46, 450);
  say('at its loudest', L, 472, READ, 450, C.soft);

  // the section
  const x = (i: number) => lerp(L, R, i / (heights.length - 1));
  g.save();
  g.beginPath();
  g.moveTo(L, BASE);
  heights.forEach((h, i) => g.lineTo(x(i), levelY(clamp01(h))));
  g.lineTo(R, BASE);
  g.closePath();
  g.clip();
  LAYERS.forEach((ink, i) => {
    g.fillStyle = i === LAYERS.length - 1 ? '#E9DFC6' : ink;
    g.fillRect(L, levelY((i + 1) / LAYERS.length), R - L, TALL / LAYERS.length + 0.6);
  });
  g.restore();
  g.fillStyle = C.ink;
  g.fillRect(L, BASE, R - L, 2);

  // the line, and its grip
  const y = levelY(cap);
  g.fillRect(L, y - 1.5, R - L, 3);
  g.beginPath();
  g.roundRect(GRIP - 25, y - 18 - held, 50, 36 + 2 * held, 7);
  g.fill();
  g.fillStyle = C.bone;
  g.fillRect(GRIP - 11, y - 5, 22, 2.5);
  g.fillRect(GRIP - 11, y + 3, 22, 2.5);

  say(`${minutes} min`, L, 888, 56, 520);
  say(done ? `${minutes - 11} minutes longer` : 'Pull the line down.', L, 946, READ, 450, C.soft);
};

/** A pointer with its tip at 0, 0. */
export const drawPointer = (g: Pen, x: number, y: number, down: number) => {
  g.translate(x, y);
  g.scale(1.9 - 0.16 * down, 1.9 - 0.16 * down);
  g.beginPath();
  [[0, 0], [0, 23], [5.4, 18.2], [9.2, 27], [13.2, 25.3], [9.5, 16.8], [16.8, 16.4]].forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
  g.closePath();
  g.lineJoin = 'round';
  g.lineWidth = 3.2;
  g.strokeStyle = C.bone;
  g.stroke();
  g.fillStyle = C.ink;
  g.fill();
};
