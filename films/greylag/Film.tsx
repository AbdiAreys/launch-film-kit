import React from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {assets} from '../../src/engine/assets';
import {Cuts} from '../../src/engine/Cuts';
import {allFontsLoaded} from '../../src/engine/fontGate';
import {filmFonts} from '../../src/engine/fonts';
import {Shutter} from '../../src/engine/Shutter';
import {type Writing, STRIP, paintCloth} from './cloth';
import fonts from './fonts.json';
import {Iron, IronDefs, Steam} from './Iron';
import {LETTER, LINES, cssOf, ironAt, viewAt} from './place';
import {Buttons, Collar, Cork, Label, ShirtDefs} from './Shirt';
import {T, TIMING} from './timing';

const F = filmFonts('greylag', fonts);
const {Mix} = assets('greylag');

/** Sets each line once, large, as a strip of thread. The cloth reads it from there, so the writing bends with the stripes. */
const spin = (): Writing =>
  LINES.map((text) => {
    const g = document.createElement('canvas').getContext('2d', {willReadFrequently: true})!;
    const font = `500 ${LETTER * STRIP.scale}px ${F.voice}`;
    g.font = font;
    const long = g.measureText(text).width / STRIP.scale;
    [g.canvas.width, g.canvas.height] = [Math.ceil(long * STRIP.scale) + 2, STRIP.tall * STRIP.scale];
    g.font = font;
    g.fillText(text, 0, (STRIP.tall / 2 + STRIP.x) * STRIP.scale);
    const {width: w, height: h} = g.canvas;
    const {data} = g.getImageData(0, 0, w, h);
    return {data: Float32Array.from({length: w * h}, (_, i) => data[i * 4 + 3] / 255), w, h, scale: STRIP.scale, long};
  });
let thread: Writing | null = null;

/** While the camera stands still the cloth only changes under the sole, so all the moments of one open shutter can share one painting. */
const still = (f: number) => [0, 1].every((d) => cssOf(viewAt(Math.floor(f) + d)) === cssOf(viewAt(f))) && f > T.land.from + T.land.events.flat;
let painted: {key: string; img: ImageData} | null = null;

const Cloth: React.FC<{f: number}> = ({f}) => {
  const at = still(f) ? Math.floor(f) : f;
  const ref = React.useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = React.useState(thread !== null);
  React.useLayoutEffect(() => {
    if (ready) return;
    const handle = delayRender('the writing in the shirt');
    allFontsLoaded().then(() => {
      thread ??= spin();
      setReady(true);
      continueRender(handle);
    }, cancelRender);
  }, [ready]);
  React.useLayoutEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g || !thread) return;
    const px = window.devicePixelRatio || 1;
    const [w, h] = [Math.round(1920 * px), Math.round(1080 * px)];
    if (g.canvas.width !== w) [g.canvas.width, g.canvas.height] = [w, h];
    const key = `${at} ${w}`;
    if (painted?.key !== key) {
      const img = g.createImageData(w, h);
      paintCloth(img.data, w, h, viewAt(at), at, thread, px);
      painted = {key, img};
    }
    g.putImageData(painted.img, 0, 0);
  }, [at, ready]);
  return <canvas ref={ref} data-word={f < T.whole.from ? LINES.join(' ') : undefined} style={{position: 'absolute', width: 1920, height: 1080}} />;
};

/** The whole film: one table, one camera. */
const Table: React.FC = () => {
  const f = useCurrentFrame();
  const iron = ironAt(f);
  return (
    <AbsoluteFill>
      <Cloth f={f} />
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', transformOrigin: '0 0', transform: cssOf(viewAt(f))}} overflow="visible">
        <ShirtDefs />
        <IronDefs />
        <Cork />
        <Buttons f={f} />
        <Collar><Label f={f} font={F.voice} /></Collar>
        <Steam f={f} at={ironAt} />
        <Iron {...iron} font={F.voice} />
      </svg>
    </AbsoluteFill>
  );
};

/** The camera's shutter is open only where something is fast. */
const FAST = [[T.land.from, T.second.from + T.second.events.end], [T.second.from + T.second.events.pull - 6, T.collar.from + T.collar.events.rest]] as const;
const World: React.FC = () => <Shutter samples={16} open={0.4} when={FAST}><Table /></Shutter>;

export const Film: React.FC = () => (
  <AbsoluteFill>
    <Cuts timing={TIMING} shots={{}} world={World} />
    <Mix />
  </AbsoluteFill>
);
