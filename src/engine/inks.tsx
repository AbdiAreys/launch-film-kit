import React from 'react';
import {CanvasImage, createEffect, useVideoConfig, type EffectDescriptor, type InteractivitySchema} from 'remotion';

// Print passes for real photographs: flat inks on flat paper, no simulated paper, grain or weathering.
// Rule: each pass is a pure function of source pixels, pixel position and its parameters, so two renders match.
// These are whole-frame treatments for a photograph or still, applied with Remotion's createEffect().
// Usage:
//   <Inked src={staticFile('hourfold/photos/day.jpg')} treatment={riso({inkA: '#1b4dd8', inkB: '#ff4f87', paper: '#f7f0e4', offset: [8, 5]})} />
// The line screen's box-filtered stripe integral is adapted from shader-skills pattern.glsl (filteredStripes),
// generalized to a variable duty cycle. Cell indexing follows its domain.glsl repetition. See CREDITS.md.

type Rgb = readonly [number, number, number];

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const luma = (r: number, g: number, b: number) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

const colorCache = new Map<string, Rgb>();
/** CSS colour to 8-bit RGB, cached. */
const colorOf = (css: string, target: HTMLCanvasElement): Rgb => {
  const hit = colorCache.get(css);
  if (hit) return hit;
  const doc = target.ownerDocument ?? document;
  const canvas = doc.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d', {willReadFrequently: true});
  if (!ctx) throw new Error('inks: could not parse a colour without a 2D canvas');
  ctx.fillStyle = '#000000';
  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  const d = ctx.getImageData(0, 0, 1, 1).data;
  const rgb: Rgb = [d[0], d[1], d[2]];
  colorCache.set(css, rgb);
  return rgb;
};

/** Draws the effect's source onto the target and returns its mutable pixels. */
const readPixels = (source: CanvasImageSource, target: HTMLCanvasElement, width: number, height: number) => {
  const ctx = target.getContext('2d');
  if (!ctx) throw new Error('inks: could not get a 2D context for the effect');
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.filter = 'none';
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);
  ctx.restore();
  const image = ctx.getImageData(0, 0, width, height);
  return {ctx, image, data: image.data};
};

const assertColor = (value: unknown, name: string) => {
  if (typeof value !== 'string' || !value.trim()) throw new TypeError(`${name} must be a CSS colour string`);
};
const assertFinite = (value: unknown, name: string) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new TypeError(`${name} must be a finite number`);
};
const assertParams = (params: unknown, label: string) => {
  if (!params || typeof params !== 'object') throw new TypeError(`${label} takes a params object`);
};

// Deterministic integer hash, used only when grain is above zero to break a plate density into 2 px cells.
const cellHash = (x: number, y: number, seed: number) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
const grainCoverage = (coverage: number, x: number, y: number, grain: number, seed: number) => {
  if (grain <= 0) return coverage;
  const threshold = cellHash(Math.floor(x / 2), Math.floor(y / 2), seed);
  return coverage * (1 - grain) + (coverage > threshold ? 1 : 0) * grain;
};

export type RisoParams = {
  /** First ink plate, in register. */
  readonly inkA: string;
  /** Second ink plate, shifted by offset. */
  readonly inkB: string;
  readonly paper: string;
  /** Second plate shift in pixels [dx, dy]; positive moves the plate right and down. */
  readonly offset: readonly [number, number];
  /** 0 (default) keeps flat continuous plate densities; up to 1 breaks them into a fixed coarse cell screen. */
  readonly grain?: number;
};

const risoDefaults = {
  inkA: '#1b4dd8',
  inkB: '#ff4f87',
  paper: '#f7f0e4',
  offset: [6, 4] as readonly [number, number],
  grain: 0,
};
const resolveRiso = (p: RisoParams) => ({
  inkA: p.inkA,
  inkB: p.inkB,
  paper: p.paper,
  dx: Math.round(p.offset[0]),
  dy: Math.round(p.offset[1]),
  grain: p.grain ?? risoDefaults.grain,
});
const risoSchema = {
  inkA: {type: 'color', default: risoDefaults.inkA, description: 'First ink'},
  inkB: {type: 'color', default: risoDefaults.inkB, description: 'Second ink (shifted plate)'},
  paper: {type: 'color', default: risoDefaults.paper, description: 'Paper'},
  offset: {
    type: 'array',
    item: {type: 'number'},
    default: [6, 4],
    minLength: 2,
    maxLength: 2,
    newItemDefault: 0,
    description: 'Second plate offset in pixels [dx, dy]',
  },
  grain: {type: 'number', min: 0, max: 1, step: 0.01, default: risoDefaults.grain, description: 'Coarse cell screen on plate density', hiddenFromList: false},
} as const satisfies InteractivitySchema;

/** Two inks overprinted by multiply on flat paper. Darkness is split between a key plate (shadows) and a
 * second plate (highlights through shadows) that sits offset pixels out of register. */
export const riso = createEffect<RisoParams, null>({
  type: 'studio.inks.riso',
  label: 'riso()',
  documentationLink: null,
  backend: '2d',
  calculateKey: (params) => {
    const r = resolveRiso(params);
    return `riso|${r.inkA}|${r.inkB}|${r.paper}|${r.dx},${r.dy}|${r.grain}`;
  },
  setup: () => null,
  apply: ({source, target, width, height, params}) => {
    const r = resolveRiso(params);
    const [ar, ag, ab] = colorOf(r.inkA, target);
    const [br, bg, bb] = colorOf(r.inkB, target);
    const [pr, pg, pb] = colorOf(r.paper, target);
    const {ctx, image, data} = readPixels(source, target, width, height);
    const src = new Uint8ClampedArray(data);
    const absorbA = [1 - ar / 255, 1 - ag / 255, 1 - ab / 255] as const;
    const absorbB = [1 - br / 255, 1 - bg / 255, 1 - bb / 255] as const;
    const {dx, dy, grain} = r;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const a = src[i + 3];
        if (a === 0) {
          data[i] = data[i + 1] = data[i + 2] = data[i + 3] = 0;
          continue;
        }
        // key plate A reads the pixel in register; plate B reads the source shifted by offset
        const darkA = 1 - luma(src[i], src[i + 1], src[i + 2]);
        let covA = clamp01((darkA - 0.34) / 0.66);
        covA = grainCoverage(covA, x, y, grain, 11);
        const sx = x - dx;
        const sy = y - dy;
        let darkB = 0;
        if (sx >= 0 && sx < width && sy >= 0 && sy < height) {
          const j = (sy * width + sx) * 4;
          darkB = 1 - luma(src[j], src[j + 1], src[j + 2]);
        }
        let covB = clamp01(darkB / 0.62);
        covB = grainCoverage(covB, x, y, grain, 29);
        data[i] = pr * (1 - covA * absorbA[0]) * (1 - covB * absorbB[0]);
        data[i + 1] = pg * (1 - covA * absorbA[1]) * (1 - covB * absorbB[1]);
        data[i + 2] = pb * (1 - covA * absorbA[2]) * (1 - covB * absorbB[2]);
        data[i + 3] = a;
      }
    }
    ctx.putImageData(image, 0, 0);
  },
  cleanup: () => undefined,
  schema: risoSchema,
  validateParams: (params) => {
    assertParams(params, 'riso');
    assertColor(params.inkA, 'riso.inkA');
    assertColor(params.inkB, 'riso.inkB');
    assertColor(params.paper, 'riso.paper');
    const offset = params.offset as unknown;
    if (!Array.isArray(offset) || offset.length !== 2 || !offset.every((v) => typeof v === 'number' && Number.isFinite(v))) {
      throw new TypeError('riso.offset must be [dx, dy] in finite pixels');
    }
    if (params.grain !== undefined) {
      assertFinite(params.grain, 'riso.grain');
      if (params.grain < 0 || params.grain > 1) throw new TypeError('riso.grain must be between 0 and 1');
    }
  },
});

export type LineScreenParams = {
  readonly ink: string;
  readonly paper: string;
  /** Distance in pixels between neighbouring line centres. */
  readonly pitch: number;
  /** Line direction in degrees from horizontal. */
  readonly angle: number;
};

const lineScreenDefaults = {ink: '#101114', paper: '#f3ecdf', pitch: 12, angle: 45};
const resolveLine = (p: LineScreenParams) => ({
  ink: p.ink,
  paper: p.paper,
  pitch: p.pitch,
  angle: p.angle,
});
const lineScreenSchema = {
  ink: {type: 'color', default: lineScreenDefaults.ink, description: 'Ink'},
  paper: {type: 'color', default: lineScreenDefaults.paper, description: 'Paper'},
  pitch: {type: 'number', min: 1, max: 160, step: 1, default: lineScreenDefaults.pitch, description: 'Line pitch in pixels', hiddenFromList: false},
  angle: {type: 'number', min: -180, max: 180, step: 1, default: lineScreenDefaults.angle, description: 'Line angle in degrees', hiddenFromList: false},
} as const satisfies InteractivitySchema;

/** Integral of a unit-period stripe pattern with duty cycle `duty` (1 over [0, duty), 0 elsewhere).
 * The box filter over a pixel footprint gives alias-free lines of any width. */
const stripeIntegral = (x: number, duty: number) => {
  const whole = Math.floor(x);
  return whole * duty + Math.min(x - whole, duty);
};

/** A ruled line screen on flat paper. Lines run at `angle` degrees, every `pitch` pixels, and their width
 * follows image darkness from nothing in white to solid ink in black. */
export const lineScreen = createEffect<LineScreenParams, null>({
  type: 'studio.inks.lineScreen',
  label: 'lineScreen()',
  documentationLink: null,
  backend: '2d',
  calculateKey: (params) => {
    const r = resolveLine(params);
    return `lineScreen|${r.ink}|${r.paper}|${r.pitch}|${r.angle}`;
  },
  setup: () => null,
  apply: ({source, target, width, height, params}) => {
    const r = resolveLine(params);
    const [ir, ig, ib] = colorOf(r.ink, target);
    const [pr, pg, pb] = colorOf(r.paper, target);
    const {ctx, image, data} = readPixels(source, target, width, height);
    const rad = (r.angle * Math.PI) / 180;
    const sin = Math.sin(rad);
    const cos = Math.cos(rad);
    const pitch = r.pitch;
    // across-pixel footprint of a square pixel projected onto the stripe normal, in periods
    const footprint = (Math.abs(sin) + Math.abs(cos)) / pitch;
    const half = footprint / 2;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const a = data[i + 3];
        if (a === 0) continue;
        const duty = clamp01(1 - luma(data[i], data[i + 1], data[i + 2]));
        let cov: number;
        if (duty <= 0) cov = 0;
        else if (duty >= 1) cov = 1;
        else {
          const v = -x * sin + y * cos;
          // shift by half the duty so a line is centred on v = 0
          const t = v / pitch + duty / 2;
          cov = clamp01((stripeIntegral(t + half, duty) - stripeIntegral(t - half, duty)) / footprint);
        }
        data[i] = pr + (ir - pr) * cov;
        data[i + 1] = pg + (ig - pg) * cov;
        data[i + 2] = pb + (ib - pb) * cov;
        data[i + 3] = a;
      }
    }
    ctx.putImageData(image, 0, 0);
  },
  cleanup: () => undefined,
  schema: lineScreenSchema,
  validateParams: (params) => {
    assertParams(params, 'lineScreen');
    assertColor(params.ink, 'lineScreen.ink');
    assertColor(params.paper, 'lineScreen.paper');
    assertFinite(params.pitch, 'lineScreen.pitch');
    if (params.pitch <= 0) throw new TypeError('lineScreen.pitch must be greater than 0');
    assertFinite(params.angle, 'lineScreen.angle');
  },
});

export type OrderedParams = {
  readonly ink: string;
  readonly paper: string;
  /** Side of one dither cell in pixels. */
  readonly cell: number;
  /** Bayer matrix side: 4 or 8. */
  readonly matrix: 4 | 8;
};

const orderedDefaults = {ink: '#e0301e', paper: '#f6f0e4', cell: 4, matrix: 8 as const};
const resolveOrdered = (p: OrderedParams) => ({
  ink: p.ink,
  paper: p.paper,
  cell: p.cell,
  matrix: p.matrix,
});
const orderedSchema = {
  ink: {type: 'color', default: orderedDefaults.ink, description: 'Ink'},
  paper: {type: 'color', default: orderedDefaults.paper, description: 'Paper'},
  cell: {type: 'number', min: 1, max: 32, step: 1, default: orderedDefaults.cell, description: 'Dither cell size in pixels', hiddenFromList: false},
  matrix: {type: 'number', min: 4, max: 8, step: 4, default: orderedDefaults.matrix, description: 'Bayer matrix side (4 or 8)', hiddenFromList: false},
} as const satisfies InteractivitySchema;

const bayer = (size: 4 | 8): number[][] => {
  let m: number[][] = [[0]];
  while (m.length < size) {
    const s = m.length;
    const next: number[][] = Array.from({length: s * 2}, () => new Array<number>(s * 2).fill(0));
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const v = 4 * m[y][x];
        next[y][x] = v;
        next[y][x + s] = v + 2;
        next[y + s][x] = v + 3;
        next[y + s][x + s] = v + 1;
      }
    }
    m = next;
  }
  return m;
};
const BAYER_4 = bayer(4);
const BAYER_8 = bayer(8);

/** Bayer ordered dither between flat ink and flat paper. Each `cell` px square takes one matrix position;
 * darker pixels turn to ink first. `matrix` is 4 or 8. */
export const ordered = createEffect<OrderedParams, null>({
  type: 'studio.inks.ordered',
  label: 'ordered()',
  documentationLink: null,
  backend: '2d',
  calculateKey: (params) => {
    const r = resolveOrdered(params);
    return `ordered|${r.ink}|${r.paper}|${r.cell}|${r.matrix}`;
  },
  setup: () => null,
  apply: ({source, target, width, height, params}) => {
    const r = resolveOrdered(params);
    const [ir, ig, ib] = colorOf(r.ink, target);
    const [pr, pg, pb] = colorOf(r.paper, target);
    const {ctx, image, data} = readPixels(source, target, width, height);
    const n = r.matrix;
    const m = n === 4 ? BAYER_4 : BAYER_8;
    const area = n * n;
    const cell = r.cell;
    for (let y = 0; y < height; y++) {
      const cy = Math.floor(y / cell);
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const a = data[i + 3];
        if (a === 0) continue;
        const cx = Math.floor(x / cell);
        const threshold = (m[((cy % n) + n) % n][((cx % n) + n) % n] + 0.5) / area;
        const darkness = 1 - luma(data[i], data[i + 1], data[i + 2]);
        const on = darkness > threshold;
        data[i] = on ? ir : pr;
        data[i + 1] = on ? ig : pg;
        data[i + 2] = on ? ib : pb;
        data[i + 3] = a;
      }
    }
    ctx.putImageData(image, 0, 0);
  },
  cleanup: () => undefined,
  schema: orderedSchema,
  validateParams: (params) => {
    assertParams(params, 'ordered');
    assertColor(params.ink, 'ordered.ink');
    assertColor(params.paper, 'ordered.paper');
    assertFinite(params.cell, 'ordered.cell');
    if (params.cell <= 0) throw new TypeError('ordered.cell must be greater than 0');
    if (params.matrix !== 4 && params.matrix !== 8) throw new TypeError('ordered.matrix must be 4 or 8');
  },
});

/** A photograph drawn to a canvas of the composition size (cover fit) with one ink treatment applied. */
export const Inked: React.FC<{src: string; treatment: EffectDescriptor<unknown>; style?: React.CSSProperties}> = ({src, treatment, style}) => {
  const {width, height} = useVideoConfig();
  return (
    <CanvasImage
      src={src}
      width={width}
      height={height}
      fit="cover"
      effects={[treatment]}
      style={{display: 'block', width: '100%', height: '100%', ...style}}
    />
  );
};
