import React from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {allFontsLoaded} from './fontGate';
import {clamp01, ease, lerp, ramp} from './motion';
import {brightness, cells, charFor, coarse, evenOut, grain, negative, smear, tone, type Pixels, type Where} from './passes';

// Parts for the collage look (docs/collage.md): pictures that flash past on one centre, or are made of characters, dots and squares;
// the thin marks of a tracker round them; quiet words over them. None of them has a colour of its own.

export type Box = {x: number; y: number; w: number; h: number};
const W = 1920;
const H = 1080;

/** One thing done to a picture. They run in the order they are written. `where` limits one to a part of the picture, in pixels inside
 * its box: `(x) => (x > 400 ? 1 : 0)`, or `sweep` and `spread` from tech.tsx for a change that crosses it. */
export type Pass =
  | {kind: 'pixels'; cell: number; where?: Where}
  | {kind: 'chars'; cell: number; font: string; ramp?: string; ink?: string; ground: string; weight?: number; gain?: number; where?: Where}
  | {kind: 'dots'; cell: number; ink: string; paper: string; angle?: number; gain?: number; where?: Where}
  | {kind: 'squares'; cell: number; ink?: string; ground: string; gap?: number; gain?: number; where?: Where}
  | {kind: 'smear'; amount: number; seed?: number; burn?: number}
  | {kind: 'negative'; where?: Where}
  | {kind: 'tone'; dark: string; bright: string; keep?: number; crush?: number; gain?: number}
  | {kind: 'grain'; amount: number; size?: number}
  | {kind: 'light'; gain: number};

export type Picture = {src: string; by?: readonly Pass[]; /** the point of the picture to keep in view, 0..1 */ at?: readonly [number, number]; zoom?: number; /** show all of it: a cut-out on nothing */ whole?: boolean};

type Loaded = {image: HTMLImageElement; light: number};
const loaded = new Map<string, Loaded | Promise<Loaded>>();
const load = (src: string) => {
  const has = loaded.get(src);
  if (has) return Promise.resolve(has);
  const going = new Promise<Loaded>((ok, no) => {
    const image = new Image();
    image.onload = () => {
      const c = document.createElement('canvas');
      [c.width, c.height] = [64, 64];
      const g = c.getContext('2d', {willReadFrequently: true}) as CanvasRenderingContext2D;
      g.drawImage(image, 0, 0, 64, 64);
      const got = {image, light: brightness(g.getImageData(0, 0, 64, 64) as Pixels)};
      loaded.set(src, got);
      ok(got);
    };
    image.onerror = () => no(new Error(`The collage cannot load public/${src}.`));
    image.src = staticFile(src);
  });
  loaded.set(src, going);
  return going;
};

/** Hold the frame until every picture and every font is there. */
const useLoaded = (srcs: readonly string[]) => {
  const [, again] = React.useState(0);
  const key = srcs.join('|');
  const ready = srcs.every((s) => loaded.get(s) && !(loaded.get(s) instanceof Promise));
  React.useLayoutEffect(() => {
    if (ready) return;
    const wait = delayRender(`loading ${srcs.length} picture(s) for the collage`);
    Promise.all([allFontsLoaded(), ...srcs.map(load)]).then(() => {
      again((n) => n + 1);
      requestAnimationFrame(() => continueRender(wait));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, key]);
  return ready;
};

const read = (g: CanvasRenderingContext2D, w: number, h: number) => g.getImageData(0, 0, w, h) as Pixels;
const write = (g: CanvasRenderingContext2D, p: Pixels) => g.putImageData(new ImageData(p.data, p.width, p.height), 0, 0);

/** Draw a grid over the places `where` allows: the ground first, then one mark for each cell. */
const overlay = (g: CanvasRenderingContext2D, w: number, h: number, cell: number, ground: string, where: Where | undefined, mark: (x: number, y: number, light: number, color: string) => void) => {
  const c = cells(read(g, w, h), cell);
  for (let r = 0; r < c.rows; r++)
    for (let i = 0; i < c.cols; i++) {
      const [x, y] = [(i + 0.5) * c.cell, (r + 0.5) * c.cell];
      if (where && where(x, y) < 0.5) continue;
      g.fillStyle = ground;
      g.fillRect(i * c.cell, r * c.cell, c.cell, c.cell);
    }
  for (let r = 0; r < c.rows; r++)
    for (let i = 0; i < c.cols; i++) {
      const [x, y] = [(i + 0.5) * c.cell, (r + 0.5) * c.cell];
      if (where && where(x, y) < 0.5) continue;
      const k = r * c.cols + i;
      mark(x, y, c.light[k], `rgb(${c.color[k * 3]},${c.color[k * 3 + 1]},${c.color[k * 3 + 2]})`);
    }
};

const apply = (g: CanvasRenderingContext2D, w: number, h: number, pass: Pass, f: number) => {
  switch (pass.kind) {
    case 'pixels': return write(g, coarse(read(g, w, h), pass.cell, pass.where));
    case 'smear': return write(g, smear(read(g, w, h), pass.amount, pass.seed, pass.burn));
    case 'negative': return write(g, negative(read(g, w, h), pass.where));
    case 'tone': return write(g, tone(read(g, w, h), pass));
    case 'grain': return write(g, grain(read(g, w, h), pass.amount, f, pass.size));
    case 'light': {
      g.globalCompositeOperation = 'source-over';
      const p = read(g, w, h);
      for (let i = 0; i < p.data.length; i += 4) for (let k = 0; k < 3; k++) p.data[i + k] *= pass.gain;
      return write(g, p);
    }
    case 'chars': {
      const {ramp: set = ' .:-=+*#%@', gain = 1.15, ink, weight = 500} = pass;
      g.font = `${weight} ${Math.round(pass.cell * 1.12)}px ${pass.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      return overlay(g, w, h, pass.cell, pass.ground, pass.where, (x, y, light, color) => {
        g.fillStyle = ink ?? color;
        g.fillText(charFor(light * gain, set), x, y);
      });
    }
    case 'squares':
      return overlay(g, w, h, pass.cell, pass.ground, pass.where, (x, y, light, color) => {
        const s = pass.cell * (1 - (pass.gap ?? 0.16)) * Math.sqrt(clamp01(light * (pass.gain ?? 1.2)));
        g.fillStyle = pass.ink ?? color;
        g.fillRect(x - s / 2, y - s / 2, s, s);
      });
    case 'dots': {
      // a turned screen: walk the turned grid, read the picture under each dot
      const src = cells(read(g, w, h), Math.max(2, pass.cell / 2));
      const turn = ((pass.angle ?? 22) * Math.PI) / 180;
      const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
      const far = Math.ceil(Math.hypot(w, h) / 2 / pass.cell) + 1;
      const allowed = (x: number, y: number) => !pass.where || pass.where(x, y) >= 0.5;
      if (pass.where) overlay(g, w, h, pass.cell, pass.paper, pass.where, () => undefined);
      else {
        g.fillStyle = pass.paper;
        g.fillRect(0, 0, w, h);
      }
      g.fillStyle = pass.ink;
      g.beginPath();
      for (let r = -far; r <= far; r++)
        for (let c = -far; c <= far; c++) {
          const x = w / 2 + (c * cos - r * sin) * pass.cell;
          const y = h / 2 + (c * sin + r * cos) * pass.cell;
          if (x < -pass.cell || y < -pass.cell || x > w + pass.cell || y > h + pass.cell || !allowed(x, y)) continue;
          const [i, j] = [Math.min(src.cols - 1, Math.max(0, Math.floor(x / src.cell))), Math.min(src.rows - 1, Math.max(0, Math.floor(y / src.cell)))];
          const size = pass.cell * 0.72 * Math.sqrt(clamp01((1 - src.light[j * src.cols + i]) * (pass.gain ?? 1)));
          if (size < 0.6) continue;
          g.moveTo(x + size, y);
          g.arc(x, y, size, 0, Math.PI * 2);
        }
      return g.fill();
    }
  }
};

const Canvas: React.FC<{f: number; box: Box; picture: Picture; ready: boolean; more?: readonly Pass[]; style?: React.CSSProperties}> = ({f, box, picture, ready, more = [], style}) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const [w, h] = [Math.max(1, Math.round(box.w)), Math.max(1, Math.round(box.h))];
  // drawn on every frame: a pass may hold a function, which is new each time
  React.useLayoutEffect(() => {
    const g = ref.current?.getContext('2d', {willReadFrequently: true});
    const got = loaded.get(picture.src);
    if (!g || !ready || !got || got instanceof Promise) return;
    const {image} = got;
    const [fx, fy] = picture.at ?? [0.5, 0.5];
    const scale = (picture.whole ? Math.min(w / image.width, h / image.height) : Math.max(w / image.width, h / image.height)) * (picture.zoom ?? 1);
    const [iw, ih] = [image.width * scale, image.height * scale];
    const place = (size: number, room: number, at: number) => (size <= room ? (room - size) / 2 : Math.min(0, Math.max(room - size, room / 2 - at * size)));
    g.clearRect(0, 0, w, h);
    g.imageSmoothingQuality = 'high';
    g.drawImage(image, place(iw, w, fx), place(ih, h, fy), iw, ih);
    for (const pass of [...(picture.by ?? []), ...more]) apply(g, w, h, pass, f);
  });
  return <canvas ref={ref} width={w} height={h} style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, ...style}} />;
};

/** One picture, with things done to it. */
export const Made: React.FC<Picture & {f: number; box: Box; style?: React.CSSProperties}> = ({f, box, style, ...picture}) => <Canvas f={f} box={box} picture={picture} ready={useLoaded([picture.src])} style={style} />;

/** Pictures on one centre, each in the same box, cut on the frames in `cuts` (`burstAt` makes them; put the frames in timing.ts). They
 * are brought to one brightness, so the run does not flicker: `level` is how bright, null leaves them alone. `tear` smears over the
 * cuts it names, 3 frames each side. `all` is done to every one of them, last: the one grade that makes them a family. */
export const Burst: React.FC<{f: number; box: Box; pictures: readonly Picture[]; cuts: readonly number[]; level?: number | null; tear?: readonly number[]; all?: readonly Pass[]; style?: React.CSSProperties}> = ({f, box, pictures, cuts, level = 0.34, tear = [], all = [], style}) => {
  if (pictures.length !== cuts.length) throw new Error(`Burst has ${pictures.length} pictures and ${cuts.length} cuts: each picture needs the frame it starts on.`);
  const ready = useLoaded(pictures.map((p) => p.src));
  const i = cuts.reduce((n, at, k) => (f >= at ? k : n), -1);
  if (i < 0) return null;
  const got = loaded.get(pictures[i].src);
  const even: Pass[] = level !== null && got && !(got instanceof Promise) ? [{kind: 'light', gain: evenOut(got.light, level)}] : [];
  const torn = tear.map((at) => tearing(f, at)).reduce((a, b) => Math.max(a, b), 0);
  return <Canvas f={f} box={box} picture={{...pictures[i], by: [...even, ...(pictures[i].by ?? [])]}} more={[...all, ...(torn ? [{kind: 'smear' as const, amount: torn, seed: i + 1}] : [])]} ready={ready} style={style} />;
};

/** How far a tearing cut has got at frame `f`: three frames out before `at`, three back in after it. For `{kind: 'smear'}`. */
export const tearing = (f: number, at: number) => [0.3, 0.65, 1, 0.8, 0.4, 0.12][Math.floor(f - at + 3)] ?? 0;
/** The size of the squares while a picture comes sharp, from `at`: five steps, two frames each. For `{kind: 'pixels'}`. */
export const sharpening = (f: number, at: number, from = 96) => (f < at ? from : (from * [1, 0.5, 0.25, 0.125, 0.0625][Math.floor((f - at) / 2)] || 1));

type Mark = {f: number; at: number; color: string; line?: number};
/** A thin box round something, as a tracker draws it, with a label that says something true about the thing. It is drawn from a corner. */
export const Track: React.FC<Mark & {box: Box; label?: string; font?: string; size?: number; out?: number}> = ({f, at, color, line = 1.5, box, label, font, size = 17, out}) => {
  const p = ramp(f, at, at + 7, ease.out) * (out === undefined ? 1 : 1 - ramp(f, out, out + 4));
  if (p <= 0) return null;
  const round = 2 * (box.w + box.h);
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="none" stroke={color} strokeWidth={line} strokeDasharray={`${round * p} ${round}`} />
      </svg>
      {label && f >= at + 4 && <div style={{position: 'absolute', left: box.x, top: box.y - size * 1.55, fontFamily: font, fontSize: size, lineHeight: 1.2, color, whiteSpace: 'nowrap', opacity: p}}>{label}</div>}
    </>
  );
};

/** Four small squares at the corners of a thing. They come in from outside and hold it. */
export const Corners: React.FC<Mark & {box: Box; size?: number; from?: number}> = ({f, at, color, box, size = 14, from = 90}) => {
  if (f < at) return null;
  const off = from * (1 - ramp(f, at, at + 9, ease.out));
  return (
    <>
      {[[box.x - off, box.y - off], [box.x + box.w + off, box.y - off], [box.x - off, box.y + box.h + off], [box.x + box.w + off, box.y + box.h + off]].map(([x, y], i) => (
        <div key={i} style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, background: color}} />
      ))}
    </>
  );
};

/** The fine lines a layout hangs on, across the whole frame, with a small cross wherever two of them meet. */
export const Guides: React.FC<Mark & {xs?: readonly number[]; ys?: readonly number[]; cross?: number}> = ({f, at, color, line = 1, xs = [], ys = [], cross = 9}) => {
  const p = ramp(f, at, at + 14, ease.inOut);
  if (p <= 0) return null;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <g stroke={color} strokeWidth={line} opacity={0.42}>
        {xs.map((x) => <line key={`x${x}`} x1={x} x2={x} y1={0} y2={H * p} />)}
        {ys.map((y) => <line key={`y${y}`} y1={y} y2={y} x1={0} x2={W * p} />)}
      </g>
      <g stroke={color} strokeWidth={line * 1.6}>
        {xs.flatMap((x) => ys.map((y) => (H * p > y && W * p > x ? <path key={`${x},${y}`} d={`M${x - cross} ${y}H${x + cross}M${x} ${y - cross}V${y + cross}`} /> : null)))}
      </g>
    </svg>
  );
};

/** A dashed arc from one marked thing to another, with an arrowhead. `bend` is how far it bows, in pixels. */
export const Link: React.FC<Mark & {from: readonly [number, number]; to: readonly [number, number]; bend?: number; frames?: number}> = ({f, at, color, line = 1.5, from, to, bend = 120, frames = 10}) => {
  const p = ramp(f, at, at + frames, ease.inOut);
  if (p <= 0) return null;
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const mid = [(from[0] + to[0]) / 2 + ((to[1] - from[1]) / long) * bend, (from[1] + to[1]) / 2 - ((to[0] - from[0]) / long) * bend];
  const on = (t: number) => [0, 1].map((k) => lerp(lerp(from[k], mid[k], t), lerp(mid[k], to[k], t), t));
  const points = Array.from({length: 33}, (_, i) => on((i / 32) * p));
  const [end, before] = [points[32], points[30]];
  const way = (Math.atan2(end[1] - before[1], end[0] - before[0]) * 180) / Math.PI;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <path d={`M${points.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}`} fill="none" stroke={color} strokeWidth={line} strokeDasharray="7 6" />
      <path d="M-12 -6L0 0L-12 6" transform={`translate(${end[0]} ${end[1]}) rotate(${way})`} fill="none" stroke={color} strokeWidth={line} />
    </svg>
  );
};

/** A line that is spoken or felt one word at a time: each word is there on its own frame, in the place it will have when the line is
 * whole, and the newest is the brightest. Give it the frames of a voice (`npm run voice` writes them) or of the beat. */
export const Said: React.FC<{f: number; words: readonly {text: string; at: number}[]; out?: number; font: string; size?: number; weight?: number; tracking?: number; color: string; rest?: number; x?: number; y?: number; width?: number; align?: 'left' | 'center'; strip?: string}> = ({f, words, out = 1e6, font, size = 46, weight = 300, tracking = -0.02, color, rest = 0.66, x = W / 2, y = H / 2, width = 1300, align = 'center', strip}) => {
  if (!words.length || f < words[0].at || f >= out) return null;
  const newest = words.reduce((n, w, i) => (f >= w.at ? i : n), 0);
  return (
    <div style={{position: 'absolute', left: align === 'center' ? x - width / 2 : x, top: y, width, transform: 'translateY(-50%)', textAlign: align, fontFamily: font, fontSize: size, fontWeight: weight, letterSpacing: `${tracking}em`, lineHeight: 1.18, color}}>
      <span style={strip ? {background: strip, padding: '0.1em 0.35em', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'} : undefined}>
        {words.map((w, i) => (
          <React.Fragment key={i}>
            <span style={{opacity: i > newest ? 0 : i === newest ? 1 : lerp(1, rest, ramp(f, words[Math.min(words.length - 1, i + 1)].at, words[Math.min(words.length - 1, i + 1)].at + 6))}}>{w.text}</span>
            {i < words.length - 1 ? ' ' : ''}
          </React.Fragment>
        ))}
      </span>
    </div>
  );
};

/** The film seen on an old curved screen: round corners, darker towards the edge, faint lines. Put the shot inside. */
export const Curved: React.FC<{edge: string; lines?: number; children: React.ReactNode}> = ({edge, lines = 0.1, children}) => (
  <AbsoluteFill style={{background: edge}}>
    <AbsoluteFill style={{clipPath: 'path("M70 34Q960 4 1850 34Q1890 40 1894 84Q1916 540 1894 996Q1890 1040 1850 1046Q960 1076 70 1046Q30 1040 26 996Q4 540 26 84Q30 40 70 34Z")', overflow: 'hidden'}}>
      {children}
      <AbsoluteFill style={{background: `repeating-linear-gradient(0deg, rgba(0,0,0,${lines}) 0 1px, transparent 1px 4px)`}} />
      <AbsoluteFill style={{boxShadow: `inset 0 0 170px 40px ${edge}`}} />
    </AbsoluteFill>
  </AbsoluteFill>
);
