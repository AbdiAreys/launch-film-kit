import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';

// set by `npm run render -- <film> --light` (tools/cli/remotion.mjs)
declare const LAUNCH_LIGHT: boolean | undefined;
const LIGHT = typeof LAUNCH_LIGHT !== 'undefined' && LAUNCH_LIGHT;

const Average: React.FC<{at: readonly number[]; children: React.ReactNode}> = ({at, children}) => {
  if (at.length === 1) return <Freeze frame={at[0]}>{children}</Freeze>;
  const half = at.length / 2;
  // Halves of halves. Laying 24 thin layers over each other rounds each one to a whole step of 255, and a flat pale ground
  // came out four steps darker than the frame before. Two halves add up to exactly what they were.
  return (
    <>
      <Average at={at.slice(0, half)}>{children}</Average>
      <AbsoluteFill style={{opacity: 0.5}}>
        <Average at={at.slice(half)}>{children}</Average>
      </AbsoluteFill>
    </>
  );
};

/** Motion blur for a flat scene, as a camera's open shutter makes it: the frame is the average of `samples` moments inside
 * it. The shutter opens on the frame and closes `open` of a frame later, before the next one starts, so a cut or a typed
 * letter cannot smear. Give `when` the stretches that move fast ([first, last], both included): every other frame is drawn
 * once and costs nothing. The scene must read its time from useCurrentFrame inside `children`: a value worked out above
 * the shutter is the same in every sample, and nothing blurs. It must draw on an opaque ground. `samples` is rounded up to a power of two;
 * a light render takes a quarter of them.
 *
 *   <Shutter when={[[36, 50], [84, 104]]}><Scene /></Shutter>
 */
export const Shutter: React.FC<{when: readonly (readonly [number, number])[]; samples?: number; open?: number; children: React.ReactNode}> = ({when, samples = 32, open = 0.5, children}) => {
  const f = useCurrentFrame();
  if (!when.some(([a, b]) => f >= a && f <= b)) return <>{children}</>;
  const n = 2 ** Math.ceil(Math.log2(Math.max(2, LIGHT ? samples / 4 : samples)));
  return (
    <AbsoluteFill>
      <Average at={Array.from({length: n}, (_, i) => f + (open * (i + 0.5)) / n)}>{children}</Average>
    </AbsoluteFill>
  );
};
