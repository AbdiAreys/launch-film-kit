import React from 'react';
import {clamp01, rand} from './motion';

// What a film about a product is made of, with no look of its own: words that are simply there, a hand, a line of measurements, a number that counts.
// films/slowlane uses all of it. Colours, letters and sizes come from the film.

/** A line that is there word by word, on its final place. Nothing slides and nothing stretches, and the line has its full width from the first word on, so it can stand in the middle. */
export const Say: React.FC<{f: number; at: number; gap?: number; take?: number; children: string}> = ({f, at, gap = 3, take = 4, children}) => (
  <>{children.split(' ').map((w, i) => <span key={i} style={{opacity: clamp01((f - at - i * gap + 1) / take)}}>{i ? ' ' : ''}{w}</span>)}</>
);

/** A number that takes `steps` one after another, `every` frames apart, in the room of its last one: large steps read as speed, and nothing beside it moves. */
export const Count: React.FC<{f: number; at: number; steps: readonly number[]; every?: number; after?: string}> = ({f, at, steps, every = 2.5, after = ''}) => {
  const last = steps.length - 1;
  const i = Math.min(last, Math.floor((f - at) / every));
  return (
    <span style={{position: 'relative', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>
      <span style={{visibility: 'hidden'}}>{steps[last].toLocaleString('en-US')}{after}</span>
      {i >= 0 && <span style={{position: 'absolute', left: 0}}>{steps[i].toLocaleString('en-US')}{i === last ? after : ''}</span>}
    </span>
  );
};

/** The hand. (x, y) is the point of the arrow. Let it arrive two or three frames before it presses. */
export const Cursor: React.FC<{x: number; y: number; s?: number; ink?: string; edge?: string}> = ({x, y, s = 1, ink = '#0B0B0B', edge = '#fff'}) => (
  <svg width={64 * s} height={84 * s} viewBox="0 0 64 84" style={{position: 'absolute', left: x - 6 * s, top: y - 5 * s, overflow: 'visible', filter: 'drop-shadow(0 5px 7px rgba(0,0,0,.22))'}}>
    <path d="M6 5v58l14-13 9.500 21.500 11-4.800L31 45.500h19.500z" fill={ink} stroke={edge} strokeWidth={4.500} strokeLinejoin="round" />
  </svg>
);

/** An ordinary minute, for `Graph`: small steps round `base`. It goes by to the left, one measurement for every step of `by`, so a rest is never a frozen picture. */
export const quiet = (seed: number, base = 0.1, amp = 0.045, by = 0) => (x: number) => base + amp * (rand(seed + Math.round(x * 120) + by) - 0.5);

/** A line of measurements. `val` gives 0..1 for a place 0..1 on the axis, and `now` says how much of the axis has been measured. */
export const Graph: React.FC<{w: number; h: number; val: (x: number) => number; now?: number; limit?: number; color: string; axis: string; stop?: string; before?: (x: number) => number; thick?: number; dot?: string}> = ({w, h, val, now = 1, limit, color, axis, stop = color, before, thick = 3, dot}) => {
  const n = 120;
  const line = (v: (x: number) => number, to: number) => Array.from({length: Math.max(2, Math.round(n * to) + 1)}, (_, i) => [(i / n) * w, h - v(i / n) * h] as const);
  const d = (p: readonly (readonly [number, number])[]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const pts = line(val, now);
  const [ex, ey] = pts[pts.length - 1];
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{display: 'block', overflow: 'visible'}}>
      {[0, 0.5, 1].map((y) => <path key={y} d={`M0 ${h * y}H${w}`} stroke={axis} strokeWidth={1.500} />)}
      {before && <path d={d(line(before, 1))} fill="none" stroke={axis} strokeWidth={thick} style={{filter: 'brightness(.82)'}} />}
      {limit !== undefined && <path d={`M0 ${h - limit * h}H${w}`} stroke={stop} strokeWidth={2} strokeDasharray="3 8" strokeLinecap="round" />}
      <path d={d(pts)} fill="none" stroke={color} strokeWidth={thick} strokeLinejoin="round" strokeLinecap="round" />
      {dot && <circle cx={ex} cy={ey} r={thick * 2.200} fill={color} stroke={dot} strokeWidth={thick * 0.9} />}
    </svg>
  );
};

/** For a window that is put together where it stands: `there(f - from, k)` shows part `k` from frame `k` on, whole and at once. A whole product takes 18 to 24 frames. */
export const there = (grow: number, k: number): React.CSSProperties => ({opacity: grow >= k ? 1 : 0});

/** Who does what in a crowd, when each of them has a clock of their own: every `every` frames somebody goes on to the next thing, and takes `take` frames for it. {k: which thing, next: 0..1 on the way to the one after it}. */
export const own = (n: number, f: number, every = 90, take = 13) => {
  const long = Math.round(every * (0.75 + 0.5 * rand(n * 7 + 1)));
  const x = f + Math.floor(rand(n * 13 + 5) * long);
  return {k: Math.floor(x / long), next: clamp01(((x % long) - (long - take)) / take)};
};
