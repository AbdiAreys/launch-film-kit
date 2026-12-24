import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, lerp, ramp} from '../motion';
import {between, type Box, clip, Fit, grown, H, kick, rect, Shot, Standing, W} from './shared';

// SWAP. One place, one size: on each beat the thing standing there is another thing. The ground changes with it, out from behind it.
// Takes over from: Taut (the same box, its line as `behind`), or nothing at all: with `at[0]` at 4 the first thing is falling on frame 0.
// Hands over: the last thing in `box` on the last ground, and, with `stay`, every earlier one standing where it was put.

/** How the next one gets there.
 * land  it falls out of the lens and hits the place on the beat; the ground runs out from under it
 * turn  the old one turns to its edge, and what comes round is the new one
 * push  the new one pushes the old one out, ground and all, upwards */
export type Way = 'land' | 'turn' | 'push';

export const Swap: React.FC<{
  /** Each drawn for a width of `box.w`. */
  things: readonly React.ReactNode[];
  /** The frame each one is there. An `at[0]` of 0 or less means the first one already was. */
  at: readonly number[];
  box: Box;
  /** The corner of the things' outline, as a part of their width: 0.5 for round ones. */
  corner?: number;
  /** One for each thing, a colour or something drawn to fill the frame. */
  grounds: readonly React.ReactNode[];
  /** Taken in turn. */
  ways?: readonly Way[];
  /** Where thing `i` goes when the next one comes, and stays. Without it, it is covered, turned or pushed away. */
  stay?: (i: number) => Box;
  behind?: React.ReactNode;
  /** Over the grounds and under the things: a sentence that stands for the whole act, or one that knows which thing is there. */
  Says?: React.FC<{i: number}>;
  edge?: string;
}> = (p) => (
  <Shot when={p.at.map((a) => [a - 9, a + 14] as const)}>
    <Scene {...p} />
  </Shot>
);

const fillOf = (g: React.ReactNode) => (typeof g === 'string' ? <AbsoluteFill style={{background: g}} /> : <AbsoluteFill>{g}</AbsoluteFill>);

const Scene: React.FC<React.ComponentProps<typeof Swap>> = ({things: given, at, box, corner = 0, grounds, ways = ['land', 'turn', 'push'], stay, behind, Says, edge}) => {
  const f = useCurrentFrame();
  const n = given.length;
  const things = given.map((t, k) => <Standing key={k} since={at[k]}>{t}</Standing>);
  // how long one has to settle: less when the next is close behind it, so that every one of them is seen to come
  const room = (k: number) => Math.max(2, Math.min(14, (at[k + 1] ?? 1e6) - at[k] - 8));
  // the one that is there, and the one on its way
  const next = at.findIndex((a, i) => i > 0 && f < a + room(i));
  const j = next < 0 ? n - 1 : next;
  const i = Math.max(0, j - 1);
  const way = ways[(j - 1 + ways.length * 8) % ways.length];
  const a = at[j];
  const moving = j > i && f >= a - 8;
  const R = Math.hypot(W, H);
  const spread = (when: number) => ramp(f, when - 1, when + room(j) - 1, ease.sway) * R;
  const outline = (e: number) => clip(rect(grown(box, e), corner * box.w + e * 0.6));
  const fall = (when: number) => ramp(f, when - 6, when, ease.in);
  const landed = (when: number, node: React.ReactNode) => {
    const p = fall(when);
    if (p <= 0) return null;
    const s = lerp(2.5, 1, p) * (1 - 0.028 * kick(f, when));
    const [w, h] = [box.w * s, box.h * s];
    return <Fit box={{x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2 + (1 - p) * 260, w, h}} of={box.w}>{node}</Fit>;
  };
  const kept = stay ? things.slice(0, j).map((_, q) => q).filter((q) => q < i || (moving && f >= a - 7)) : [];
  const put = (q: number) => {
    const go = ramp(f, at[q + 1] - 7, at[q + 1] + 5, ease.inOut);
    return <Fit key={q} box={between(box, (stay as (i: number) => Box)(q), go)} of={box.w}>{things[q]}</Fit>;
  };

  const opening = at[0] > 0 && f < at[0] + room(0);
  if (opening || n === 1) {
    return (
      <AbsoluteFill style={{overflow: 'hidden'}}>
        {fillOf(grounds[0])}
        {behind}
        {Says && <Says i={0} />}
        {landed(at[0], things[0])}
      </AbsoluteFill>
    );
  }
  if (!moving) {
    return (
      <AbsoluteFill style={{overflow: 'hidden'}}>
        {fillOf(grounds[i])}
        {i === 0 ? behind : null}
        {Says && <Says i={i} />}
        {kept.map(put)}
        <Fit box={box} of={box.w}>{things[i]}</Fit>
      </AbsoluteFill>
    );
  }
  if (way === 'push') {
    const p = ramp(f, a - 7, a + Math.min(7, room(j)), ease.inOut);
    const y = -p * H;
    return (
      <AbsoluteFill style={{overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${y}px)`}}>
          {fillOf(grounds[i])}
          {i === 0 ? behind : null}
          {!stay && <Fit box={box} of={box.w}>{things[i]}</Fit>}
        </div>
        {Says && <Says i={i} />}
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden', transform: `translateY(${H + y}px)`}}>
          {fillOf(grounds[j])}
          {/* the words stand still: the ground that comes up brings its own ink */}
          {Says && <div style={{position: 'absolute', inset: 0, transform: `translateY(${-H - y}px)`}}><Says i={j} /></div>}
        </div>
        {kept.map(put)}
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${H + y}px)`}}>
          <Fit box={box} of={box.w}>{things[j]}</Fit>
        </div>
      </AbsoluteFill>
    );
  }
  const e = spread(a);
  const turn = way === 'turn' ? ramp(f, a - 6, a + Math.min(7, room(j)), ease.inOut) : 0;
  const wide = Math.cos(Math.PI * turn);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {fillOf(grounds[i])}
      {i === 0 ? behind : null}
      {Says && <Says i={i} />}
      {e > 0 && edge && <AbsoluteFill style={{background: edge, clipPath: outline(e + 70)}} />}
      {e > 0 && (
        <AbsoluteFill style={{clipPath: e < R ? outline(e) : undefined}}>
          {fillOf(grounds[j])}
          {Says && <Says i={j} />}
        </AbsoluteFill>
      )}
      {kept.map(put)}
      {way === 'turn' && !stay ? (
        <div style={{position: 'absolute', inset: 0, transformOrigin: `${box.x + box.w / 2}px 0`, transform: `scaleX(${Math.max(0.012, Math.abs(wide))})`}}>
          <Fit box={box} of={box.w}>{things[wide > 0 ? i : j]}</Fit>
        </div>
      ) : (
        <>
          {!stay && f < a && <Fit box={box} of={box.w}>{things[i]}</Fit>}
          {landed(a, things[j])}
        </>
      )}
    </AbsoluteFill>
  );
};
