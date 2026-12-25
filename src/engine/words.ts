// Every line of type on the frame, and what is wrong with where it sits. `npm run check -- <film> --picture` turns this on; it
// runs in the browser, after the frame is drawn, and answers through the console.

export type Word = {text: string; box: [number, number, number, number]; /** How tall a capital is on the frame, in px. */ cap: number; faults: string[]};
export const WORDS_TAG = 'launch-film-kit:words ';

const W = 1920;
const H = 1080;

const seen = (el: Element) => {
  let o = 1;
  for (let e: Element | null = el; e; e = e.parentElement) {
    const s = getComputedStyle(e);
    if (s.display === 'none' || s.visibility === 'hidden') return 0;
    o *= Number(s.opacity);
  }
  return o;
};
const clear = (colour: string) => /^(transparent|rgba\(.*, 0\))$/.test(colour);

/** Where a cut-out is see-through nothing is covered. Pictures from elsewhere cannot be read and count as solid. */
const solid = (img: HTMLImageElement, x: number, y: number) => {
  if (!/\.(png|webp)/i.test(img.src)) return true;
  const r = img.getBoundingClientRect();
  const fit = getComputedStyle(img).objectFit;
  const sx = r.width / img.naturalWidth;
  const sy = r.height / img.naturalHeight;
  const k = fit === 'cover' ? Math.max(sx, sy) : fit === 'contain' ? Math.min(sx, sy) : 0;
  const u = k ? (x - (r.left + r.width / 2)) / k + img.naturalWidth / 2 : (x - r.left) / sx;
  const v = k ? (y - (r.top + r.height / 2)) / k + img.naturalHeight / 2 : (y - r.top) / sy;
  const c = document.createElement('canvas');
  c.width = c.height = 1;
  const g = c.getContext('2d');
  if (!g) return true;
  try {
    g.drawImage(img, -Math.round(u), -Math.round(v));
    return g.getImageData(0, 0, 1, 1).data[3] > 128;
  } catch {
    return true;
  }
};
/** Whether a shape that clips takes an end of the line and leaves its middle. The browser finds nothing at a point that is clipped away. */
const clipped = (el: Element, x0: number, x1: number, y: number) => {
  let shape = false;
  for (let e: Element | null = el; e && !shape; e = e.parentElement) shape = !['', 'none'].includes(getComputedStyle(e).clipPath || '');
  if (!shape) return false;
  const there = (x: number) => x < 0 || x > W || document.elementsFromPoint(x, y).some((e) => el.contains(e));
  return there((x0 + x1) / 2) && !(there(x0 + 4) && there(x1 - 4));
};

/** A line that waits behind the edge of a box that hides what is outside it, before it comes up or after it has gone, is not on the frame. */
const waits = (el: Element, [x0, y0, x1, y1]: number[]) => {
  let [l, t, r, b] = [x0, y0, x1, y1];
  for (let e: Element | null = el; e; e = e.parentElement) {
    if (getComputedStyle(e).overflow === 'visible') continue;
    const o = e.getBoundingClientRect();
    [l, t, r, b] = [Math.max(l, o.left), Math.max(t, o.top), Math.min(r, o.right), Math.min(b, o.bottom)];
  }
  return r - l < (x1 - x0) * 0.15 || b - t < (y1 - y0) * 0.15;
};

/** A mask hides part of a picture, and which part cannot be asked: say nothing about it. */
const masked = (el: Element) => {
  for (let e: Element | null = el; e; e = e.parentElement) if (!['', 'none'].includes(getComputedStyle(e).maskImage || '')) return true;
  return false;
};
const paints = (el: Element, x: number, y: number) => {
  if (masked(el)) return false;
  if (el instanceof HTMLImageElement) return solid(el, x, y);
  if (el instanceof HTMLVideoElement) return true;
  if (el instanceof SVGGeometryElement) return !clear(getComputedStyle(el).fill) && getComputedStyle(el).fill !== 'none';
  const s = getComputedStyle(el);
  return el instanceof HTMLElement && !clear(s.backgroundColor);
};

/** Whether a line fills a button or a card to its side: both ends are on it, and `air` px further on one side it has ended. */
const tight = (x0: number, x1: number, y: number, air: number) => {
  const under = (x: number) => document.elementsFromPoint(x, y);
  const on = under((x0 + x1) / 2).find((e) => paints(e, (x0 + x1) / 2, y));
  if (!on || on instanceof HTMLImageElement || on instanceof HTMLVideoElement || on.getBoundingClientRect().width >= W * 0.98) return false;
  if (![x0 + 2, x1 - 2].every((x) => under(x).includes(on))) return false;
  return [x0 - air, x1 + air].some((x) => x > 0 && x < W && !under(x).includes(on));
};

/** The box round several shapes. */
const around = (els: Element[]) => {
  const all = els.map((e) => e.getBoundingClientRect()).filter((b) => b.width > 0);
  const [left, top] = [Math.min(...all.map((b) => b.left)), Math.min(...all.map((b) => b.top))];
  const [right, bottom] = [Math.max(...all.map((b) => b.right)), Math.max(...all.map((b) => b.bottom))];
  return all.length ? new DOMRect(left, top, right - left, bottom - top) : new DOMRect();
};

let pen: CanvasRenderingContext2D | null | undefined;
/** A capital, and how far down the letters stand, as parts of the box their line has. Typefaces differ (0.45 to 0.65), so ask this one. */
const typeOf = (s: CSSStyleDeclaration) => {
  const usual = {cap: 0.56, foot: 0.78};
  pen ??= document.createElement('canvas').getContext('2d');
  if (!pen) return usual;
  pen.font = `${s.fontStyle} ${s.fontWeight} 200px ${s.fontFamily}`;
  const m = pen.measureText('H');
  const line = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
  return line > 0 && m.actualBoundingBoxAscent > 0 ? {cap: m.actualBoundingBoxAscent / line, foot: m.fontBoundingBoxAscent / line} : usual;
};

export const readWords = (root: ParentNode = document): Word[] => {
  const out: Word[] = [];
  for (const el of root.querySelectorAll('*')) {
    // letters drawn as shapes (docs/parts.md) say which word they are
    const drawn = el.getAttribute('data-word');
    const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent?.trim());
    if ((!own.length && !drawn) || /^(STYLE|SCRIPT|NOSCRIPT|TITLE)$/i.test(el.tagName)) continue;
    const style = getComputedStyle(el);
    if (clear(style.color) || seen(el) < 0.5) continue;
    const label = drawn || (el.textContent ?? '');
    const range = document.createRange();
    if (own.length) {
      range.setStartBefore(own[0]);
      range.setEndAfter(own[own.length - 1]);
    }
    const r = drawn ? around([...el.querySelectorAll('path')]) : el instanceof SVGElement ? el.getBoundingClientRect() : range.getBoundingClientRect();
    if (r.width < 4 || r.height < 14) continue;
    // a line's box is taller than its letters; drawn letters fill theirs
    const air = drawn ? 0 : 0.22;
    const line = own.length && !(el instanceof SVGElement) ? (range.getClientRects()[0]?.height ?? r.height) : r.height;
    const [x0, x1, y0, y1] = [r.left, r.right, r.top + r.height * air, r.bottom - r.height * air];
    if (x1 < 0 || x0 > W || y1 < 0 || y0 > H || waits(el, [x0, y0, x1, y1])) continue;
    const faults: string[] = [];
    if (x0 < -6 || x1 > W + 6 || y0 < -6 || y1 > H + 6) faults.push('is cut off by the edge of the frame');
    let boxed = false;
    for (let e: Element | null = el; e && e !== document.body; e = e.parentElement) {
      const s = getComputedStyle(e);
      const b = e.getBoundingClientRect();
      if (b.width >= W * 0.98 && b.height >= H * 0.98) break;
      const out = x0 < b.left - 4 || x1 > b.right + 4 || y0 < b.top - 4 || y1 > b.bottom + 4;
      if (out && s.overflow !== 'visible') {
        faults.push('is cut off by the box it is in');
        break;
      }
      if (!boxed && s.display !== 'inline' && !clear(s.backgroundColor)) {
        boxed = true;
        if (out) faults.push('spills out of its box');
      }
    }
    if (!faults.length && !drawn && clipped(el, x0, x1, (y0 + y1) / 2)) faults.push('is cut off by the shape it is in');
    const type = drawn ? {cap: 1, foot: 1} : typeOf(style);
    const cap = Math.round(line * type.cap);
    // the middle of the letters first, then their feet, or the tails if there are any: a card that comes up to a heading often takes only those
    const foot = r.bottom - line * (1 - type.foot) + (!drawn && /[gjpqy]/.test(label) ? cap * 0.15 : -2);
    const across = [0.1, 0.3, 0.5, 0.7, 0.9].map((k) => x0 + (x1 - x0) * k);
    const covered = (y: number, share = 0.4) => {
      const points = across.filter((x) => x > 0 && x < W && y > 0 && y < H);
      const hidden = points.filter((x) => {
        for (const top of document.elementsFromPoint(x, y)) {
          if (top === el || el.contains(top) || top.contains(el)) return false;
          if (!drawn && top.textContent?.includes(el.textContent ?? '')) return false;
          if (paints(top, x, y) && seen(top) > 0.6) return true;
        }
        return false;
      });
      return points.length > 0 && hidden.length / points.length >= share;
    };
    const mid = (y0 + y1) / 2;
    // something lies over all of it: the scene has gone on, and the line is not on the frame at all. A line half covered is the fault
    if ([foot - cap * 0.9, mid, foot].every((y) => covered(y, 1))) continue;
    if (covered(mid)) faults.push('is covered by something in front of it');
    else if (covered(foot)) faults.push('has the feet of its letters covered by something in front of it');
    if (!faults.length && !drawn && tight(x0, x1, (y0 + y1) / 2, cap * 0.35)) faults.push('touches the side of what it stands on');
    out.push({text: label.trim().replace(/\s+/g, ' ').slice(0, 60), box: [x0, y0, x1, y1].map(Math.round) as Word['box'], cap, faults});
  }
  return out;
};
