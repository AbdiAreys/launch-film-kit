import React from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {allFontsLoaded} from './fontGate';
import {clamp01, ease, lerp, rand, ramp} from './motion';

// Parts for a film that looks like technology (docs/pictures/tech.md): a dark that is a place, the product's screen filmed like an object, a
// screen of lamps that can show words and photographs, and type set in cells. None of them has a colour of its own.

const W = 1920;
const H = 1080;
type Frame = {width?: number; height?: number};

const useCanvas = (draw: (g: CanvasRenderingContext2D) => void, deps: React.DependencyList) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => {
    const g = ref.current?.getContext('2d');
    if (g) draw(g);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
};

/** Black the way a room is black: a little light from one side, falling away, with a tooth so it does not band. `light` is where it
 * comes from, 0..1 across and down; `lift` is the brightest it gets and `floor` the darkest. Move `light` and the room is alive. */
export const Night: React.FC<{light?: readonly [number, number]; lift?: string; floor?: string; reach?: number; children?: React.ReactNode} & Frame> = ({light = [0.36, 0.18], lift = '#1C1E22', floor = '#000000', reach = 0.6, width = W, height = H, children}) => {
  const grain = useCanvas(
    (g) => {
      const px = g.createImageData(480, 270);
      for (let i = 0; i < px.data.length; i += 4) {
        const n = rand(i) * 255;
        px.data.set([n, n, n, 14], i);
      }
      g.putImageData(px, 0, 0);
    },
    [],
  );
  const [x, y] = [light[0] * 100, light[1] * 100];
  return (
    <AbsoluteFill style={{background: `radial-gradient(${reach * width}px ${reach * width}px at ${x}% ${y}%, ${lift} 0%, color-mix(in oklab, ${lift} 45%, ${floor}) 38%, ${floor} 100%)`, overflow: 'hidden'}}>
      <canvas ref={grain} width={480} height={270} style={{position: 'absolute', inset: 0, width, height, imageRendering: 'pixelated'}} />
      {children}
    </AbsoluteFill>
  );
};

/** Where the camera is over a screen: the point it looks at (in the screen's own pixels), how large, and the three turns in degrees. */
export type Shot = {x: number; y: number; zoom: number; tilt?: number; turn?: number; roll?: number};

/** The product's own screen, filmed like an object on a dark table: seen at an angle, close enough to leave the frame, in focus
 * where it matters and dark where it does not. Children are the real interface at its natural size (a component, or a capture).
 * `focus` is the sharp band down the frame, 0..1 [top, bottom]; `dim` is how dark the far edges go. */
export const Filmed: React.FC<{size: readonly [number, number]; shot: Shot; focus?: readonly [number, number]; blur?: number; dim?: number; floor?: string; children: React.ReactNode} & Frame> = ({size, shot, focus = [0.22, 0.8], blur = 7, dim = 0.85, floor = '#000000', width = W, height = H, children}) => {
  const {x, y, zoom, tilt = 0, turn = 0, roll = 0} = shot;
  const plane = (extra: React.CSSProperties = {}) => (
    <div style={{position: 'absolute', inset: 0, perspective: 1900, ...extra}}>
      <div style={{position: 'absolute', left: width / 2, top: height / 2, width: 0, height: 0, transformStyle: 'preserve-3d', transform: `rotateX(${tilt}deg) rotateY(${turn}deg) rotateZ(${roll}deg) scale(${zoom})`}}>
        <div style={{position: 'absolute', left: -x, top: -y, width: size[0], height: size[1]}}>{children}</div>
      </div>
    </div>
  );
  const [a, b] = [focus[0] * 100, focus[1] * 100];
  const soft = `linear-gradient(to bottom, #000 0%, transparent ${a}%, transparent ${b}%, #000 100%)`;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {plane()}
      {blur > 0 && plane({filter: `blur(${blur}px)`, maskImage: soft, WebkitMaskImage: soft})}
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(75% 80% at 50% ${(a + b) / 2}%, transparent 45%, color-mix(in srgb, ${floor} ${dim * 100}%, transparent) 100%)`}} />
    </AbsoluteFill>
  );
};

/** What a screen of lamps can show: words in any font of the film, or a photograph (a cut-out on nothing reads best). */
export type Picture = {text: string; font: string; size: number; weight?: number; x?: number; y?: number; tracking?: number} | {photo: string; x?: number; y?: number; w?: number; gain?: number; gamma?: number};
type Grid = {cols: number; rows: number; v: Float32Array};
const grids = new Map<string, Grid | Promise<Grid>>();

const readGrid = async (pictures: readonly Picture[], pitch: number, width: number, height: number): Promise<Grid> => {
  const cv = document.createElement('canvas');
  [cv.width, cv.height] = [width, height];
  const g = cv.getContext('2d', {willReadFrequently: true}) as CanvasRenderingContext2D;
  g.fillStyle = '#000';
  g.fillRect(0, 0, width, height);
  await allFontsLoaded();
  for (const p of pictures) {
    if ('text' in p) {
      const font = `${p.weight ?? 700} ${p.size}px ${p.font}`;
      await document.fonts.load(font, p.text);
      g.font = font;
      g.letterSpacing = `${p.tracking ?? 0}em`;
      g.fillStyle = '#fff';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(p.text, p.x ?? width / 2, p.y ?? height / 2);
      continue;
    }
    const im = new Image();
    await new Promise<void>((ok, no) => {
      im.onload = () => ok();
      im.onerror = () => no(new Error(`The lamps cannot load ${p.photo}.`));
      im.src = staticFile(p.photo);
    });
    const w = p.w ?? Math.max(width, (height * im.width) / im.height);
    const h = (w * im.height) / im.width;
    g.filter = `grayscale(1) brightness(${p.gain ?? 1})`;
    g.drawImage(im, (p.x ?? width / 2) - w / 2, (p.y ?? height / 2) - h / 2, w, h);
    g.filter = 'none';
  }
  const gamma = pictures.reduce((n, p) => ('photo' in p ? (p.gamma ?? 1.2) : n), 1);
  const [cols, rows] = [Math.ceil(width / pitch), Math.ceil(height / pitch)];
  const px = g.getImageData(0, 0, width, height).data;
  const v = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      let [sum, n] = [0, 0];
      for (let y = Math.floor(r * pitch); y < Math.min(height, (r + 1) * pitch); y += 2) for (let x = Math.floor(c * pitch); x < Math.min(width, (c + 1) * pitch); x += 2, n++) sum += px[(y * width + x) * 4];
      v[r * cols + c] = Math.pow(sum / Math.max(1, n) / 255, gamma);
    }
  return {cols, rows, v};
};

/** How far each lamp has changed, 0..1, from where it is on the frame (in pixels). */
export type Front = (x: number, y: number) => number;
/** A change that crosses the frame in a straight line. `angle` 0 goes to the right, 90 down. `long` is how long one lamp takes. */
export const sweep = (f: number, at: number, frames: number, angle = 0, long = 7): Front => {
  const [cx, cy] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
  const far = (Math.abs(cx) * W + Math.abs(cy) * H) / 2;
  return (x, y) => ramp(f, at + (((x - W / 2) * cx + (y - H / 2) * cy) / far / 2 + 0.5) * frames, at + (((x - W / 2) * cx + (y - H / 2) * cy) / far / 2 + 0.5) * frames + long, ease.inOut);
};
/** A change that spreads from a point, `speed` pixels a frame. */
export const spread = (f: number, at: number, from: readonly [number, number], speed = 90, long = 7): Front => (x, y) => {
  const t = at + Math.hypot(x - from[0], y - from[1]) / speed;
  return ramp(f, t, t + long, ease.inOut);
};

/** A screen of lamps. Each lamp is as large as its picture is bright there, so words and photographs are made of the same thing and
 * one turns into the next lamp by lamp. `hot` is the colour of a lamp while it changes: the film's signal colour. */
export const Lamps: React.FC<{f: number; from?: readonly Picture[]; to: readonly Picture[]; front?: Front; pitch?: number; ink?: string; hot?: string; rest?: number; shape?: 'dot' | 'square' | 'line'} & Frame> = ({f, from = [], to, front = () => 1, pitch = 20, ink = '#ECEDEE', hot, rest = 0.14, shape = 'dot', width = W, height = H}) => {
  const keys = [from, to].map((p) => JSON.stringify([p, pitch, width, height]));
  const [, again] = React.useState(0);
  const ready = keys.map((k) => grids.get(k)).every((g) => g && !(g instanceof Promise));
  React.useLayoutEffect(() => {
    if (ready) return;
    const wait = delayRender('reading the pictures for the lamps');
    Promise.all(
      [from, to].map((p, i) => {
        if (!grids.has(keys[i])) grids.set(keys[i], readGrid(p, pitch, width, height).then((g) => (grids.set(keys[i], g), g)));
        return grids.get(keys[i]);
      }),
    ).then(() => {
      again((n) => n + 1);
      requestAnimationFrame(() => continueRender(wait));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, ...keys]);
  const ref = useCanvas(
    (g) => {
      g.clearRect(0, 0, width, height);
      if (!ready) return;
      const [a, b] = keys.map((k) => grids.get(k) as Grid);
      for (let r = 0; r < a.rows; r++)
        for (let c = 0; c < a.cols; c++) {
          const i = r * a.cols + c;
          const [x, y] = [(c + 0.5) * pitch, (r + 0.5) * pitch];
          const t = clamp01(front(x, y));
          const turn = Math.sin(Math.PI * t);
          const v = lerp(a.v[i], b.v[i], t);
          // a lit lamp breathes a little; one that is changing flares
          const live = v * (1 + 0.07 * Math.sin(f / 5 + rand(i) * 6.3));
          const size = pitch * 0.94 * Math.min(1, Math.max(rest, Math.sqrt(Math.max(0, live)), hot ? turn * 0.62 : 0));
          g.globalAlpha = Math.max(turn * (hot ? 0.95 : 0), 0.16 + 0.84 * clamp01(v * 1.6));
          g.fillStyle = hot && turn > 0.12 ? hot : ink;
          if (shape === 'dot') {
            g.beginPath();
            g.arc(x, y, size / 2, 0, Math.PI * 2);
            g.fill();
          } else if (shape === 'square') g.fillRect(x - size / 2, y - size / 2, size, size);
          else g.fillRect(x - size / 2, r * pitch, size, pitch + 0.5);
        }
      g.globalAlpha = 1;
    },
    // a front is a new function on every frame
    [f, ready, front, ink, hot, rest, shape, ...keys],
  );
  return <canvas ref={ref} width={width} height={height} style={{position: 'absolute', inset: 0}} />;
};

/** Words in which every letter has a cell of its own, all the same width, and turns up in it. For what a machine says: a time, a status,
 * a place. `cell` is the width of one letter; use a monospaced font. `turn` runs a wave through the line again on those frames. */
export const Cells: React.FC<{f: number; text: string; at: number; x: number; y: number; cell: number; rate?: number; family: string; weight?: number; color: string; turn?: readonly number[]}> = ({f, text, at, x, y, cell, rate = 0.5, family, weight = 500, color, turn = []}) => (
  <div style={{position: 'absolute', left: x, top: y, height: cell * 2, lineHeight: `${cell * 2}px`, fontFamily: family, fontWeight: weight, fontSize: cell * 1.6, color, whiteSpace: 'pre'}}>
    {[...text].map((ch, i) => {
      const up = ramp(f, at + i * rate, at + i * rate + 6, ease.out);
      const over = turn.reduce((n, t) => n + ramp(f, t + i * rate, t + i * rate + 8, ease.inOut), 0);
      return (
        <span key={i} style={{position: 'absolute', left: i * cell, width: cell, textAlign: 'center', transform: `scaleY(${up * Math.max(0.03, Math.abs(Math.cos(Math.PI * over)))})`}}>
          {ch}
        </span>
      );
    })}
  </div>
);

/** A measurement drawn in one ink: `values` 0..1 from left to right, `p` how much of it has been drawn. `step` draws it in steps, as an
 * instrument does. The last point drawn is at {x, y}: put the light, the label or the next shot there. */
export const plot = (values: readonly number[], box: {x: number; y: number; w: number; h: number}, p: number, step = false) => {
  const n = values.length - 1;
  const end = clamp01(p) * n;
  const at = (i: number) => [box.x + (box.w * i) / n, box.y + box.h * (1 - values[i])] as const;
  let d = `M${at(0)[0].toFixed(1)} ${at(0)[1].toFixed(1)}`;
  for (let i = 1; i <= Math.floor(end); i++) d += step ? `H${at(i)[0].toFixed(1)}V${at(i)[1].toFixed(1)}` : `L${at(i)[0].toFixed(1)} ${at(i)[1].toFixed(1)}`;
  const k = Math.min(n - 1, Math.floor(end));
  const [a, b] = [at(k), at(k + 1)];
  const t = end - k;
  const last = {x: lerp(a[0], b[0], t), y: step ? (t >= 1 ? b[1] : a[1]) : lerp(a[1], b[1], t)};
  d += step ? `H${last.x.toFixed(1)}` : `L${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return {d, area: `${d}V${(box.y + box.h).toFixed(1)}H${box.x.toFixed(1)}Z`, x: last.x, y: last.y};
};
