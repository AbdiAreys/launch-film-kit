import {useLayoutEffect, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import {allFontsLoaded} from './fontGate';

// Text widths measured with canvas, once every font is in. Use it for anything laid out letter by letter (scatter-to-
// snap type, a wordmark built from parts, a caret that follows typed text, an underline that fits a word).

const widthCache = new Map<string, number>();
let measureCtx: CanvasRenderingContext2D | null = null;

export type Measure = {text: string; font: string; spacing?: number};
const cacheKey = (m: Measure) => `${m.font}|${m.spacing ?? 0}|${m.text}`;

/** Widths of text runs in px. `font` is a CSS font shorthand ("700 96px 'Inter Tight'"); `spacing` is
 * letter-spacing in px. Null until measured (the render waits for it). */
export const useWidths = (items: Measure[]): number[] | null => {
  const key = items.map(cacheKey).join('|');
  const cached = () => (items.every((m) => widthCache.has(cacheKey(m))) ? items.map((m) => widthCache.get(cacheKey(m)) as number) : null);
  const [w, setW] = useState<number[] | null>(cached);
  const [handle] = useState(() => (cached() ? null : delayRender(`measure ${key.slice(0, 60)}`)));
  useLayoutEffect(() => {
    if (w) return;
    let live = true;
    // wait for every font loader first: until a face has loaded it is not in document.fonts, and fonts.load()
    // would resolve at once and let canvas measure the fallback (fontGate.ts)
    allFontsLoaded()
      .then(() => Promise.all(items.map((m) => document.fonts.load(m.font, m.text))))
      .then(() => document.fonts.ready)
      .then(() => {
        if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
        const out = items.map((m) => {
          const ctx = measureCtx as CanvasRenderingContext2D;
          ctx.font = m.font;
          const v = ctx.measureText(m.text).width + (m.spacing ?? 0) * m.text.length;
          widthCache.set(cacheKey(m), v);
          return v;
        });
        if (live) setW(out);
        if (handle !== null) continueRender(handle);
      })
      .catch(() => {
        if (handle !== null) continueRender(handle);
      });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return w;
};
