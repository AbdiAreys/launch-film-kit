import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp01, ease, lerp, ramp} from '../motion';
import {along} from '../shapes';
import {type Box, Fit, H, line, mix, type Point, Shot, Standing, W} from './shared';

// TAUT. A line that belongs to the screen pulls tight from edge to edge, everything else leaves, it is plucked, and the next thing
// comes in along it and hangs there.
// Takes over from: Dive (its screen as `Leaving`, its line through `onScreen`), or any act with a line, an edge or a rim in it.
// Hands over: the thing standing in `box`, hanging from the line at `y`, on `ground`. Swap goes on from there with the same box:
// give it `<Hung />` as `behind` and the line is still there.

const N = 160;
const HOOK = 0.2; // how far in from the sides of the thing its two clips are, as a part of its width

/** The line with a thing on it, at rest. */
export const Hung: React.FC<{y: number; box: Box; width: number; ink: string; x?: number; sag?: number; ring?: (u: number) => number}> = ({y, box, width, ink, x = box.x + box.w / 2, sag = 18, ring}) => {
  const [a, b] = [x - box.w * (0.5 - HOOK), x + box.w * (0.5 - HOOK)];
  const pts: Point[] = ring ? Array.from({length: N}, (_, i) => [lerp(-60, W + 60, i / (N - 1)), y + ring(i / (N - 1))]) : [[-60, y], [a, y + sag], [b, y + sag], [W + 60, y]];
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <path d={line(pts)} fill="none" stroke={ink} strokeWidth={width} strokeLinejoin="round" />
    </svg>
  );
};

export const Taut: React.FC<{
  /** The line as it lies on the screen when the act starts, in the frame. */
  from: readonly Point[];
  y: number;
  /** Its colour and thickness before and after. */
  ink: readonly [string, string];
  width: readonly [number, number];
  tight: number;
  plucked: number;
  hang: number;
  /** Frames on which the line is touched again, and what hangs on it swings: for when it stands there longer than it is read. */
  knock?: readonly number[];
  /** Everything that is not the line. `gone` goes 0 to 1, slow and then fast: slide each part out over its own edge. */
  Leaving: React.FC<{gone: number}>;
  /** The ground it leaves behind. */
  ground: string;
  /** The next thing, drawn for a width of `box.w`. */
  thing: React.ReactNode;
  box: Box;
  children?: React.ReactNode;
}> = (p) => (
  <Shot when={[[p.tight - 1, p.plucked + 12], [p.hang - 14, p.hang + 14], ...(p.knock ?? []).map((k) => [k - 1, k + 12] as const)]}>
    <Scene {...p} />
  </Shot>
);

const Scene: React.FC<React.ComponentProps<typeof Taut>> = ({from, y, ink, width, tight, plucked, hang, knock = [], Leaving, ground, thing, box, children}) => {
  const f = useCurrentFrame();
  const gone = ramp(f, tight, tight + 13, ease.leave);
  // it is straight just before the pluck; the ends arrive first, so it is pulled from both sides
  const lay = along(from, N);
  const pull = (u: number) => {
    const late = 3 * (1 - Math.abs(2 * u - 1));
    const end = Math.max(tight + late + 6, plucked - 3 + late);
    return ramp(f, tight + late, end, ease.inOut);
  };
  const t = f - plucked;
  const ring = t < 0 ? 0 : 92 * Math.exp(-t / 7) * Math.cos((t / 3) * Math.PI * 2);
  const all = ramp(f, tight, Math.max(tight + 6, plucked), ease.inOut);
  const w = lerp(width[0], width[1], clamp01((all - 0.35) / 0.65));

  // the thing slides in along the line, brakes, and swings itself out. When the beats are short it still leaves the pluck its moment
  const enter = hang - Math.min(13, Math.max(8, hang - plucked - 3));
  const come = ramp(f, enter, hang, ease.out);
  const cx = lerp(W + box.w, box.x + box.w / 2, come);
  const s = f - hang;
  const swing = f < enter ? 0 : s < 0 ? 5 * (1 - come) + 5 * ramp(f, hang - 9, hang, ease.in) : 5 * Math.exp(-s / 8) * Math.cos((s / 13) * Math.PI * 2);
  const heavy = f < enter ? 0 : 18 + (s < 0 ? 0 : 20 * Math.exp(-s / 6) * Math.sin((s / 8) * Math.PI * 2));
  const nudge = knock.reduce((n, k) => (f < k ? n : n + 4.2 * Math.exp(-(f - k) / 9) * Math.sin(((f - k) / 13) * Math.PI * 2)), 0);
  const on = f >= enter;
  const pts: Point[] = on
    ? [[-60, y], [cx - box.w * (0.5 - HOOK), y + heavy + 3 * nudge], [Math.min(W + 58, cx + box.w * (0.5 - HOOK)), y + heavy], [W + 60, y]]
    : lay.map(([px, py], i): Point => {
        const u = i / (N - 1);
        const k = pull(u);
        return [lerp(px, lerp(-60, W + 60, u), k), lerp(py, y, k) + ring * Math.sin(Math.PI * u)];
      });
  return (
    <AbsoluteFill style={{background: ground, overflow: 'hidden'}}>
      {gone < 1 && <Leaving gone={gone} />}
      {children}
      {on && (
        <div style={{position: 'absolute', inset: 0, transformOrigin: `${cx}px ${y + heavy}px`, transform: `rotate(${swing + nudge}deg)`}}>
          <Fit box={{...box, x: cx - box.w / 2, y: box.y + heavy - 18}} of={box.w}><Standing since={hang}>{thing}</Standing></Fit>
        </div>
      )}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <path d={line(pts)} fill="none" stroke={mix(ink[0], ink[1], all)} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </AbsoluteFill>
  );
};
