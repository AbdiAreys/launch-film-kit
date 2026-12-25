import React, {useLayoutEffect, useRef} from 'react';
import {clamp01, lerp} from './motion.ts';
import {crumb, leaves} from './crumble-math.ts';

// A picture that breaks into lit cubes and streams to a point. The maths is in crumble-math.ts.

const W = 1920;
const H = 1080;

type Sheet = {pic: HTMLCanvasElement; cols: number; rows: number; col: Float32Array; lv: Float32Array};
const sheets = new Map<string, Sheet>();

const cellsOf = (paint: (g: CanvasRenderingContext2D) => void, w: number, h: number, cell: number, seed: number, paintKey: string): Sheet => {
  const key = `${paintKey}|${w}x${h}|${cell}|${seed}`;
  const known = sheets.get(key);
  if (known) return known;
  const pic = document.createElement('canvas');
  [pic.width, pic.height] = [w, h];
  const g = pic.getContext('2d', {willReadFrequently: true}) as CanvasRenderingContext2D;
  paint(g);
  const d = g.getImageData(0, 0, w, h).data;
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const col = new Float32Array(cols * rows * 4);
  const lv = new Float32Array(cols * rows);
  for (let ry = 0; ry < rows; ry++) {
    for (let rx = 0; rx < cols; rx++) {
      const x0 = rx * cell;
      const y0 = ry * cell;
      const x1 = Math.min(w, x0 + cell);
      const y1 = Math.min(h, y0 + cell);
      let r = 0;
      let gg = 0;
      let b = 0;
      let a = 0;
      let n = 0;
      for (let y = y0; y < y1; y++) {
        let i = (y * w + x0) * 4;
        for (let x = x0; x < x1; x++, i += 4) {
          r += d[i];
          gg += d[i + 1];
          b += d[i + 2];
          a += d[i + 3];
          n++;
        }
      }
      const k = ry * cols + rx;
      if (n) {
        col[k * 4] = r / n;
        col[k * 4 + 1] = gg / n;
        col[k * 4 + 2] = b / n;
        col[k * 4 + 3] = a / n;
      }
      lv[k] = leaves(rx, ry, cols, rows, seed);
    }
  }
  const made = {pic, cols, rows, col, lv};
  sheets.set(key, made);
  return made;
};

const hex = (s: string): [number, number, number] => {
  const t = s.replace('#', '');
  const p = t.length === 3 ? t.split('').map((k) => parseInt(k + k, 16)) : [0, 2, 4].map((i) => parseInt(t.slice(i, i + 2), 16));
  return [p[0], p[1], p[2]];
};

type Buf = {
  cap: number;
  x: Float32Array;
  y: Float32Array;
  z: Float32Array;
  s: Float32Array;
  turn: Float32Array;
  pale: Float32Array;
  o: Float32Array;
  id: Int32Array;
  ord: Uint32Array;
};
const buf: Buf = {cap: 0, x: new Float32Array(0), y: new Float32Array(0), z: new Float32Array(0), s: new Float32Array(0), turn: new Float32Array(0), pale: new Float32Array(0), o: new Float32Array(0), id: new Int32Array(0), ord: new Uint32Array(0)};
const room = (n: number) => {
  if (buf.cap >= n) return;
  const c = Math.max(256, n);
  buf.cap = c;
  buf.x = new Float32Array(c);
  buf.y = new Float32Array(c);
  buf.z = new Float32Array(c);
  buf.s = new Float32Array(c);
  buf.turn = new Float32Array(c);
  buf.pale = new Float32Array(c);
  buf.o = new Float32Array(c);
  buf.id = new Int32Array(c);
  buf.ord = new Uint32Array(c);
};

export const Crumble: React.FC<{
  /** frame of the shot */
  f: number;
  /** first frame a cell may leave */
  at: number;
  /** frames over which cells leave, each staggered by its own number */
  over: number;
  /** paints the picture, w x h, into the cached offscreen canvas */
  paint: (g: CanvasRenderingContext2D) => void;
  w: number;
  h: number;
  /** cell size in picture pixels */
  cell: number;
  /** point on screen the cubes are pulled into */
  to: {x: number; y: number};
  /** affine map from picture pixels to screen pixels */
  place: (x: number, y: number) => [number, number];
  /** colour the cubes turn toward */
  pale: string;
  seed?: number;
  /** changes whenever the paint changes */
  paintKey: string;
}> = ({f, at, over, paint, w, h, cell, to, place, pale, seed = 1, paintKey}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    const sheet = cellsOf(paint, w, h, cell, seed, paintKey);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.filter = 'none';
    ctx.clearRect(0, 0, W, H);

    const p0 = place(0, 0);
    const p1 = place(w, 0);
    const p2 = place(0, h);
    const A = (p1[0] - p0[0]) / w;
    const B = (p1[1] - p0[1]) / w;
    const C = (p2[0] - p0[0]) / h;
    const D = (p2[1] - p0[1]) / h;
    const E = p0[0];
    const F = p0[1];
    const sc = Math.hypot(A, B) || 1;
    const ul = Math.hypot(A, B) || 1;
    const vl = Math.hypot(C, D) || 1;
    const ux = A / ul;
    const uy = B / ul;
    const vx = C / vl;
    const vy = D / vl;
    const {cols, rows, col: cols4, lv} = sheet;

    const quad = (path: Path2D, x0: number, y0: number, x1: number, y1: number, pad: number) => {
      const ax = E + A * x0 + C * y0;
      const ay = F + B * x0 + D * y0;
      const bx = E + A * x1 + C * y0;
      const by = F + B * x1 + D * y0;
      const cx = E + A * x1 + C * y1;
      const cy = F + B * x1 + D * y1;
      const dx = E + A * x0 + C * y1;
      const dy = F + B * x0 + D * y1;
      path.moveTo(ax - pad * ux - pad * vx, ay - pad * uy - pad * vy);
      path.lineTo(bx + pad * ux - pad * vx, by + pad * uy - pad * vy);
      path.lineTo(cx + pad * ux + pad * vx, cy + pad * uy + pad * vy);
      path.lineTo(dx - pad * ux + pad * vx, dy - pad * uy + pad * vy);
      path.closePath();
    };

    const normal = new Path2D();
    const lead = new Path2D();
    let nNormal = 0;
    let nLead = 0;
    let nLeft = 0;
    room(cols * rows);
    for (let ry = 0; ry < rows; ry++) {
      for (let rx = 0; rx < cols; rx++) {
        const k = ry * cols + rx;
        const leaveF = at + lv[k] * over;
        const age = f - leaveF;
        const x0 = rx * cell;
        const y0 = ry * cell;
        const x1 = Math.min(w, x0 + cell);
        const y1 = Math.min(h, y0 + cell);
        if (age >= 0) {
          if (cols4[k * 4 + 3] < 3) continue;
          const hx = E + A * ((x0 + x1) / 2) + C * ((y0 + y1) / 2);
          const hy = F + B * ((x0 + x1) / 2) + D * ((y0 + y1) / 2);
          const cr = crumb(age, rx, ry, {x: hx, y: hy}, to, cell * sc, seed);
          if (cr.o <= 0.001) continue;
          buf.x[nLeft] = cr.x;
          buf.y[nLeft] = cr.y;
          buf.z[nLeft] = cr.z;
          buf.s[nLeft] = cr.s;
          buf.turn[nLeft] = cr.turn;
          buf.pale[nLeft] = cr.pale;
          buf.o[nLeft] = cr.o;
          buf.id[nLeft] = k;
          buf.ord[nLeft] = nLeft;
          nLeft++;
        } else if (leaveF - f <= 2) {
          quad(lead, x0, y0, x1, y1, -1.5);
          nLead++;
        } else {
          quad(normal, x0, y0, x1, y1, 0.5);
          nNormal++;
        }
      }
    }

    if (nNormal > 0) {
      ctx.save();
      ctx.clip(normal);
      ctx.setTransform(A, B, C, D, E, F);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(sheet.pic, 0, 0);
      ctx.restore();
    }
    if (nLead > 0) {
      ctx.save();
      ctx.clip(lead);
      ctx.setTransform(A, B, C, D, E, F);
      ctx.imageSmoothingQuality = 'high';
      ctx.filter = 'brightness(1.25)';
      ctx.drawImage(sheet.pic, 0, 0);
      ctx.restore();
    }

    if (nLeft > 0) {
      const [pr, pg, pb] = hex(pale);
      const ord = buf.ord.subarray(0, nLeft);
      ord.sort((i, j) => buf.z[i] - buf.z[j]);
      for (let oi = 0; oi < nLeft; oi++) {
        const i = ord[oi];
        const k4 = buf.id[i] * 4;
        const ca = cols4[k4 + 3] / 255;
        if (ca <= 0.01) continue;
        const paleK = buf.pale[i];
        const fr = clamp01(lerp(cols4[k4], pr, paleK) / 255) * 255;
        const fg = clamp01(lerp(cols4[k4 + 1], pg, paleK) / 255) * 255;
        const fb = clamp01(lerp(cols4[k4 + 2], pb, paleK) / 255) * 255;
        const size = cell * sc * buf.s[i] * (1100 / (1100 - buf.z[i]));
        if (size < 0.2) continue;
        const alpha = clamp01(buf.o[i] * ca);
        if (alpha <= 0.01) continue;
        ctx.globalAlpha = alpha;
        const x = buf.x[i];
        const y = buf.y[i];
        const turn = buf.turn[i];
        const cs = Math.cos(turn);
        const sn = Math.sin(turn);
        ctx.setTransform(cs, sn, -sn, cs, x, y);
        if (size < 5) {
          ctx.fillStyle = `rgb(${fr | 0},${fg | 0},${fb | 0})`;
          ctx.fillRect(-size / 2, -size / 2, size, size);
          continue;
        }
        const hs = size / 2;
        const dxs = 0.32 * size;
        const dys = -0.26 * size;
        ctx.fillStyle = `rgb(${(fr * 0.55) | 0},${(fg * 0.55) | 0},${(fb * 0.55) | 0})`;
        ctx.beginPath();
        ctx.moveTo(hs, -hs);
        ctx.lineTo(hs + dxs, -hs + dys);
        ctx.lineTo(hs + dxs, hs + dys);
        ctx.lineTo(hs, hs);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = `rgb(${Math.min(255, fr * 1.3) | 0},${Math.min(255, fg * 1.3) | 0},${Math.min(255, fb * 1.3) | 0})`;
        ctx.beginPath();
        ctx.moveTo(-hs, -hs);
        ctx.lineTo(-hs + dxs, -hs + dys);
        ctx.lineTo(hs + dxs, -hs + dys);
        ctx.lineTo(hs, -hs);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = `rgb(${fr | 0},${fg | 0},${fb | 0})`;
        ctx.fillRect(-hs, -hs, size, size);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
    }
  });
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, pointerEvents: 'none'}} />;
};
