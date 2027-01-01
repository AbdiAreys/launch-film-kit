import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Draw, lay, type Pen} from '../../src/engine/draw';
import {rand} from '../../src/engine/motion';
import {FONT, type} from './kit';

// Ebb tells people on tidal islands when the road is there. The one idea: the whole film is a sea chart cut out of sheets that lie on each other, and the water covers them one by one.
// The island and its road are in every picture. Names of water are in italics, as on every British chart.

const DEEP = ['#041C33', '#062A48', '#093B60', '#0D4F79', '#14678F', '#2284A4', '#45A3B5', '#7CC4C4', '#B4DFD0'];
const LAND = ['#F7E3A8', '#EBC878', '#8DAF5E', '#638F4C', '#42703B'];
const INK = '#06223C';

const grid = (x: number, y: number) => rand(x * 57.31 + y * 131.77);
const soft = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
  const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
  const a = grid(i, j), b = grid(i + 1, j), c = grid(i, j + 1), d = grid(i + 1, j + 1);
  return a + (b - a) * s + (c + (d - c) * s - a - (b - a) * s) * t;
};
const rough = (x: number, y: number) => 0.53 * soft(x, y) + 0.27 * soft(2.03 * x + 9, 2.03 * y) + 0.13 * soft(4.1 * x, 4.1 * y + 5) + 0.07 * soft(8.3 * x, 8.3 * y) - 0.5;
/** How far a point is from a line through points, and how far along it the nearest place is. */
const road = (x: number, y: number, pts: readonly (readonly [number, number])[]) => Math.min(...pts.slice(1).map(([bx, by], i) => {
  const [ax, ay] = pts[i];
  const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
  return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay));
}));

/** A chart of cut sheets. One sheet for each level: everything higher than it. Each throws its shadow on the ones below. */
const relief = (c: Pen, sheet: () => Pen, height: (x: number, y: number) => number, levels: readonly (readonly [number, string])[], drop = 1) => {
  const {width: W, height: H} = c.canvas;
  const k = c.getTransform().a;
  const S = 2;    // heights at every second pixel, smooth between them
  const gw = Math.ceil(W / S) + 2, gh = Math.ceil(H / S) + 2;
  const z = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) z[j * gw + i] = height((i * S) / k, (j * S) / k);
  const full = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (x / S) | 0, j = (y / S) | 0, u = x / S - i, v = y / S - j, o = j * gw + i;
    full[y * W + x] = (z[o] * (1 - u) + z[o + 1] * u) * (1 - v) + (z[o + gw] * (1 - u) + z[o + gw + 1] * u) * v;
  }
  for (const [at, color] of levels) {
    const s = sheet();
    const img = s.createImageData(W, H);
    const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const o = y * W + x;
      const g = Math.abs(full[o + (x < W - 1 ? 1 : -1)] - full[o]) + Math.abs(full[y < H - 1 ? o + W : o - W] - full[o]) + 1e-5;
      img.data[4 * o] = rgb[0]; img.data[4 * o + 1] = rgb[1]; img.data[4 * o + 2] = rgb[2];
      img.data[4 * o + 3] = 255 * Math.max(0, Math.min(1, 0.5 + (full[o] - at) / g));
    }
    s.putImageData(img, 0, 0);
    const dark = sheet();
    lay(dark, s);
    dark.globalCompositeOperation = 'source-in';
    dark.fillStyle = '#00101F';
    dark.fillRect(0, 0, 1920, 1080);
    const rim = sheet();
    lay(rim, s);
    rim.globalCompositeOperation = 'source-in';
    rim.fillStyle = '#FFFFFF';
    rim.fillRect(0, 0, 1920, 1080);
    lay(c, dark, {x: 9 * drop, y: 16 * drop, blur: 13 * drop, alpha: 0.42});
    lay(c, dark, {x: 2.5 * drop, y: 4.5 * drop, blur: 2.5 * drop, alpha: 0.38});
    lay(c, rim, {x: -1.3, y: -1.6, alpha: 0.5});
    lay(c, s);
  }
};
/** The road: a soft bend from the mainland to the middle of the island. */
const WAY = Array.from({length: 25}, (_, i) => { const t = i / 24, u = 1 - t; return [u ** 3 * 120 + 3 * u * u * t * 720 + 3 * u * t * t * 760 + t ** 3 * 1250, u ** 3 * 985 + 3 * u * u * t * 800 + 3 * u * t * t * 560 + t ** 3 * 440] as const; });
const isle = (x: number, y: number) => {
  const n = rough(x / 260, y / 260);
  const main = 0.9 - Math.hypot((x + 120) / 620, (y - 1180) / 480);
  const island = 0.92 - Math.hypot((x - 1440 + 0.25 * (y - 330)) / 430, (y - 330) / 300);
  const way = 0.055 - road(x + 60 * n, y + 60 * n, WAY) / 420;
  return Math.max(main + 0.62 * n, island + 0.62 * n, way + 0.1 * n, -1.5 + 0.9 * n + 0.5 * soft(x / 700, y / 700));
};
const STEPS = [...DEEP.slice(1).map((c, i) => [-1.05 + 0.125 * i, c] as const), [0, LAND[0]] as const, [0.1, LAND[1]] as const, [0.2, LAND[2]] as const, [0.38, LAND[3]] as const, [0.56, LAND[4]] as const];
const halo = (c: Pen, text: string, x: number, y: number, font: string, color: string, turn = 0, gap = 0) => { c.save(); c.translate(x, y); c.rotate(turn); c.font = font; c.letterSpacing = `${gap}px`; c.fillStyle = color; c.textAlign = 'center'; c.fillText(text, 0, 0); c.restore(); };

const Chart: React.FC = () => {
  const draw = React.useCallback((c: Pen, sheet: () => Pen) => {
    c.fillStyle = DEEP[0];
    c.fillRect(0, 0, 1920, 1080);
    relief(c, sheet, isle, STEPS);
    c.save();    // the road on the sand
    c.strokeStyle = '#B5402A'; c.lineWidth = 7; c.setLineDash([20, 13]); c.lineJoin = 'round';
    c.beginPath(); WAY.forEach(([x, y], i) => { const n = rough(x / 260, y / 260); c[i ? 'lineTo' : 'moveTo'](x - 60 * n, y - 60 * n); }); c.stroke(); c.restore();
    const done: [number, number][] = [];    // soundings, only where there is water, and never near each other
    for (let i = 0; i < 260 && done.length < 30; i++) {
      const x = 60 + 1800 * rand(i + 3), y = 60 + 970 * rand(i + 400);
      const z = isle(x, y);
      if (z > -0.3 || (x < 860 && y < 330) || done.some(([a, b]) => Math.hypot(a - x, b - y) < 150)) continue;
      done.push([x, y]);
      halo(c, String(Math.round(-z * 14)), x, y, `italic 500 30px ${FONT}`, 'rgba(214,240,240,.8)');
    }
    halo(c, 'Skerra', 1462, 372, `700 124px ${FONT}`, '#FFFFFF', 0, 2);
  }, []);
  return (
    <AbsoluteFill>
      <Draw draw={draw} />
      <div style={{...type(104, 700, '#FFFFFF'), position: 'absolute', left: 64, top: 52, lineHeight: 1, whiteSpace: 'pre'}}>{'This road\nis gone at 14:10.'}</div>
    </AbsoluteFill>
  );
};

/** From the side, at 14:10. Each sheet of water is nearer and darker than the one behind it. */
const wave = (c: Pen, y: number, high: number, long: number, at: number) => { c.beginPath(); c.moveTo(-60, 1200); for (let x = -60; x <= 1980; x += 6) { const p = (x / long + at) * 2 * Math.PI; c.lineTo(x - high * 0.55 * Math.sin(p), y - high * Math.cos(p) - 7 * Math.sin(x / 190 + at * 9)); } c.lineTo(1980, 1200); c.closePath(); };
const paper = (c: Pen, color: string, shape: () => void, lift = 1) => {
  c.save(); const k = c.getTransform().a;
  c.shadowColor = 'rgba(0,20,40,.45)'; c.shadowBlur = 34 * lift * k; c.shadowOffsetX = 6 * k * lift; c.shadowOffsetY = -6 * k * lift; c.fillStyle = color; shape(); c.fill();
  c.restore();
};
const Flood: React.FC = () => {
  const draw = React.useCallback((c: Pen) => {
    c.fillStyle = '#F8DC94'; c.fillRect(0, 0, 1920, 1080);
    paper(c, '#FBEBC0', () => { c.beginPath(); c.arc(1500, 470, 560, 0, 7); }, 0.8);
    paper(c, '#FFF7E0', () => { c.beginPath(); c.arc(1500, 470, 330, 0, 7); }, 0.8);
    const hill = (x0: number, w: number, h: number, seed: number) => () => { c.beginPath(); c.moveTo(x0, 640); for (let i = 0; i <= 80; i++) { const t = i / 80; c.lineTo(x0 + w * t, 600 - h * Math.sin(Math.PI * t) ** 0.8 * (0.72 + 0.56 * soft(t * 5 + seed, seed))); } c.lineTo(x0 + w, 640); c.closePath(); };
    paper(c, LAND[2], hill(1010, 1000, 210, 3), 0.6);
    paper(c, LAND[3], hill(1180, 900, 150, 8), 0.6);
    paper(c, DEEP[7], () => wave(c, 560, 9, 210, 0.2), 0.7);
    paper(c, DEEP[6], () => wave(c, 606, 14, 270, 0.55), 0.8);
    c.save(); const k = c.getTransform().a;
    c.shadowColor = 'rgba(0,20,40,.5)'; c.shadowBlur = 40 * k; c.shadowOffsetX = 14 * k; c.shadowOffsetY = 18 * k;
    c.fillStyle = '#FFFFFF'; c.font = `700 760px ${FONT}`; c.letterSpacing = '-34px'; c.fillText('14:', 20, 850); c.fillText('0', 1140, 850); c.restore();
    // the hut on legs that is there for whoever did not make it
    c.save(); c.translate(880, 300); c.fillStyle = INK; for (const x of [14, 100, 186]) c.fillRect(x, 120, 16, 560); c.fillRect(8, 300, 200, 11);
    c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(22, 130); c.lineTo(108, 300); c.moveTo(194, 130); c.lineTo(108, 300); c.stroke();
    c.restore();
    paper(c, '#FFFFFF', () => { c.beginPath(); c.rect(880, 282, 216, 160); }, 0.5);
    paper(c, '#C93A26', () => { c.beginPath(); c.moveTo(850, 290); c.lineTo(988, 190); c.lineTo(1126, 290); c.closePath(); }, 0.5);
    c.fillStyle = INK; c.fillRect(908, 334, 58, 108); c.fillRect(1006, 334, 64, 48);
    paper(c, DEEP[5], () => wave(c, 700, 20, 340, 0.1));
    paper(c, '#C93A26', () => { c.beginPath(); c.moveTo(330, 850); c.lineTo(352, 772); c.quadraticCurveTo(360, 748, 388, 746); c.lineTo(560, 742); c.quadraticCurveTo(586, 742, 602, 764); c.lineTo(650, 826); c.lineTo(790, 850); c.lineTo(790, 960); c.lineTo(330, 960); c.closePath(); }, 0.6);
    c.fillStyle = '#F6D9CF'; c.beginPath(); c.moveTo(372, 830); c.lineTo(386, 776); c.lineTo(468, 773); c.lineTo(468, 830); c.closePath(); c.fill(); c.beginPath(); c.moveTo(486, 830); c.lineTo(486, 772); c.lineTo(572, 770); c.lineTo(618, 830); c.closePath(); c.fill();
    paper(c, DEEP[4], () => wave(c, 850, 25, 430, 0.62));
    paper(c, DEEP[2], () => wave(c, 950, 30, 560, 0.25), 1.3);
    paper(c, DEEP[0], () => wave(c, 1040, 34, 800, 0.8), 1.6);
  }, []);
  return <AbsoluteFill><Draw draw={draw} /></AbsoluteFill>;
};

const basin = (x: number, y: number) => 1.6 * (Math.hypot((x - 980 + 0.2 * (y - 540)) / 1260, (y - 548) / 700) - 1) + 0.5 * rough(x / 300 + 4, y / 300);
const DAY = Array.from({length: 97}, (_, i) => [i / 96, Math.cos(((i / 4 - 5.35) / 12.42) * 2 * Math.PI)] as const);
const Screen: React.FC = () => {
  const draw = React.useCallback((c: Pen, sheet: () => Pen) => {
    c.fillStyle = DEEP[1]; c.fillRect(0, 0, 1920, 1080);
    relief(c, sheet, basin, [...DEEP.slice(3).map((col, i) => [-0.44 + 0.085 * i, col] as const), [0.12, LAND[0]], [0.2, LAND[1]], [0.29, LAND[2]], [0.42, LAND[3]], [0.58, LAND[4]]], 1.15);
  }, []);
  const X0 = 370, WIDE = 1200, MID = 742, UP = 74;
  const px = (t: number) => X0 + WIDE * ((t * 24 - 5) / 13);
  const curve = DAY.filter(([t]) => t * 24 >= 5 && t * 24 <= 18).map(([t, h]) => `${px(t)} ${MID - UP * h}`).join('L');
  const a = px(8.92 / 24), b = px(14.17 / 24);
  return (
    <AbsoluteFill>
      <Draw draw={draw} />
      <div style={{...type(50, 500, '#9FD6DA'), fontStyle: 'italic', position: 'absolute', left: 372, top: 206}}>To Skerra on foot, back after lunch</div>
      <div style={{...type(138, 700, '#FFFFFF'), position: 'absolute', left: 366, top: 280, lineHeight: 1.04, whiteSpace: 'pre'}}>{'Leave at 9:20.\nBe back by 13:40.'}</div>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <rect x={a} y={MID - 104} width={b - a} height={178} fill={LAND[0]} />
        <path d={`M${curve}L${px(18 / 24)} ${MID + 74}L${px(5 / 24)} ${MID + 74}Z`} fill="#2F93AE" />
        <path d={`M${curve}`} stroke="#FFFFFF" strokeWidth={5} fill="none" />
        {[[9.33, '9:20'], [13.67, '13:40']].map(([h, l]) => <g key={l}><rect x={px(+h / 24) - 3} y={MID - 96} width={6} height={170} fill="#B5402A" /><text x={px(+h / 24)} y={MID + 126} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={44} fill="#FFFFFF">{l}</text></g>)}
        <text x={(a + b) / 2} y={MID - 42} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={42} fill={INK}>The road is dry</text>
      </svg>
    </AbsoluteFill>
  );
};

export const IDEAS: Record<string, React.FC> = {a: Chart, b: Flood, c: Screen};
