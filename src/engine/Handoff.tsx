import React from 'react';
import {AbsoluteFill, Freeze, useVideoConfig} from 'remotion';
import type {Join} from './grid';
import {clamp01, ease, rand} from './motion';

// The joins where both shots are on screen at once. Each starts on the cut and stays on the beat: the new shot is
// already playing, and the last frame of the old one is taken apart on top of it. They follow the timings and the
// mechanics of the effects guide in .agents/skills/make-launch-film/cinetic (MIT, see CREDITS.md), rebuilt here as vectors so
// they stay sharp at 4K. Use one because of what the product does, never to decorate a cut.

export type HandoffJoin = Extract<Join, {how: 'seam' | 'bands' | 'front' | 'pixels'}>;
export const isHandoff = (j: Join | undefined): j is HandoffJoin => !!j && ['seam', 'bands', 'front', 'pixels'].includes(j.how);

export const HANDOFF_FRAMES = {seam: 18, bands: 20, front: 20, pixels: 17} as const;
export const handoffFrames = (j: HandoffJoin) => j.frames ?? HANDOFF_FRAMES[j.how];

const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

/** How far each strip has gone at `t`, 0 to 1. `order` is when it starts (0 first, 1 last); `lag` the share of the move
 * spent waiting for the last one. */
export const stripAt = (t: number, order: number, lag: number) => smooth((t - lag * order) / (1 - lag));

/** The cells of a frame and when the edge reaches each one, 0 to 1, spreading from a point, with a little disorder. */
export const frontCells = (w: number, h: number, cell: number, from: readonly [number, number], jitter: number, seed: number) => {
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const raw: {x: number; y: number; when: number}[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const d = Math.hypot((c + 0.5) * cell - from[0] * w, (r + 0.5) * cell - from[1] * h) / Math.hypot(w, h);
      raw.push({x: c * cell, y: r * cell, when: d + (rand(seed + r * 131.7 + c * 17.3) - 0.5) * jitter});
    }
  }
  const lo = Math.min(...raw.map((q) => q.when));
  const hi = Math.max(...raw.map((q) => q.when));
  return raw.map((q) => ({...q, when: (q.when - lo) / (hi - lo || 1)}));
};

export const Handoff: React.FC<{join: HandoffJoin; f: number; id: string; old: React.ReactNode; oldFrame: number; children: React.ReactNode}> = ({join, f, id, old, oldFrame, children}) => {
  const {width: w, height: h} = useVideoConfig();
  const n = handoffFrames(join);
  // the first frame after the cut has already moved: a cut onto a held picture reads as a stutter
  const t = clamp01((f + 1) / (n + 1));
  const last = <Freeze frame={oldFrame}>{old}</Freeze>;
  if (join.how === 'seam') {
    const down = join.axis === 'y';
    const [len, span] = down ? [h, w] : [w, h];
    const at = (join.at ?? 0.5) * len;
    const bend = join.bend ?? 0.3;
    const gap = (v: number) => smooth(ease.leave(t) * 0.35 + t * 0.65 + bend * t * (1 - t) * (1 - 2 * v * v));
    const steps = Array.from({length: 25}, (_, i) => i / 24);
    const least = Math.min(gap(-1), gap(0), gap(1));
    return (
      <AbsoluteFill style={{overflow: 'hidden'}}>
        {children}
        {([-1, 1] as const).map((side) => {
          const room = side < 0 ? at : len - at;
          const edge = steps.map((s) => ({s: s * span, a: at + side * room * (gap(s * 2 - 1) - least)}));
          const far = side < 0 ? 0 : len;
          const pts = [{s: 0, a: far}, ...edge, {s: span, a: far}].map((q) => (down ? `${q.s},${q.a}` : `${q.a},${q.s}`));
          const go = side * room * least;
          return (
            // a mask and not a clip path: a clip is applied to every layer of the old shot in turn, and its ground then
            // shows as a hairline along the edge
            <AbsoluteFill key={side} style={{mask: `url(#${id}${side})`, transform: down ? `translateY(${go}px)` : `translateX(${go}px)`}}>
              <svg width={w} height={h} style={{position: 'absolute'}}>
                <mask id={`${id}${side}`} maskUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}>
                  <polygon points={pts.join(' ')} fill="#fff" />
                </mask>
              </svg>
              {last}
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>
    );
  }
  if (join.how === 'bands') {
    const down = join.axis === 'y'; // columns that travel up or down, instead of rows that travel sideways
    const cuts = [0, ...(join.cuts ?? [1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6]), 1];
    const strips = cuts.slice(1).map((b, i) => ({a: cuts[i], b, order: join.order?.[i] ?? i / Math.max(1, cuts.length - 2)}));
    const lag = join.lag ?? 0.42;
    const dir = join.dir ?? -1;
    const len = down ? h : w;
    return (
      <AbsoluteFill style={{overflow: 'hidden'}}>
        {strips.map((s, i) => {
          const p = stripAt(t, s.order, lag);
          const speed = Math.abs(stripAt(t + 0.5 / (n + 1), s.order, lag) - stripAt(t - 0.5 / (n + 1), s.order, lag)) * len;
          const blur = Math.min(60, speed * 0.2);
          const size = down ? w : h;
          const from = Math.floor(s.a * size);
          const to = Math.ceil(s.b * size);
          const box: React.CSSProperties = down ? {left: from, width: to - from, top: 0, height: h} : {top: from, height: to - from, left: 0, width: w};
          const put = (d: number): React.CSSProperties => ({position: 'absolute', width: w, height: h, left: down ? -from : 0, top: down ? 0 : -from, transform: down ? `translateY(${d}px)` : `translateX(${d}px)`});
          return (
            <div key={i} style={{position: 'absolute', overflow: 'hidden', ...box}}>
              {blur > 0.5 ? (
                <svg width={0} height={0} style={{position: 'absolute'}}>
                  <filter id={`${id}-${i}`} x="-10%" y="-10%" width="120%" height="120%">
                    <feGaussianBlur stdDeviation={down ? `0 ${blur}` : `${blur} 0`} />
                    <feComponentTransfer>
                      <feFuncA type="linear" slope="0" intercept="1" />
                    </feComponentTransfer>
                  </filter>
                </svg>
              ) : null}
              <div style={{position: 'absolute', inset: 0, filter: blur > 0.5 ? `url(#${id}-${i})` : undefined}}>
                {p < 1 ? <div style={put(dir * p * len)}>{last}</div> : null}
                {p > 0 ? <div style={put(dir * (p - 1) * len)}>{children}</div> : null}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    );
  }
  if (join.how === 'front') {
    const cell = join.cell ?? w / 32;
    const rim = join.rim ?? 0.09;
    const cells = frontCells(w, h, cell, join.from ?? [0.5, 0.5], join.jitter ?? 0.12, 7);
    const head = (1 + rim) * (0.6 * t + 0.4 * smooth(t)); // off the mark at once, easing in at the far corners
    const done = cells.filter((c) => c.when <= head - rim);
    const now = join.ink ? cells.filter((c) => c.when > head - rim && c.when <= head) : [];
    const path = (done.length ? done : []).map((c) => `M${c.x} ${c.y}h${cell + 0.5}v${cell + 0.5}h${-cell - 0.5}z`).join('');
    return (
      <AbsoluteFill style={{overflow: 'hidden'}}>
        {last}
        {path ? <AbsoluteFill style={{clipPath: `path('${path}')`}}>{children}</AbsoluteFill> : null}
        <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}} shapeRendering="crispEdges">
          {now.map((c) => (
            <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width={cell + 0.5} height={cell + 0.5} fill={join.ink} />
          ))}
        </svg>
      </AbsoluteFill>
    );
  }
  // pixels: the old picture loses its detail, the cut hides on the coarsest grid, the new one finds its detail again
  const peak = join.peak ?? 7 / 17;
  const u = t < peak ? t / peak : (1 - t) / (1 - peak);
  const size = Math.max(1, Math.round(Math.pow(join.cell ?? 64, u) / 2) * 2);
  const half = size / 2;
  const [ox, oy] = [((join.at?.[0] ?? 0.5) * w) % size, ((join.at?.[1] ?? 0.5) * h) % size];
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {size > 4 ? (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB" primitiveUnits="userSpaceOnUse">
            <feGaussianBlur in="SourceGraphic" stdDeviation={size / 3} />
            {/* the blur is see-through at the edge of the frame, but its colour is right there too */}
            <feComponentTransfer result="soft">
              <feFuncA type="linear" slope="0" intercept="1" />
            </feComponentTransfer>
            <feFlood x={ox + half - 1} y={oy + half - 1} width={2} height={2} floodColor="#000" />
            <feComposite x={ox} y={oy} width={size} height={size} />
            <feTile result="dots" x={0} y={0} width={w} height={h} />
            <feComposite in="soft" in2="dots" operator="in" />
            <feMorphology operator="dilate" radius={half - 1} />
          </filter>
        </svg>
      ) : null}
      <AbsoluteFill style={{filter: size > 4 ? `url(#${id})` : undefined}}>{t < peak ? last : children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
