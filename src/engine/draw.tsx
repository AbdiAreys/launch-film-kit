import React from 'react';
import {cancelRender, continueRender, delayRender} from 'remotion';

// A whole frame drawn by a function, for what CSS cannot do: a shadow as long as a street, a cord that lies over itself, a chart cut out of forty sheets.
// It waits for the film's fonts, and it is drawn at the size the render asks for, so it stays sharp in 4K.

export type Pen = CanvasRenderingContext2D;
type Props = {w?: number; h?: number; draw: (c: Pen, sheet: () => Pen) => void; style?: React.CSSProperties};

/** `draw` gets a pen in film pixels, and `sheet()`, which gives an empty sheet of the same size to draw a part on. Put it down with `lay`. */
export const Draw: React.FC<Props> = ({w = 1920, h = 1080, draw, style}) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const [handle] = React.useState(() => delayRender('a drawn frame'));
  React.useLayoutEffect(() => {
    let gone = false;
    const paint = () => {
      const canvas = ref.current;
      if (gone || !canvas) return;
      const k = window.devicePixelRatio || 1;
      const pen = (c: HTMLCanvasElement) => {
        c.width = Math.round(w * k);
        c.height = Math.round(h * k);
        const p = c.getContext('2d')!;
        p.scale(k, k);
        return p;
      };
      draw(pen(canvas), () => pen(document.createElement('canvas')));
    };
    document.fonts.ready.then(() => { paint(); continueRender(handle); }).catch((e) => cancelRender(e));
    return () => { gone = true; };
  }, [draw, w, h, handle]);
  return <canvas ref={ref} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, ...style}} />;
};

/** Puts one sheet on another, moved by (x, y) film pixels, and out of focus by `blur`. */
export const lay = (to: Pen, from: Pen, {x = 0, y = 0, blur = 0, alpha = 1, mode = 'source-over'}: {x?: number; y?: number; blur?: number; alpha?: number; mode?: GlobalCompositeOperation} = {}) => {
  const k = to.getTransform().a;
  to.save();
  to.setTransform(1, 0, 0, 1, x * k, y * k);
  to.globalAlpha = alpha;
  to.globalCompositeOperation = mode;
  if (blur > 0) to.filter = `blur(${blur * k}px)`;
  to.drawImage(from.canvas, 0, 0);
  to.restore();
};
