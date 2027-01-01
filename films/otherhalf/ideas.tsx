import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Draw, lay, type Pen} from '../../src/engine/draw';
import {lerp, rand} from '../../src/engine/motion';
import {type} from './kit';

// Other Half makes dinner out of the halves in your fridge. The one idea: everything is half a disc, cut face to us, and two halves of different things make a whole.
// Nothing is a photograph. Each vegetable is grown by a few rules, the way it grows, so it can be as large as a house and still have something in it.

const C = {yellow: '#FFD400', red: '#FF3B1F', ink: '#2A0A33', plum: '#5B0F6B', mint: '#BDEBD3'};
const hill = (i: number) => rand(i * 17.13 + 3.7);
const soft = (x: number) => { const i = Math.floor(x), u = x - i; const s = u * u * (3 - 2 * u); return hill(i) * (1 - s) + hill(i + 1) * s; };
const fold = (x: number) => 0.6 * soft(x) + 0.27 * soft(2.1 * x + 31) + 0.13 * soft(4.3 * x + 77) - 0.5;

type Food = (c: Pen, r: number) => void;    // drawn round (0, 0), the upper half of a disc of radius r
const upper = (c: Pen, r: number) => { c.beginPath(); c.rect(-2 * r, -2 * r, 4 * r, 2 * r); c.clip(); };
const disc = (c: Pen, r: number, color: string) => { c.fillStyle = color; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); };

/** Red cabbage: leaves packed from the outside in, each more folded than the one round it, on a white stalk that sends a rib into each. */
const cabbage: Food = (c, r) => {
  c.save(); upper(c, r);
  const N = 30;
  for (let k = 0; k < N; k++) {
    const t = k / N;
    const base = r * (1 - t) ** 0.86;
    const deep = r * lerp(0.012, 0.085, Math.min(1, t * 1.8));
    const often = lerp(5, 17, Math.min(1, t * 1.6));
    const ring = (inset: number, seed: number) => {
      c.beginPath();
      for (let i = 0; i <= 420; i++) {
        const a = Math.PI + (Math.PI * i) / 420;
        const w = i / 420;
        const q = base - inset * (0.5 + 1.1 * soft(w * often * 1.3 + seed * 5)) + deep * 2 * fold(w * often + seed * 13.7) + deep * 0.5 * Math.sin(w * often * 7 + seed);
        c.lineTo(q * Math.cos(a), q * Math.sin(a) * 0.985);
      }
      c.lineTo(base, 20); c.lineTo(-base, 20); c.closePath();
    };
    ring(0, k); c.fillStyle = k % 3 === 0 ? '#4B0A63' : k % 3 === 1 ? '#6A1284' : '#3B0752'; c.fill();
    ring(r * 0.0125, k); c.fillStyle = k % 2 ? '#F3DDF6' : '#E3BDEB'; c.fill();
    ring(r * 0.0205, k); c.fillStyle = k % 2 ? '#8A249E' : '#A63DB6'; c.fill();
  }
  c.fillStyle = '#FBF2F4'; c.strokeStyle = '#FBF2F4'; c.lineCap = 'round';
  for (let i = 0; i < 15; i++) {    // the ribs, thick where they leave the stalk
    const side = i % 2 ? 1 : -1;
    const up = (i / 15) ** 0.9;
    const y0 = -r * 0.5 * up, a = lerp(0.12, 1.25, up) + 0.14 * (hill(i) - 0.5), len = r * lerp(0.74, 0.3, up);
    const x1 = side * Math.cos(a) * len, y1 = y0 - Math.sin(a) * len;
    for (let j = 0; j < 26; j++) {
      const p = (s: number) => [side * r * 0.03 + (x1 - side * r * 0.03) * s, y0 + (y1 - y0) * s ** 1.5] as const;
      const [ax, ay] = p(j / 26), [bx, by] = p((j + 1) / 26);
      c.lineWidth = r * 0.05 * (1 - j / 26) ** 1.3 + r * 0.003;
      c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
    }
  }
  c.beginPath(); c.moveTo(-r * 0.17, 20); c.bezierCurveTo(-r * 0.12, -r * 0.22, -r * 0.06, -r * 0.42, 0, -r * 0.6); c.bezierCurveTo(r * 0.06, -r * 0.42, r * 0.12, -r * 0.22, r * 0.17, 20); c.fill();
  c.fillStyle = '#EBD3E6'; c.beginPath(); c.moveTo(-r * 0.05, 20); c.quadraticCurveTo(-r * 0.02, -r * 0.2, 0, -r * 0.4); c.quadraticCurveTo(r * 0.02, -r * 0.2, r * 0.05, 20); c.fill();
  c.restore();
};
/** Lemon and orange: a peel, its white, and bags of juice with drops that all point to the middle. */
const citrus = (peel: string, pith: string, flesh: string, drop: string, light: string): Food => (c, r) => {
  c.save(); upper(c, r);
  disc(c, r, peel); disc(c, r * 0.945, pith);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const a0 = Math.PI + (Math.PI * i) / n + 0.022, a1 = Math.PI + (Math.PI * (i + 1)) / n - 0.022, m = (a0 + a1) / 2;
    c.save();
    c.beginPath();
    const [o, e] = [r * 0.06, r * 0.865];
    c.moveTo(o * Math.cos(m), o * Math.sin(m));
    c.lineTo(e * 0.94 * Math.cos(a0), e * 0.94 * Math.sin(a0));
    c.quadraticCurveTo(e * Math.cos(a0 + 0.01), e * Math.sin(a0 + 0.01), e * Math.cos(a0 + 0.07), e * Math.sin(a0 + 0.07));
    c.arc(0, 0, e, a0 + 0.07, a1 - 0.07);
    c.quadraticCurveTo(e * Math.cos(a1 - 0.01), e * Math.sin(a1 - 0.01), e * 0.94 * Math.cos(a1), e * 0.94 * Math.sin(a1));
    c.closePath(); c.fillStyle = flesh; c.fill(); c.clip();
    for (let j = 0; j < 120; j++) {
      const a = lerp(a0, a1, hill(j + 200 * i)), q = e * (0.14 + 0.86 * Math.sqrt(hill(j * 3 + 50 * i + 9))), l = r * lerp(0.07, 0.15, hill(j + 7));
      c.save(); c.rotate(a); c.translate(q - l, 0);
      c.fillStyle = j % 3 ? drop : light; c.globalAlpha = 0.55;
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.7, -l * 0.19, l, 0); c.quadraticCurveTo(l * 0.7, l * 0.19, 0, 0); c.fill(); c.restore();
    }
    c.restore();
  }
  c.restore();
};
const lemon = citrus('#FFC400', '#FFF8D8', '#FFE14A', '#FFEF94', '#FFFBE0');
const orange = citrus('#FF7A00', '#FFEBCF', '#FF9A1F', '#FFB650', '#FFD796');
/** Red onion: skins that sit in each other, thick and white, each with a purple edge. */
const onion: Food = (c, r) => {
  c.save(); upper(c, r);
  disc(c, r, '#7A0F45');
  for (let k = 0; k < 9; k++) {
    const q = r * 0.965 * (1 - k / 9) ** 0.92;
    const el = (s: number, color: string) => { c.fillStyle = color; c.beginPath(); c.ellipse(0, 0, s * (1 - 0.02 * k), s, 0, 0, 7); c.fill(); };
    el(q, '#B3246B'); el(q - r * 0.014, '#FFE9F1'); el(q - r * 0.05, '#FBC9DD'); el(q - r * 0.082, '#F092BA');
  }
  disc(c, r * 0.07, '#FFF3C4');
  c.restore();
};
const beet: Food = (c, r) => { c.save(); upper(c, r); ['#5E0A2E', '#9C0E46', '#D42467', '#9C0E46', '#DC3A78', '#A3114B', '#DF467F', '#A81550', '#E2568B'].forEach((k, i) => disc(c, r * (1 - i * 0.108), k)); c.restore(); };
/** Tomato: a wall, and rooms with seeds in them. */
const tomato: Food = (c, r) => {
  c.save(); upper(c, r);
  disc(c, r, '#D81E0E'); disc(c, r * 0.96, '#FF5A3C');
  for (let i = 0; i < 3; i++) {
    c.save(); c.rotate(Math.PI + (Math.PI * (i + 0.5)) / 3);
    c.fillStyle = '#C8200F'; c.beginPath(); c.ellipse(r * 0.52, 0, r * 0.29, r * 0.2, 0, 0, 7); c.fill();
    for (let j = 0; j < 11; j++) {
      const a = (j / 11) * 6.28, x = r * 0.52 + r * 0.2 * Math.cos(a), y = r * 0.13 * Math.sin(a);
      c.fillStyle = '#FF8A4A'; c.beginPath(); c.ellipse(x, y, r * 0.045, r * 0.034, a, 0, 7); c.fill();
      c.fillStyle = '#FFE7A6'; c.beginPath(); c.ellipse(x, y, r * 0.028, r * 0.017, a, 0, 7); c.fill();
    }
    c.restore();
  }
  disc(c, r * 0.13, '#FF9A7A');
  c.restore();
};
const avocado: Food = (c, r) => {
  c.save(); upper(c, r);
  disc(c, r, '#1E3A1E'); disc(c, r * 0.955, '#7FB23A'); disc(c, r * 0.87, '#C6DB62'); disc(c, r * 0.76, '#EEF0A0');
  disc(c, r * 0.43, '#C9B45E'); disc(c, r * 0.4, '#6B3517'); c.fillStyle = 'rgba(255,220,170,.5)'; c.beginPath(); c.ellipse(-r * 0.14, -r * 0.2, r * 0.1, r * 0.06, -0.6, 0, 7); c.fill();
  c.restore();
};

/** Half a thing at (x, y), turned, with its shadow on whatever lies under it. */
const put = (c: Pen, sheet: () => Pen, food: Food, x: number, y: number, r: number, turn = 0, lift = 1) => {
  const s = sheet();
  s.translate(x, y); s.rotate((turn * Math.PI) / 180);
  food(s, r);
  const d = sheet();
  lay(d, s);
  d.globalCompositeOperation = 'source-in'; d.fillStyle = C.ink; d.fillRect(0, 0, 1920, 1080);
  lay(c, d, {x: 16 * lift, y: 22 * lift, blur: 18 * lift, alpha: 0.38});
  lay(c, d, {x: 4 * lift, y: 5 * lift, blur: 3 * lift, alpha: 0.35});
  lay(c, s);
};

const Cabbage: React.FC = () => {
  const draw = React.useCallback((c: Pen, sheet: () => Pen) => {
    c.fillStyle = C.yellow; c.fillRect(0, 0, 1920, 1080);
    put(c, sheet, cabbage, 1010, 850, 1010, 0, 2);
  }, []);
  return <AbsoluteFill><Draw draw={draw} /><div style={{...type(190, 800, C.ink), position: 'absolute', left: 54, bottom: 12, letterSpacing: '-0.045em'}}>Half a cabbage.</div></AbsoluteFill>;
};

const PICKED = [[cabbage, 'Cabbage'], [lemon, 'Lemon'], [onion, 'Onion']] as const;
const Screen: React.FC = () => {
  const draw = React.useCallback((c: Pen, sheet: () => Pen) => {
    c.fillStyle = C.mint; c.fillRect(0, 0, 1920, 1080);
    // the shelves of a fridge, and what is left on them
    const shelf = (y: number) => { c.fillStyle = 'rgba(20,90,70,.28)'; c.fillRect(0, y + 20, 1060, 34); c.fillStyle = '#F4FFFA'; c.fillRect(0, y, 1060, 22); c.fillStyle = '#7CCBAA'; c.fillRect(0, y + 16, 1060, 6); };
    put(c, sheet, cabbage, 330, 436, 372); put(c, sheet, avocado, 860, 436, 138); put(c, sheet, tomato, 640, 436, 118);
    put(c, sheet, orange, 60, 820, 190); put(c, sheet, lemon, 470, 820, 205); put(c, sheet, onion, 860, 820, 222);
    put(c, sheet, beet, 240, 1204, 190); put(c, sheet, lemon, 700, 1204, 170);
    shelf(436); shelf(820);
  }, []);
  const small = React.useCallback((c: Pen, sheet: () => Pen) => PICKED.forEach(([food], i) => put(c, sheet, food, 148 + 250 * i, 122, 106, 0, 0.5)), []);
  return (
    <AbsoluteFill>
      <Draw draw={draw} />
      <div style={{position: 'absolute', left: 1020, top: 0, right: 0, bottom: 0, background: C.red, boxShadow: '-16px 0 60px rgba(42,10,51,.4)'}}>
        <div style={{...type(50, 600, '#FFFFFF'), position: 'absolute', left: 64, top: 52}}>What have you got half of?</div>
        <div style={{position: 'absolute', left: 30, top: 130}}><Draw w={840} h={170} draw={small} /></div>
        {PICKED.map(([, n], i) => <div key={n} style={{...type(40, 600, '#FFFFFF'), position: 'absolute', left: 72 + 250 * i, width: 212, textAlign: 'center', top: 268}}>{n}</div>)}
        <div style={{...type(126, 800, C.yellow), position: 'absolute', left: 58, top: 410, whiteSpace: 'pre', lineHeight: 0.94, letterSpacing: '-0.04em'}}>{'Burnt\ncabbage,\nlemon butter'}</div>
        <div style={{...type(44, 600, '#FFFFFF'), position: 'absolute', left: 64, top: 800}}>25 minutes. Uses up all three.</div>
        <div style={{...type(64, 800, C.red), position: 'absolute', left: 64, right: 64, bottom: 0, height: 158, borderRadius: '158px 158px 0 0', background: C.yellow, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Cook it</div>
      </div>
    </AbsoluteFill>
  );
};

const Whole: React.FC = () => {
  const draw = React.useCallback((c: Pen, sheet: () => Pen) => {
    c.fillStyle = C.red; c.fillRect(0, 0, 1920, 1080);
    const pan = sheet();
    pan.fillStyle = '#1B1420';
    pan.save(); pan.translate(960, 540); pan.rotate(-0.42);
    pan.beginPath(); pan.roundRect(480, -62, 1200, 124, 50); pan.fill();
    pan.beginPath(); pan.arc(0, 0, 590, 0, 7); pan.fill(); pan.restore();
    const d = sheet(); lay(d, pan); d.globalCompositeOperation = 'source-in'; d.fillStyle = '#5A0010'; d.fillRect(0, 0, 1920, 1080);
    lay(c, d, {x: 34, y: 48, blur: 40, alpha: 0.75});
    lay(c, pan);
    c.save(); c.translate(960, 540);
    c.strokeStyle = '#4A3F52'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 584, 2.4, 5.2); c.stroke();
    disc(c, 528, '#2C2333'); c.restore();
    put(c, sheet, cabbage, 956, 532, 500, -24); put(c, sheet, lemon, 966, 548, 500, 156);
    put(c, sheet, orange, 120, 180, 270, 200); put(c, sheet, avocado, 1790, 800, 300, -62); put(c, sheet, onion, 170, 930, 300, 38);
  }, []);
  return <AbsoluteFill><Draw draw={draw} /></AbsoluteFill>;
};

export const IDEAS: Record<string, React.FC> = {a: Cabbage, b: Screen, c: Whole};
