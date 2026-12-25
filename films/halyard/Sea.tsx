// The water, the only ground of the film: one mark every few pixels of the world, under one camera. Everything that is said or done on the
// water is done by turning marks: wakes, rings, words and the calm edge round a screen. The nap taste (docs/tastes/nap.md), on an open sea.
import React from 'react';
import {sheen} from '../../src/engine/lean';
import {clamp01, lerp, rand} from '../../src/engine/motion';
import type {Point} from '../../src/engine/stretch';
import {EVENING, MORNING, YES} from './product';

export type Eye = {x: number; y: number; zoom: number};
export type Box = {x: number; y: number; w: number; h: number};
/** A line of words combed into the water. `hit` says whether a point is in a letter, `come` and `go` are 0 to 1 from left to right. */
export type Combed = {box: Box; hit: (x: number, y: number) => number; come: number; go: number; yes?: boolean};
export type Wake = {pts: readonly Point[]; /** half width at its head, and what it grows by at its tail */ wide: number; grow: number; strong: number};

const STEP = 5.33;
const LIES = -45;
const SAYS = LIES + 92;
const SHADES = 14;
/** About how many marks the frame holds, however much water is in it. */
const MARKS = 26000;
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => `rgb(${rgb(a).map((v, i) => Math.round(lerp(v, rgb(b)[i], t))).join(',')})`;
const ramp3 = (s: readonly string[], t: number) => (t < 0.5 ? mix(s[0], s[1], t * 2) : mix(s[1], s[2], t * 2 - 1));
const mod = (v: number, m: number) => ((v % m) + m) % m;

/** A gust is a darker patch that travels down the wind, and there is always another behind it. */
const gustAt = (x: number, y: number, f: number) => {
  const u = x - f * 3.4;
  const v = y + f * 3.4;
  const col = Math.floor(u / 1150);
  const gx = mod(u, 1150) - 575;
  const gy = mod(v + 410 * col, 790) - 395;
  const a = (gx - gy) / 1.414 / 330;
  const b = (gx + gy) / 1.414 / 150;
  return Math.exp(-(a * a + b * b) * (1.4 + 0.5 * Math.sin(x / 23 + y / 17)));
};

export const Sea: React.FC<{
  f: number;
  eye: Eye;
  /** the camera one frame ago: every mark is drawn out along the way it has just moved, as a shutter would smear it */
  was: Eye;
  words: readonly Combed[];
  wakes: readonly Wake[];
  /** screens that lie in the water: the water is pushed aside round each */
  calm: readonly Box[];
  /** a card the wakes thin out and fade towards, so that none ends at its edge */
  shy: Box | null;
  rings: readonly {at: Point; r: number; wide: number}[];
  /** the morning comes across from the right: where its edge is, or null before it starts, and -1e9 when it is everywhere */
  front: number | null;
}> = ({f, eye, was, words, wakes, calm, shy, rings, front}) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    const {zoom} = eye;
    const [ox, oy] = [960 - eye.x * zoom, 540 - eye.y * zoom];
    const dawnAt = (x: number) => (front === null ? 0 : clamp01((x - front) / 420 + 0.5));
    const left = dawnAt(eye.x - 960 / zoom);
    const right = dawnAt(eye.x + 960 / zoom);
    const under = g.createLinearGradient(0, 0, 1920, 0);
    for (let i = 0; i <= 8; i++) under.addColorStop(i / 8, mix(EVENING.ground, MORNING.ground, left + right === 0 ? 0 : dawnAt(eye.x + (i * 240 - 960) / zoom)));
    g.fillStyle = under;
    g.fillRect(0, 0, 1920, 1080);

    // where each wake lies, so that a mark far from all of them asks nothing
    const beds = wakes.filter((w) => w.strong > 0.02 && w.pts.length > 1).map((w) => {
      const xs = w.pts.map((p) => p[0]);
      const ys = w.pts.map((p) => p[1]);
      const m = w.wide + w.grow;
      return {w, x0: Math.min(...xs) - m, x1: Math.max(...xs) + m, y0: Math.min(...ys) - m, y1: Math.max(...ys) + m};
    });
    const live = words.filter((w) => w.come > 0 && w.go < 1);
    /** whether the comb has made the letters here and not yet taken them away */
    const written = (w: Combed, x: number) => {
      const u = (x - w.box.x) / w.box.w;
      return u < w.come * 1.16 - 0.08 && u > w.go * 1.16 - 0.08;
    };
    /** Room round a letter, by the letter's own shape and never by a box: 0 close to one, 1 a little way off. */
    const clearOf = (x: number, y: number) => {
      for (const w of live) {
        const {box} = w;
        if (x < box.x - 50 || x > box.x + box.w + 50 || y < box.y - 50 || y > box.y + box.h + 50 || !written(w, x)) continue;
        for (const r of [22, 46]) {
          for (let a = 0; a < 8; a++) if (w.hit(x + r * Math.cos(a * 0.785), y + r * Math.sin(a * 0.785))) return r === 22 ? 0 : 0.45;
        }
      }
      return 1;
    };

    // 5 mixes from evening to morning, and the yes: one path for each shade of each, for the water and again for the finer edge rows
    const paths: (Path2D | undefined)[] = new Array(12 * SHADES);
    // The marks are fixed in the world. As the camera pulls out fewer of them are drawn, always the same ones first, and those are
    // longer and wider by as much, so the water keeps its tone and nothing boils.
    const keep = Math.min(1, (MARKS * STEP * STEP * zoom * zoom) / (1920 * 1080));
    const size = 1 / Math.sqrt(keep);
    // how far the camera has carried a mark at (sx, sy) since the frame before, halved: an open shutter
    const [wx, wy] = [960 - was.x * was.zoom, 540 - was.y * was.zoom];
    const k0 = was.zoom / zoom;
    const smear = (sx: number, sy: number) => {
      const vx = (sx - (sx - ox) * k0 - wx) / 4;
      const vy = (sy - (sy - oy) * k0 - wy) / 4;
      const over = Math.hypot(vx, vy) / 16;
      return over > 1 ? [vx / over, vy / over] : [vx, vy];
    };
    const near = zoom > 2;
    const mark = (x: number, y: number, deg: number, bright: number, ink: number, own: number, long = 11, edge = false) => {
      const k = (edge ? 6 * SHADES : 0) + ink * SHADES + Math.round(clamp01(bright) * (SHADES - 1));
      const p = (paths[k] ??= new Path2D());
      const a = (deg * Math.PI) / 180;
      const half = (long * zoom * (0.8 + 0.4 * own)) / 2;
      const [cx, cy] = [Math.cos(a) * half, Math.sin(a) * half];
      const [sx, sy] = [x * zoom + ox, y * zoom + oy];
      if (!near) {
        const [vx, vy] = smear(sx, sy);
        // each end goes the way that lies nearer to it, so the mark is always drawn longer
        const way = cx * vx + cy * vy < 0 ? -1 : 1;
        p.moveTo(sx - cx - vx * way, sy - cy - vy * way);
        p.lineTo(sx + cx + vx * way, sy + cy + vy * way);
        return;
      }
      const w = (2.3 * zoom * (edge ? 1 : size)) / 2;
      const [px, py] = [(-cy / half) * w, (cx / half) * w];
      const [bx, by] = [px * (own - 0.5) * 2.4, py * (own - 0.5) * 2.4];
      p.moveTo(sx - cx, sy - cy);
      p.quadraticCurveTo(sx + px * 2 + bx, sy + py * 2 + by, sx + cx, sy + cy);
      p.quadraticCurveTo(sx - px * 2 + bx, sy - py * 2 + by, sx - cx, sy - cy);
    };

    const i0 = Math.floor((eye.x - 970 / zoom) / STEP);
    const i1 = Math.ceil((eye.x + 970 / zoom) / STEP);
    const j0 = Math.floor((eye.y - 550 / zoom) / STEP);
    const j1 = Math.ceil((eye.y + 550 / zoom) / STEP);
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        // where this cell stands in the order of drawing: spread evenly, so any share of the cells covers the water
        const rank = mod(i * 0.7548776662 + j * 0.5698402909, 1);
        // letters are drawn with more than twice the marks of the water round them
        const lettered = rank >= keep && rank < keep * 2.4 && live.some((w) => {
          const [cx, cy] = [(i + 0.5) * STEP, (j + 0.5) * STEP];
          return cx >= w.box.x && cx <= w.box.x + w.box.w && cy >= w.box.y && cy <= w.box.y + w.box.h && written(w, cx) && !!w.hit(cx, cy);
        });
        if (rank >= keep && !lettered) continue;
        const own = rand(i * 0.7131 + j * 19.19);
        const x = (i + 0.5 + 0.7 * (rand(i * 3.17 + j * 0.533) - 0.5)) * STEP;
        const y = (j + 0.5 + 0.7 * (own - 0.5)) * STEP;
        if (calm.some((c) => x > c.x + 6 && x < c.x + c.w - 6 && y > c.y + 6 && y < c.y + c.h - 6)) continue;
        let lean = LIES + 6 * Math.sin(y / 31 + 1.7 * Math.sin(x / 260)) + 4 * Math.sin((x + y) / 97);
        let light = LIES + 21 - 19 * gustAt(x, y, f);
        let foam = 0;
        let ink = -1;
        // inside a letter the marks are shorter, so its edge stays clean when the rest have grown
        let trim = 1;
        let lettering = false;
        for (const w of live) {
          const {box} = w;
          if (x < box.x || x > box.x + box.w || y < box.y || y > box.y + box.h || !written(w, x)) continue;
          if (w.hit(x, y)) {
            lean = SAYS + 4 * (own - 0.5);
            light = LIES + 21;
            trim = 0.7;
            lettering = true;
            if (w.yes) ink = 5;
          }
        }
        if (!lettering) {
          for (const b of beds) {
            if (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1) continue;
            const {pts, wide, grow, strong} = b.w;
            let best = 0;
            let way = 0;
            for (let k = 1; k < pts.length; k++) {
              const [ax, ay] = pts[k - 1];
              const vx = pts[k][0] - ax;
              const vy = pts[k][1] - ay;
              const l2 = vx * vx + vy * vy;
              if (l2 < 0.5) continue;
              const u = clamp01(((x - ax) * vx + (y - ay) * vy) / l2);
              const dx = x - ax - vx * u;
              const dy = y - ay - vy * u;
              const old = (k - 1 + u) / (pts.length - 1);
              const half = wide + grow * old;
              const d2 = dx * dx + dy * dy;
              if (d2 > half * half) continue;
              // nothing is left of it at its far end
              const s = (1 - Math.sqrt(d2) / half) * (1 - old) * strong;
              if (s > best) [best, way] = [s, (Math.atan2(vy, vx) * 180) / Math.PI + (dx * vy - dy * vx > 0 ? 16 : -16)];
            }
            if (best > 0) {
              let t = clamp01(best * 2.4) * clearOf(x, y);
              if (shy) t *= clamp01(Math.hypot(Math.max(shy.x - x, 0, x - shy.x - shy.w), Math.max(shy.y - y, 0, y - shy.y - shy.h)) / 220 - 0.1 - 0.2 * own);
              lean += (mod(way - lean + 90, 180) - 90) * t;
              foam = Math.max(foam, t * (own > 0.35 ? 0.86 : 0.4));
            }
          }
          for (const r of rings) {
            const d = Math.abs(Math.hypot(x - r.at[0], y - r.at[1]) - r.r);
            if (d < r.wide * (0.6 + 0.4 * own) && clearOf(x, y) > 0.9) lean = LIES + 96;
          }
        }
        const bright = Math.max(sheen(lean, light) * 0.86 + 0.14 * own, foam);
        if (ink < 0) ink = front === null ? 0 : Math.round(dawnAt(x + 60 * (own - 0.5)) * 4);
        mark(x, y, lean, bright, ink, own, 11 * size * trim);
      }
    }
    // water pushed aside: close rows of marks lying along each edge of a screen, bright at the crest and dying away outwards
    for (const c of calm) {
      for (let row = 0; row < 8; row++) {
        const out = 4 + row * 5.5;
        const bright = 0.78 * (1 - row / 8) ** 1.3 + 0.1;
        const side = (ax: number, ay: number, bx: number, by: number, deg: number, seed: number) => {
          const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 6);
          for (let k = 0; k <= n; k++) {
            const own = rand(seed + k * 1.37 + row * 57.1);
            const bend = 3 * Math.sin(k / 9 + row / 2 - f / 7);
            const flat = deg === 0;
            mark(lerp(ax, bx, k / n) + (flat ? 0 : bend), lerp(ay, by, k / n) + (flat ? bend : 0), deg + 9 * (own - 0.5), bright * (0.8 + 0.3 * own), front === null ? 0 : Math.round(dawnAt(lerp(ax, bx, k / n)) * 4), own, 15, true);
          }
        };
        side(c.x - out, c.y - out, c.x + c.w + out, c.y - out, 0, 1);
        side(c.x - out, c.y + c.h + out, c.x + c.w + out, c.y + c.h + out, 0, 2);
        side(c.x - out, c.y - out, c.x - out, c.y + c.h + out, 90, 3);
        side(c.x + c.w + out, c.y - out, c.x + c.w + out, c.y + c.h + out, 90, 4);
      }
    }
    g.lineCap = 'round';
    paths.forEach((p, k) => {
      if (!p) return;
      const edge = k >= 6 * SHADES;
      const ink = Math.floor(k / SHADES) % 6;
      g.lineWidth = 2.3 * zoom * (edge ? 1 : size);
      const t = (k % SHADES) / (SHADES - 1);
      const colour = ink === 5 ? ramp3(YES, t) : mix(toHex(ramp3(EVENING.inks, t)), toHex(ramp3(MORNING.inks, t)), ink / 4);
      if (near) {
        g.fillStyle = colour;
        g.fill(p);
      } else {
        g.strokeStyle = colour;
        g.stroke(p);
      }
    });
  });
  return <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0}} />;
};
const toHex = (c: string) => `#${(c.match(/\d+/g) ?? []).map((v) => (+v).toString(16).padStart(2, '0')).join('')}`;
