import React from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, useVideoConfig} from 'remotion';
import {allFontsLoaded} from './fontGate';
import {blend, type Cut, type Plate, type Solid, type Sun, type View, type Wall, backToFront, paintShade, pathOf, shadeRamp, sweep} from './sun';

// A page in the sun, with things standing on it (docs/tastes/low-sun.md). The page and what is printed on the things are real elements; the
// shade is one canvas over them all, multiplied, so whatever lies in it can still be read. The arithmetic is in sun.ts. No look of its own.

/** A thing on the page. `top` is the colour that the sun is on, `side` the colour of the side we see, which is in shade. `face` is what is printed on it, laid
 * out in a box as large as the thing, and `box` says where that is. `flat` 0 to 1 turns it into the page: take
 * `tall` to 0 at the same time and it sinks in, and at 1 there is nothing left of it. */
export type Thing = Solid & {id: string; top: string; side: string; box: readonly [number, number, number, number]; face?: React.ReactNode; flat?: number};

const wanted = (walls: readonly Wall[], plates: readonly Plate[]) =>
  [...walls, ...plates].flatMap((x) => x.cuts).filter((c): c is Extract<Cut, {text: string}> => 'text' in c);
const loaded = new Set<string>();

const useShadeFonts = (cuts: readonly {text: string; font: string}[]) => {
  const key = cuts.map((c) => `${c.font}|${c.text}`).join('\n');
  const [, again] = React.useState(0);
  const ready = !cuts.length || loaded.has(key);
  React.useLayoutEffect(() => {
    if (ready) return;
    const handle = delayRender(`letters in the light: ${cuts[0].text}`);
    let live = true;
    allFontsLoaded()
      .then(() => Promise.all(cuts.map((c) => document.fonts.load(c.font, c.text))))
      .then(
        () => {
          loaded.add(key);
          if (live) again((n) => n + 1);
          continueRender(handle);
        },
        (e) => cancelRender(e),
      );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready]);
  return ready;
};

const spare = (w: number, h: number) => {
  const c = document.createElement('canvas');
  [c.width, c.height] = [w, h];
  return c.getContext('2d', {willReadFrequently: true}) as CanvasRenderingContext2D;
};

export const Sunlit: React.FC<{
  sun: Sun;
  view: View;
  /** the colour of the page where the sun is on it */
  ground: string;
  /** what the shade multiplies the page by, and the warm edge of it */
  shade: string;
  rim: string;
  warmth?: number;
  things: readonly Thing[];
  walls?: readonly Wall[];
  plates?: readonly Plate[];
  /** 51 rays leave no steps in a wide soft edge. Use 17 in the studio. */
  rays?: number;
  size?: number;
  /** what is printed on the page, in the page's own pixels */
  children?: React.ReactNode;
}> = ({sun, view, ground, shade, rim, warmth, things, walls = [], plates = [], rays = 51, size = 0.009, children}) => {
  const {width, height} = useVideoConfig();
  const ref = React.useRef<HTMLCanvasElement>(null);
  const pads = React.useRef<CanvasRenderingContext2D[]>([]);
  const letters = wanted(walls, plates);
  const ready = useShadeFonts(letters);
  React.useLayoutEffect(() => {
    const g = ref.current?.getContext('2d', {willReadFrequently: true});
    if (!g || !ready) return;
    const px = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1; // a 4K master asks for twice the pixels
    const [W, H] = [Math.round(width * px), Math.round(height * px)];
    if (g.canvas.width !== W || g.canvas.height !== H) [g.canvas.width, g.canvas.height] = [W, H];
    if (pads.current[0]?.canvas.width !== W || pads.current[0]?.canvas.height !== H) pads.current = [spare(W, H), spare(W, H)];
    paintShade(g, pads.current[0], pads.current[1], {solids: things, walls, plates}, sun, view, {rays, size, px});
    const ramp = shadeRamp(shade, rim, warmth);
    const img = g.getImageData(0, 0, W, H);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const c = ramp[d[i + 3]];
      d[i] = c[0];
      d[i + 1] = c[1];
      d[i + 2] = c[2];
      d[i + 3] = 255;
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.putImageData(img, 0, 0);
  });
  const said = letters.map((c) => c.text).join(' ');
  return (
    <AbsoluteFill style={{background: ground, overflow: 'hidden', isolation: 'isolate'}}>
      <div style={{position: 'absolute', left: width / 2, top: height / 2, width: 0, height: 0, transform: `scale(${view.zoom}) translate(${-view.x}px, ${-view.y}px)`, transformOrigin: '0 0'}}>
        {children}
        {backToFront(things).map((t) => {
          const up = view.lift * t.tall;
          const [x, y, w, h] = t.box;
          return (
            <div key={t.id} style={{position: 'absolute', left: 0, top: 0}}>
              <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                {up > 0 ? <path d={pathOf(sweep(t.shape, [0, -up]))} fill={t.side} /> : null}
                <path d={pathOf(t.shape)} fill={t.flat ? blend(t.top, ground, t.flat) : t.top} transform={`translate(0 ${-up})`} />
              </svg>
              {t.face ? <div style={{position: 'absolute', left: x, top: y - up, width: w, height: h, opacity: 1 - (t.flat ?? 0)}}>{t.face}</div> : null}
            </div>
          );
        })}
      </div>
      <canvas ref={ref} data-word={said || undefined} style={{position: 'absolute', left: 0, top: 0, width, height, mixBlendMode: 'multiply'}} />
    </AbsoluteFill>
  );
};
