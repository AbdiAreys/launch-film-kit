import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Draw, lay, type Pen} from '../../src/engine/draw';
import {type} from './kit';

// Hold waits on the phone for you, and calls you when a person picks up. The one idea: the whole wait is one telephone cord that never ends.
// It writes the word, it is the queue, it is the line to the person. Red on red, and white only for what somebody says.

const RED = '#E4102A';
type P = readonly [number, number];
/** A soft line through points, as many short steps of the same length. */
const through = (pts: readonly P[], step = 3): P[] => {
  const raw: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    for (let j = 0; j < 60; j++) {
      const t = j / 60;
      const f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      raw.push([f(0), f(1)]);
    }
  }
  raw.push(pts[pts.length - 1]);
  const out: P[] = [raw[0]];
  let left = step;
  for (let i = 1; i < raw.length; i++) {
    let [x, y] = raw[i - 1];
    let d = Math.hypot(raw[i][0] - x, raw[i][1] - y);
    while (d >= left) { const k = left / d; x += (raw[i][0] - x) * k; y += (raw[i][1] - y) * k; out.push([x, y]); d -= left; left = step; }
    left -= d;
  }
  return out;
};

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const SKIN = [[0, '#4E000D'], [0.16, '#8F0217'], [0.4, '#CF0E27'], [0.66, '#F0283C'], [0.86, '#FF7B76'], [0.95, '#FFD9D2'], [1, '#FFF4F0']].map(([a, c]) => [a as number, hex(c as string)] as const);
const DARK = hex('#54000E');
const tube = (u: number, near: number) => {
  const k = SKIN.findIndex(([a]) => a >= u);
  const [a, p] = SKIN[Math.max(0, k - 1)], [b, q] = SKIN[k];
  const t = b > a ? (u - a) / (b - a) : 0;
  const m = Math.min(1, 0.18 + 0.95 * near);
  return `rgb(${p.map((v, i) => Math.round(DARK[i] + (v + (q[i] - v) * t - DARK[i]) * m)).join(',')})`;
};

type Cord = {r: number; thick: number; pitch: number; tight?: (share: number) => number};
/** A coiled cord along a line. Half of every turn lies behind, half in front; what comes later lies over what came before. `tight` 0 is a cord pulled straight. */
const cord = (c: Pen, sheet: () => Pen, pts: readonly P[], {r, thick, pitch, tight = () => 1}: Cord, lift = 1) => {
  const line = through(pts);
  const len = line.length * 3;
  const turns = len / pitch;
  const PER = thick > 90 ? 240 : 120;
  const n = Math.floor(turns * PER);
  const size = (i: number) => tight(Math.max(0, Math.min(1, i / n)));
  const at = (j: number) => {
    const i = Math.max(0, Math.min(n, j));
    const u = (i / n) * (line.length - 2);
    const k = Math.min(line.length - 2, Math.floor(u));
    const [x, y] = line[k];
    const q = line[Math.min(line.length - 1, k + 4)], o = line[Math.max(0, k - 4)];
    const d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
    const t = [(q[0] - o[0]) / d, (q[1] - o[1]) / d];
    const a = (2 * Math.PI * i) / PER;
    const g = r * size(i);
    const e = line[k + 1];
    return [x + (e[0] - x) * (u - k) - t[1] * g * Math.cos(a) + t[0] * g * 0.34 * Math.sin(a), y + (e[1] - y) * (u - k) + t[0] * g * Math.cos(a) + t[1] * g * 0.34 * Math.sin(a)] as P;
  };
  const body = sheet();
  body.lineCap = 'round';
  const fine = thick > 90 ? 34 : 9;
  // Half of each turn is behind, half in front, and a front half is drawn after the back halves on both sides of it.
  // One half at a time, from its dark edge to its light: every coat goes along the whole half before the next, so the tube is smooth.
  const half = (h: number) => {
    const from = Math.max(0, (h * PER) / 2), to = Math.min(n, ((h + 1) * PER) / 2);
    if (from >= to) return;
    const q = Array.from({length: to - from + 1}, (_, j) => [at(from + j), at(from + j + 1), from + j] as const);
    for (let w = 0; w < fine; w++) {
      const u = w / (fine - 1);
      const up = 0.3 * u * thick;
      body.lineWidth = thick * (1 - u * 0.95);
      for (const [a, b, i] of q) {
        const g = size(i);
        body.strokeStyle = tube(u, 0.5 + 0.5 * (Math.sin((2 * Math.PI * i) / PER) * g + 1 - g));
        body.beginPath();
        body.moveTo(a[0] - up * 0.45, a[1] - up * 0.9);
        body.lineTo(b[0] - up * 0.45, b[1] - up * 0.9);
        body.stroke();
      }
    }
  };
  for (let h = -3; h < (2 * n) / PER + 1; h += 2) { half(h + 4); half(h + 1); }
  const dark = sheet();
  lay(dark, body);
  dark.globalCompositeOperation = 'source-in';
  dark.fillStyle = '#7A0014';
  dark.fillRect(0, 0, 1920, 1080);
  lay(c, dark, {x: 10 * lift, y: 26 * lift, blur: 16 * lift, alpha: 0.75});
  lay(c, dark, {x: 3 * lift, y: 7 * lift, blur: 4 * lift, alpha: 0.6});
  lay(c, body);
};

const floor = (c: Pen) => {
  c.fillStyle = RED;
  c.fillRect(0, 0, 1920, 1080);
  const g = c.createRadialGradient(560, 140, 100, 900, 540, 1500);
  g.addColorStop(0, 'rgba(255,92,84,.55)');
  g.addColorStop(0.5, 'rgba(228,16,42,0)');
  g.addColorStop(1, 'rgba(120,0,20,.6)');
  c.fillStyle = g;
  c.fillRect(0, 0, 1920, 1080);
};

/** The word, written in one go: h, o, l, d. */
const WORD: P[] = [
  [-260, 760], [-60, 800], [110, 660], [270, 350], [290, 130], [215, 110], [190, 300], [188, 620], [176, 800], [202, 838], [228, 700], [320, 530], [425, 560], [435, 700], [450, 830], [540, 850], [640, 760],
  [720, 590], [830, 530], [760, 550], [670, 690], [730, 850], [870, 850], [945, 700], [890, 560], [820, 560], [890, 630], [1010, 620],
  [1130, 420], [1190, 200], [1130, 100], [1060, 240], [1060, 560], [1090, 800], [1190, 850], [1290, 760],
  [1370, 600], [1500, 530], [1420, 535], [1310, 680], [1350, 840], [1490, 840], [1566, 690], [1650, 420], [1690, 200], [1645, 105], [1590, 230], [1580, 520], [1600, 760], [1700, 856], [1860, 790], [2160, 640],
];
const Word: React.FC = () => {
  const draw = React.useCallback((c: Pen, sheet: () => Pen) => { floor(c); cord(c, sheet, WORD, {r: 40, thick: 25, pitch: 27}); }, []);
  return <AbsoluteFill><Draw draw={draw} /><div style={{...type(46, 500, '#FFFFFF'), position: 'absolute', left: 0, right: 0, bottom: 44, textAlign: 'center'}}>Your call is important to us.</div></AbsoluteFill>;
};

const Near: React.FC = () => {
  const draw = React.useCallback((c: Pen, sheet: () => Pen) => { floor(c); cord(c, sheet, [[-700, 1210], [0, 960], [960, 620], [1920, 230], [2600, -40]], {r: 430, thick: 190, pitch: 372}, 3); }, []);
  return (
    <AbsoluteFill>
      <Draw draw={draw} />
      <div style={{...type(120, 600, '#FFFFFF'), position: 'absolute', left: 60, top: 30}}>Number 14.</div>
      <div style={{...type(120, 600, '#FFFFFF'), position: 'absolute', right: 60, bottom: 44}}>Still 14.</div>
    </AbsoluteFill>
  );
};

const INK = '#4A000C';
const LINES = [['14:02', 'Halden Energy. All lines are busy.'], ['14:31', 'Number 6 in the queue.'], ['14:49', 'Pressed 2 for bills.']] as const;
const Screen: React.FC = () => {
  const under = React.useCallback((c: Pen, sheet: () => Pen) => { floor(c); cord(c, sheet, [[-200, 300], [120, 180], [420, 330], [330, 640], [90, 760], [200, 960], [520, 930], [760, 800]], {r: 74, thick: 44, pitch: 48}, 1.5); }, []);
  const over = React.useCallback((c: Pen, sheet: () => Pen) => cord(c, sheet, [[590, 912], [700, 860], [860, 842], [1060, 842], [1250, 842], [1380, 842]], {r: 74, thick: 44, pitch: 48, tight: (s) => Math.max(0, 1 - s * 1.7) ** 1.6}, 1), []);
  return (
    <AbsoluteFill>
      <Draw draw={under} />
      <div style={{position: 'absolute', left: 640, top: 0, right: 0, bottom: 0, background: '#FFD9D6', boxShadow: '-20px 0 70px rgba(90,0,16,.55)'}}>
        <div style={{...type(40, 600, INK), position: 'absolute', left: 72, top: 60}}>Waiting for you since 14:02</div>
        {LINES.map(([t, l], i) => <div key={t} style={{...type(40, 500, INK), opacity: 0.62, position: 'absolute', left: 72, top: 140 + 66 * i, display: 'flex', gap: 36}}><span>{t}</span><span>{l}</span></div>)}
        <div style={{...type(150, 600, RED), position: 'absolute', left: 66, top: 392, whiteSpace: 'pre', lineHeight: 0.98}}>{'Somebody\npicked up.'}</div>
      </div>
      <Draw draw={over} />
      <div style={{...type(64, 600, '#FFFFFF'), position: 'absolute', left: 1330, top: 750, width: 590, height: 184, background: RED, borderRadius: '92px 0 0 92px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 22px 44px rgba(120,0,20,.4)'}}>Talk to Ingrid</div>
      <div style={{...type(40, 500, INK), position: 'absolute', left: 1404, top: 962}}>Billing. Waited 47 minutes.</div>
    </AbsoluteFill>
  );
};

export const IDEAS: Record<string, React.FC> = {a: Word, b: Near, c: Screen};
