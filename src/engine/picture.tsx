import React from 'react';
import {cancelRender, continueRender, delayRender} from 'remotion';
import {cl} from './app/skin';

// Pictures as material: loaded before the frame is taken, sent through a colour ramp, cut into cells, and turned into one another cell by cell.
// Everything is drawn on a canvas from the frame alone.

const waiting = new Map<string, Promise<HTMLImageElement>>();
const ready = new Map<string, HTMLImageElement>();
const load = (src: string) => {
  let p = waiting.get(src);
  if (!p) {
    p = new Promise((yes, no) => {
      const i = new Image();
      i.onload = () => {
        ready.set(src, i);
        yes(i);
      };
      i.onerror = () => no(new Error(`This picture did not load: ${src}`));
      i.src = src;
    });
    waiting.set(src, p);
  }
  return p;
};

/** Pictures for a canvas. Null until all of them are in; the frame waits for them. */
export const usePictures = (srcs: readonly string[]): readonly HTMLImageElement[] | null => {
  const key = srcs.join('|');
  const all = () => srcs.every((s) => ready.has(s));
  const [ok, set] = React.useState(all);
  const [handle] = React.useState(() => (all() ? null : delayRender(`pictures: ${key}`)));
  React.useEffect(() => {
    if (handle === null) return;
    Promise.all(srcs.map(load)).then(() => {
      set(true);
      continueRender(handle);
    }, cancelRender);
    // the list of a film never changes while it plays
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle, key]);
  return ok ? srcs.map((s) => ready.get(s)!) : null;
};

/** Colours by how light the picture is: [0 to 1, hex colour, strength]. A strength below 1 lets the ground through. */
export type Ramp = readonly (readonly [at: number, colour: string, strength?: number])[];
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** 256 colours, red green blue and strength, from a ramp. */
export const rampTable = (ramp: Ramp): Uint8ClampedArray => {
  const out = new Uint8ClampedArray(1024);
  for (let i = 0; i < 256; i++) {
    const v = i / 255;
    let j = 0;
    while (j < ramp.length - 2 && v > ramp[j + 1][0]) j++;
    const [a, b] = [ramp[j], ramp[Math.min(j + 1, ramp.length - 1)]];
    const t = b[0] > a[0] ? cl((v - a[0]) / (b[0] - a[0])) : 0;
    const [ca, cb] = [hex(a[1]), hex(b[1])];
    for (let k = 0; k < 3; k++) out[i * 4 + k] = ca[k] + (cb[k] - ca[k]) * t;
    out[i * 4 + 3] = 255 * ((a[2] ?? 1) + ((b[2] ?? 1) - (a[2] ?? 1)) * t);
  }
  return out;
};

const made = new Map<string, HTMLCanvasElement>();
/** A picture through a ramp: night out of a grey morning, heat out of a photograph, ink out of a recording. Made once for each picture and ramp. */
export const toned = (img: HTMLImageElement, ramp: Ramp): HTMLCanvasElement => {
  const key = `${img.src}|${JSON.stringify(ramp)}`;
  const old = made.get(key);
  if (old) return old;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext('2d', {willReadFrequently: true})!;
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height);
  const t = rampTable(ramp);
  const p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const v = Math.round(0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2]) * 4;
    p[i] = t[v];
    p[i + 1] = t[v + 1];
    p[i + 2] = t[v + 2];
    p[i + 3] = t[v + 3];
  }
  g.putImageData(d, 0, 0);
  made.set(key, c);
  return c;
};

const pads = new Map<string, HTMLCanvasElement>();
/** An empty canvas to draw on before it goes to the frame. The same name gives the same canvas, wiped. `read` is for a small one whose colours are read back. */
export const pad = (name: string, w: number, h: number, read = false): CanvasRenderingContext2D => {
  let c = pads.get(name);
  if (!c) {
    c = document.createElement('canvas');
    pads.set(name, c);
  }
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  const g = c.getContext('2d', {willReadFrequently: read})!;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.imageSmoothingEnabled = true;
  g.clearRect(0, 0, w, h);
  return g;
};

const dice = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** When a cell's turn is, 0 to 1. `way` is the direction the change travels in: [1, 0] from the left, [-1, 0] from the right, [0, 0] out of the middle. `ragged` is how uneven its front is. */
export const cellTurn = (cx: number, cy: number, cols: number, rows: number, way: readonly [number, number] = [1, 0], ragged = 0.3, seed = 1): number => {
  const [u, v] = [(cx + 0.5) / cols, (cy + 0.5) / rows];
  const along = way[0] === 0 && way[1] === 0 ? Math.hypot(u - 0.5, v - 0.5) / 0.7072 : ((way[0] < 0 ? 1 - u : u) * Math.abs(way[0]) + (way[1] < 0 ? 1 - v : v) * Math.abs(way[1])) / (Math.abs(way[0]) + Math.abs(way[1]));
  return cl(along * (1 - ragged) + dice(cx * 3.1 + cy * 57.7 + seed * 13) * ragged);
};

type Paint = (g: CanvasRenderingContext2D, w: number, h: number) => void;
/** One picture becomes another, cell by cell: a cell first loses its detail, then takes the colour of the new picture, then finds the new detail.
 * Everything outside the change is the sharp picture. `t` runs from 0 (all old) to 1 (all new). */
export const Cells: React.FC<{t: number; old: Paint; next: Paint; cell?: number; w?: number; h?: number; way?: readonly [number, number]; ragged?: number; seed?: number; soft?: number; gap?: number}> = ({t, old, next, cell = 40, w = 1920, h = 1080, way, ragged, seed, soft = 0.3, gap = 0}) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, w, h);
    g.imageSmoothingEnabled = true;
    if (t <= 0) return void old(g, w, h);
    if (t >= 1) return void next(g, w, h);
    const a = pad('cells-old', w, h);
    old(a, w, h);
    const b = pad('cells-next', w, h);
    next(b, w, h);
    const [cols, rows] = [Math.ceil(w / cell), Math.ceil(h / cell)];
    const small = (name: string, c: HTMLCanvasElement) => {
      const s = pad(name, cols, rows, true);
      s.drawImage(c, 0, 0, w, h, 0, 0, w / cell, h / cell);
      return s.getImageData(0, 0, cols, rows).data;
    };
    const [ca, cb] = [small('cells-old-small', a.canvas), small('cells-next-small', b.canvas)];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const at = cellTurn(x, y, cols, rows, way, ragged, seed) * (1 - soft);
        const p = (t - at) / soft;
        const [X, Y] = [x * cell, y * cell];
        if (p <= 0) g.drawImage(a.canvas, X, Y, cell, cell, X, Y, cell, cell);
        else if (p >= 1) g.drawImage(b.canvas, X, Y, cell, cell, X, Y, cell, cell);
        else {
          const m = cl((p - 0.25) / 0.4);
          const i = (y * cols + x) * 4;
          const mix = (k: number) => ca[i + k] + (cb[i + k] - ca[i + k]) * m;
          g.fillStyle = `rgba(${mix(0)},${mix(1)},${mix(2)},${mix(3) / 255})`;
          g.fillRect(X + gap / 2, Y + gap / 2, cell - gap, cell - gap);
        }
      }
    }
  });
  return <canvas ref={ref} width={w} height={h} style={{position: 'absolute', left: 0, top: 0, width: w, height: h}} />;
};

/** Draws a picture so that it fills a box, with the point fx, fy as near to the middle as the edges allow. `zoom` 1 is the closest fit. */
export const fill = (g: CanvasRenderingContext2D, img: HTMLImageElement | HTMLCanvasElement, x: number, y: number, w: number, h: number, fx = 0.5, fy = 0.5, zoom = 1) => {
  const [W, H] = img instanceof HTMLImageElement ? [img.naturalWidth, img.naturalHeight] : [img.width, img.height];
  const s = Math.max(w / W, h / H) * zoom;
  const [sw, sh] = [w / s, h / s];
  g.drawImage(img, cl(fx * W - sw / 2, 0, W - sw), cl(fy * H - sh / 2, 0, H - sh), sw, sh, x, y, w, h);
};

/** Where a point of the picture, given as it stands at zoom 1, is at this zoom. What is written into a picture moves with it. */
export const onPicture = (img: HTMLImageElement, x: number, y: number, fx: number, fy: number, zoom: number, w = 1920, h = 1080): readonly [number, number] => {
  const [W, H] = [img.naturalWidth, img.naturalHeight];
  const from = (z: number) => {
    const s = Math.max(w / W, h / H) * z;
    return [cl(fx * W - w / s / 2, 0, W - w / s), cl(fy * H - h / s / 2, 0, H - h / s), s] as const;
  };
  const [a, b, s1] = from(1);
  const [c, d, s2] = from(zoom);
  return [(a + x / s1 - c) * s2, (b + y / s1 - d) * s2];
};

/** What a camera that knows what it is looking at draws round a thing: four corners, and a line to its name. `p` 0 to 1 closes it on the thing. */
export const Found: React.FC<{x: number; y: number; w: number; h: number; p: number; c: string; arm?: number; thick?: number; fill?: number; o?: number}> = ({x, y, w, h, p, c, arm = 16, thick = 2, fill: inside = 0, o = 1}) => {
  if (p <= 0 || o <= 0) return null;
  const out = (1 - (1 - cl(p)) ** 3) * -26 + 26;
  const [X, Y, W, H] = [x - out, y - out, w + out * 2, h + out * 2];
  const a = Math.min(arm, W / 3, H / 3);
  const d = `M${X} ${Y + a}V${Y}H${X + a}M${X + W - a} ${Y}H${X + W}V${Y + a}M${X + W} ${Y + H - a}V${Y + H}H${X + W - a}M${X + a} ${Y + H}H${X}V${Y + H - a}`;
  return (
    <svg width="1920" height="1080" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o * cl(p * 3)}}>
      {inside > 0 && <rect x={X} y={Y} width={W} height={H} fill={c} opacity={inside} />}
      <path d={d} fill="none" stroke={c} strokeWidth={thick} />
    </svg>
  );
};
