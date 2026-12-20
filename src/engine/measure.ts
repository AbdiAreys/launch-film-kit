import {useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import {allFontsLoaded} from './fontGate';

// Text widths measured with canvas, once every font is in. Use it for anything laid out letter by letter (scatter-to-
// snap type, a wordmark built from parts, a caret that follows typed text, an underline that fits a word).

const widthCache = new Map<string, number>();
let measureCtx: CanvasRenderingContext2D | null = null;

export type Measure = {text: string; font: string; spacing?: number};
const cacheKey = (m: Measure) => `${m.font}|${m.spacing ?? 0}|${m.text}`;

const measureAll = async (items: Measure[]) => {
  // wait for every font loader first: until a face has loaded it is not in document.fonts, and fonts.load()
  // would resolve at once and let canvas measure the fallback (fontGate.ts)
  await allFontsLoaded();
  await Promise.all(items.map((m) => document.fonts.load(m.font, m.text)));
  await document.fonts.ready;
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
  const ctx = measureCtx as CanvasRenderingContext2D;
  for (const m of items) {
    ctx.font = m.font;
    widthCache.set(cacheKey(m), ctx.measureText(m.text).width + (m.spacing ?? 0) * m.text.length);
  }
};

/** Widths of text runs in px. `font` is a CSS font shorthand ("700 96px 'Inter Tight'"); `spacing` is
 * letter-spacing in px. Null until measured (the render waits for it). The widths always belong to the items of this
 * frame: a line whose words change halfway through a film is measured again. */
export const useWidths = (items: Measure[]): number[] | null => {
  const key = items.map(cacheKey).join('|');
  const ready = items.every((m) => widthCache.has(cacheKey(m)));
  const [tries, again] = useState(0);
  const handle = useRef<number | null>(null);
  const release = () => {
    if (handle.current !== null) continueRender(handle.current);
    handle.current = null;
  };
  useLayoutEffect(() => {
    if (ready) return release();
    if (handle.current === null) handle.current = delayRender(`measure ${key.slice(0, 60)}`);
    let live = true;
    measureAll(items).then(
      () => live && again((n) => n + 1),
      () => live && release(),
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready, tries]);
  useLayoutEffect(() => release, []);
  return ready ? items.map((m) => widthCache.get(cacheKey(m)) as number) : null;
};
