import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Draw, lay, type Pen} from '../../src/engine/draw';
import {FONT, type} from './kit';

// Duly gets a freelancer's invoices paid. The one idea: what nobody has paid you throws a shadow, and it is as long as the days it is late. Paid is noon.
// Nothing here has an outline or a colour of its own. Figures, buttons and people are only there because the light comes from one side.

const DAY = {ground: '#E7EAF0', top: '#F6F7FA', shade: '#1B2A78', far: '#5468B8'};
const NOON = {ground: '#FFCB05', top: '#FFF6D6', shade: '#B85C00', far: '#C97400'};
type Light = typeof DAY;
type Way = readonly [number, number];
const DOWN: Way = [0.8, 0.6];
const FLAT: Way = [1, 0];

/** The shadow of whatever `solid` draws, `len` long, on a sheet of its own. Far from the thing that throws it, a shadow is softer and thinner. */
const shadow = (sheet: () => Pen, len: number, way: Way, solid: (p: Pen) => void, soft = 0.022) => {
  const all = sheet();
  const body = sheet();
  body.fillStyle = '#000';
  solid(body);
  const parts = Math.max(2, Math.round(len / 26));
  const step = len / parts;
  let strip = body;    // the thing, pulled out over one step: each round doubles it
  for (let n = 1; n < step + 2; n *= 2) {
    const next = sheet();
    const by = Math.min(n, step + 2 - n);
    lay(next, strip);
    lay(next, strip, {x: way[0] * by, y: way[1] * by});
    strip = next;
  }
  for (let i = parts - 1; i >= 0; i--) lay(all, strip, {x: way[0] * step * i, y: way[1] * step * i, blur: 0.4 + soft * step * i});
  return all;
};
/** All shadows of a place together: where two meet it is not darker. Sky light fills them in, more the farther away it is from what stands there. */
const cast = (c: Pen, sheet: () => Pen, shadows: Pen[], light: Light, alpha = 1) => {
  const all = sheet();
  shadows.forEach((s) => lay(all, s));
  all.globalCompositeOperation = 'source-in';
  const sky = all.createLinearGradient(0, 0, 1700, 1200);
  sky.addColorStop(0, light.shade);
  sky.addColorStop(1, light.far);
  all.fillStyle = sky;
  all.fillRect(0, 0, 1920, 1080);
  lay(c, all, {alpha});
};
const lid = (c: Pen, color: string, solid: (p: Pen) => void) => { c.save(); c.fillStyle = color; solid(c); c.restore(); };

const ground = (c: Pen, light: Light) => {
  c.fillStyle = light.ground;
  c.fillRect(0, 0, 1920, 1080);
  const sun = c.createLinearGradient(0, 0, 1920, 1080);
  sun.addColorStop(0, 'rgba(255,255,255,.75)');
  sun.addColorStop(0.55, 'rgba(255,255,255,0)');
  c.fillStyle = sun;
  c.fillRect(0, 0, 1920, 1080);
};
const words = (c: Pen, text: string, x: number, y: number, size: number, {weight = 800, wide = 110, gap = -0.03}: {weight?: number; wide?: number; gap?: number} = {}) => {
  c.font = `${weight} ${size}px ${FONT}`;
  c.canvas.style.fontStretch = `${wide}%`;
  c.letterSpacing = `${gap * size}px`;
  c.fillText(text, x, y);
};

/** Somebody from above: shoulders, a head, a bag. Only the shadow says that it is a person. */
const personShade = (x: number, y: number, s: number, len: number, way: Way) => (c: Pen) => {
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(way[1], way[0]));
  c.scale(s, s);
  c.scale(len / 100, 1);
  const shape = (d: string) => c.fill(new Path2D(d));    // lying on the ground in the middle of a step, feet at 0, head at 100
  shape('M-3 -13L2 -16L30 -8L50 -11V1L28 1Z');
  shape('M-5 9L0 15L28 11L50 9V-3L26 2Z');
  shape('M44 -11C56 -14 70 -17 79 -12C84 -9 85 -5 85 0C85 5 84 9 79 12C70 17 56 13 44 10Z');
  shape('M78 -10L52 -23L50 -18L72 -6Z');
  shape('M79 9L56 24L53 20L72 8Z');
  shape('M58 20H42V34H58Z');
  c.beginPath(); c.ellipse(94, 0, 7.5, 7.5, 0, 0, 7); c.fill();
  c.fillRect(84, -3, 6, 6);
  c.restore();
};
const person = (c: Pen, x: number, y: number, s: number, coat: string) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = coat;
  c.beginPath(); c.ellipse(0, 0, 9, 17, -0.6, 0, 7); c.fill();
  c.beginPath(); c.ellipse(9, 8, 5, 8, -0.9, 0, 7); c.fill();
  c.fillStyle = '#23130E';
  c.beginPath(); c.arc(1, 0, 7, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.16)';
  c.beginPath(); c.arc(-1.6, -2, 3.4, 0, 7); c.fill();
  c.restore();
};

const Late: React.FC = () => {
  const draw = React.useCallback((c: Pen, sheet: () => Pen) => {
    ground(c, DAY);
    const sum = (p: Pen) => words(p, '£2,400', 70, 400, 430, {weight: 860});
    cast(c, sheet, [shadow(sheet, 1500, DOWN, sum), (() => { const s = sheet(); s.filter = 'blur(1.2px)'; personShade(236, 700, 2.3, 150, DOWN)(s); return s; })()], DAY);
    lid(c, DAY.top, sum);
    person(c, 236, 700, 2.3, '#F0382B');
  }, []);
  return (
    <AbsoluteFill>
      <Draw draw={draw} />
      <div style={{...type(150, 700, '#FFFFFF'), position: 'absolute', right: 70, bottom: 56, letterSpacing: '-0.04em'}}>61 days late</div>
    </AbsoluteFill>
  );
};

const ROWS = [['Marlow & Finch', '£2,400', 61], ['Otto Bakery', '£380', 34], ['Studio Ravn', '£1,150', 19], ['Pell Dental', '£720', 6], ['Kite Festival', '£940', 0]] as const;
const TOP = (i: number) => 216 + 200 * i;
const Screen: React.FC = () => {
  const draw = React.useCallback((c: Pen, sheet: () => Pen) => {
    ground(c, DAY);
    const sum = (i: number) => (p: Pen) => words(p, ROWS[i][1], 70, TOP(i), 190, {weight: 840});
    const key = (p: Pen) => { p.beginPath(); p.roundRect(1236, 812, 620, 200, 100); p.fill(); };
    cast(c, sheet, [...ROWS.map(([, , days], i) => shadow(sheet, 8 + days * 17, FLAT, sum(i), 0.007)), shadow(sheet, 300, FLAT, key, 0.02)], DAY);
    ROWS.forEach((_, i) => lid(c, DAY.top, sum(i)));
    lid(c, '#F0382B', key);
  }, []);
  return (
    <AbsoluteFill>
      <Draw draw={draw} />
      {ROWS.map(([who, , days], i) => {
        const inside = days > 20;
        return <div key={who} style={{...type(44, 600, inside ? '#FFFFFF' : DAY.shade), position: 'absolute', left: inside ? 800 : 740 + days * 17, top: TOP(i) - 122, lineHeight: 1.2, whiteSpace: 'pre'}}>{`${who}\n${days ? `${days} days late` : 'Due today'}`}</div>;
      })}
      <div style={{...type(64, 700, '#FFFFFF'), position: 'absolute', left: 1236, width: 620, top: 812, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Ask them again</div>
    </AbsoluteFill>
  );
};

/** Everything that was owed, at noon. Each row: where it starts, its baseline, its size, what stands in it. */
const TOWN = [[-130, 236, 330, '£940 £1,150 £72'], [-330, 812, 640, '£2,400'], [-60, 1130, 330, '£720 £380 £560']] as const;
const Paid: React.FC = () => {
  const draw = React.useCallback((c: Pen, sheet: () => Pen) => {
    ground(c, NOON);
    const all = (p: Pen) => TOWN.forEach(([x, y, size, sums], i) => i !== 1 && words(p, sums, x, y, size, {weight: 860}));
    const big = (p: Pen) => words(p, 'Paid.', 40, 812, 640, {weight: 860, gap: -0.045});
    cast(c, sheet, [shadow(sheet, 20, DOWN, all, 0.1), shadow(sheet, 34, DOWN, big, 0.1)], NOON);
    lid(c, NOON.top, all);
    lid(c, '#F0382B', big);
  }, []);
  return <AbsoluteFill><Draw draw={draw} /></AbsoluteFill>;
};

export const IDEAS: Record<string, React.FC> = {a: Late, b: Screen, c: Paid};
