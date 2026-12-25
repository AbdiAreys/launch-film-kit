import React from 'react';
import {continueRender, delayRender, useVideoConfig} from 'remotion';
import {allFontsLoaded} from './fontGate';
import {fontFacts} from './fonts';
import {type Eye, inkAt, type Lay, printShows, strokeOf, type ThreadInk} from './lines';

/** What a thread says when you come close: a line of small letters as tall as the thread is thick. Far away it is only a line. */
export type Print = {of: (i: number) => string; family: string; weight?: number; /** px it runs along the thread, for the frame */ run?: number; /** height of a capital in em */ cap?: number};

/** One moment of a drawing. Several of them, spread over the time a shutter is open, are one blurred frame. */
export type Moment = {lay: Lay; eye?: Eye};

let ruler: CanvasRenderingContext2D | null = null;
let spare: HTMLCanvasElement | null = null;
const widths = new Map<string, number>();
const widthOf = (font: string, ch: string) => {
  const key = `${font}|${ch}`;
  const known = widths.get(key);
  if (known !== undefined) return known;
  ruler ??= document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D;
  ruler.font = font;
  const w = ruler.measureText(ch).width / 100;
  widths.set(key, w);
  return w;
};

/** Draws a lay (lines.ts): `n` threads, all in one ink, with any that have a colour of their own on top. The ground is yours: this is
 * transparent. It is drawn at the size of the master, so a hairline in 4K is a hairline and not a stretched one.
 *
 *   <Threads n={84} lay={between(loose({...}), rows({...}), along(p))} ink={['#FFD3DC', '#C4B5FF']} own={{7: '#FF5A1F'}} />
 *
 * For a fast stretch give `lay` a list of moments (`shutter` below) and the frame is their average. Use this and not Shutter.tsx around it: that lays 32
 * whole canvases over each other, this uses one more. */
export const Threads: React.FC<{n: number; lay: Lay | readonly Moment[]; ink: ThreadInk; own?: Record<number, string>; eye?: Eye; print?: Print; points?: number; style?: React.CSSProperties}> = ({n, lay, ink, own = {}, eye, print, points = 160, style}) => {
  const {width, height} = useVideoConfig();
  const ref = React.useRef<HTMLCanvasElement>(null);
  const scale = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;
  const font = print ? `${print.weight ?? 500} 100px ${print.family}` : null;
  const [ready, setReady] = React.useState(!font);
  React.useLayoutEffect(() => {
    if (!font || ready) return;
    if (fontFacts(print?.family ?? '') && !fontFacts(print?.family ?? '')?.offers(print?.weight ?? 500, false)) throw new Error(`The small print asks for ${font}, which this film did not bring. Add the weight with npm run fonts -- use.`);
    const wait = delayRender('the letters on the threads');
    let live = true;
    allFontsLoaded()
      .then(() => document.fonts.load(font, 'A'))
      .then(() => live && setReady(true))
      .finally(() => continueRender(wait));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [font, ready]);

  React.useLayoutEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g || !ready) return;
    const moments: readonly Moment[] = typeof lay === 'function' ? [{lay, eye}] : lay;
    const clean = (c: CanvasRenderingContext2D) => {
      c.setTransform(scale, 0, 0, scale, 0, 0);
      c.globalAlpha = 1;
      c.clearRect(0, 0, width, height);
    };
    clean(g);
    if (moments.length === 1) return draw(g, moments[0]);
    spare ??= document.createElement('canvas');
    if (spare.width !== g.canvas.width || spare.height !== g.canvas.height) [spare.width, spare.height] = [g.canvas.width, g.canvas.height];
    const once = spare.getContext('2d') as CanvasRenderingContext2D;
    g.setTransform(1, 0, 0, 1, 0, 0);
    for (const m of moments) {
      clean(once);
      draw(once, m);
      // added up, each one its share: laid over each other instead, the last ones would count the most
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 1 / moments.length;
      g.drawImage(spare, 0, 0);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  });

  const draw = (g: CanvasRenderingContext2D, moment: Moment) => {
    const at = moment.eye ?? {x: width / 2, y: height / 2, k: 1};
    let all: string | CanvasGradient;
    if (typeof ink === 'string') all = ink;
    else {
      const across = g.createLinearGradient(0, 0, width, 0);
      ink.forEach((c, k) => across.addColorStop(ink.length > 1 ? k / (ink.length - 1) : 0, c));
      all = across;
    }
    const one = (i: number) => {
      const s = strokeOf(moment.lay, i, at, width, height, points);
      if (!s) return;
      const fill = own[i] ?? all;
      const {edge, mid} = s;
      let thick = 0;
      for (let k = 0; k < s.points; k++) thick = Math.max(thick, mid[k * 4 + 2]);
      const letters = print && font ? printShows(thick) : 0;
      g.fillStyle = fill;
      if (letters < 1) {
        g.globalAlpha = 1 - letters;
        g.beginPath();
        g.moveTo(edge[0], edge[1]);
        for (let k = 2; k < edge.length; k += 2) g.lineTo(edge[k], edge[k + 1]);
        g.closePath();
        g.fill();
      }
      if (letters > 0 && print && font) {
        g.globalAlpha = letters;
        g.font = font;
        g.textBaseline = 'alphabetic';
        g.letterSpacing = '0px';
        const text = [...print.of(i)];
        const cap = print.cap ?? 0.7;
        const world = mid[2] / at.k / cap; // the size of the type in the drawing: the thread's thickness is the height of a capital
        const steps = text.map((ch) => (widthOf(font, ch) + 0.04) * world);
        const loop = steps.reduce((a, b) => a + b, 0);
        const run = print.run ?? 0;
        if (loop > 0) {
          let place = Math.floor((mid[3] - run) / loop) * loop + run;
          let k = 0;
          for (let c = 0; place < mid[(s.points - 1) * 4 + 3]; c = (c + 1) % steps.length) {
            const middle = place + steps[c] / 2;
            place += steps[c];
            if (middle < mid[3] || text[c] === ' ') continue;
            while (k < s.points - 2 && mid[(k + 1) * 4 + 3] < middle) k++;
            const [a, b] = [k * 4, (k + 1) * 4];
            const t = Math.min(1, Math.max(0, (middle - mid[a + 3]) / (mid[b + 3] - mid[a + 3] || 1)));
            const [x, y] = [mid[a] + (mid[b] - mid[a]) * t, mid[a + 1] + (mid[b + 1] - mid[a + 1]) * t];
            const tall = mid[a + 2] + (mid[b + 2] - mid[a + 2]) * t;
            const [dx, dy] = [mid[b] - mid[a], mid[b + 1] - mid[a + 1]];
            const d = Math.hypot(dx, dy) || 1;
            const size = tall / cap / 100;
            const ch = text[c];
            const half = (widthOf(font, ch) * 100) / 2;
            g.setTransform((scale * size * dx) / d, (scale * size * dy) / d, (-scale * size * dy) / d, (scale * size * dx) / d, scale * x, scale * y);
            // a gradient would turn and shrink with the letter, so each letter takes the ink of its place
            g.fillStyle = own[i] ?? inkAt(ink, x / width);
            g.fillText(ch, -half, (cap * 100) / 2);
          }
          g.setTransform(scale, 0, 0, scale, 0, 0);
        }
      }
      g.globalAlpha = 1;
    };
    for (let i = 0; i < n; i++) if (!(i in own)) one(i);
    for (const i of Object.keys(own)) one(Number(i));
  };
  return <canvas ref={ref} width={Math.round(width * scale)} height={Math.round(height * scale)} style={{position: 'absolute', left: 0, top: 0, width, height, ...style}} />;
};

/** The moments of a frame whose shutter is `open` of a frame long: `at(f)` is the drawing at any time, also between two frames. */
export const shutter = (f: number, at: (f: number) => Moment, samples = 12, open = 0.5): Moment[] => Array.from({length: samples}, (_, k) => at(f + (open * (k + 0.5)) / samples));
