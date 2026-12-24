import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp01, ease, ramp} from '../motion';
import {between, type Box, clip, Fit, grown, kick, rect, Shot} from './shared';

// PRESS. The product's one real control, 60 to 80% of the frame high, already on its way down on frame 0. The change runs out of it
// across the whole frame, in the control's own outline.
// Takes over from: nothing (it opens a film), or any act that ends with a thing standing in `box`.
// Hands over: the last ground (or `under`) filling the frame, and the control small, standing in `to`: a dot, a key on a screen.

export type Control = React.FC<{down: number; pressed: number}>;

export const Press: React.FC<{
  /** The frame each press reaches the bottom. The first can be 4: then it is already moving on frame 0. */
  downs: readonly number[];
  /** When the control leaves for `to`. Leave it out and it stays. */
  go?: number;
  /** Drawn for a width of `box.w`. `down` is 0 up to 1 pressed, `pressed` how many presses are done. */
  Control: Control;
  box: Box;
  to?: Box;
  /** The corner of the control's outline, as a part of its width. The change has the same corner. */
  corner?: number;
  /** The ground before the first press and after each one: one more than `downs`. */
  grounds: readonly string[];
  /** Colours that run ahead of each change. */
  bands?: readonly string[];
  /** The picture the last press uncovers. It is what the next act opens on. */
  under?: React.ReactNode;
  /** [from, to]: when what you put under or over the control moves fast, so that it is shot with the shutter open. */
  fast?: readonly (readonly [number, number])[];
  /** Words, over the ground and under the control. */
  children?: React.ReactNode;
}> = (p) => {
  const go = p.go ?? 1e6;
  return (
    <Shot when={[...p.downs.map((d) => [d - 5, d + 24] as const), [go - 1, go + 19], ...(p.fast ?? [])]}>
      <Scene {...p} go={go} />
    </Shot>
  );
};

const REACH = 1960; // from a control anywhere in the frame to the furthest corner

const Scene: React.FC<React.ComponentProps<typeof Press> & {go: number}> = ({downs, go, Control, box, to = box, corner = 0.06, grounds, bands = [], under, children}) => {
  const f = useCurrentFrame();
  // down in five frames, held for two, and up again a little past where it was
  const down = downs.reduce((s, d) => Math.max(s, f < d ? ramp(f, d - 6, d, ease.inOut) : 1 - ramp(f, d + 3, d + 11, ease.out)), 0);
  const pressed = downs.filter((d) => f >= d).length;
  const hit = downs.reduce((s, d) => s + kick(f, d, 7), 0);
  const at = between(box, to, ramp(f, go, go + 18, ease.inOut));
  const gap = 105;
  return (
    <AbsoluteFill style={{background: grounds[0], overflow: 'hidden'}}>
      {downs.map((d, i) => {
        if (f < d - 1) return null;
        // it leaves the control fast and is across the frame before the next beat
        const run = (lead: number) => ramp(f, d - 1, d + 19, ease.sway) * (REACH + gap * bands.length) - lead * gap;
        const edge = (e: number) => clip(rect(grown(box, e), corner * box.w + e * 0.5));
        const last = i === downs.length - 1;
        return (
          <React.Fragment key={i}>
            {[...bands, grounds[i + 1]].map((c, k) => {
              const e = run(k);
              if (e <= 0) return null;
              return (
                <AbsoluteFill key={k} style={{background: c, clipPath: e < REACH ? edge(e) : undefined}}>
                  {last && k === bands.length ? under : null}
                </AbsoluteFill>
              );
            })}
          </React.Fragment>
        );
      })}
      {children}
      <Fit box={{...at, y: at.y + hit * clamp01(at.w / box.w)}} of={box.w}>
        <Control down={down} pressed={pressed} />
      </Fit>
    </AbsoluteFill>
  );
};
