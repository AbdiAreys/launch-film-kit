import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';

/** Motion blur for a flat scene, as a camera's open shutter makes it: the frame is the average of `samples` moments inside
 * it. The shutter opens on the frame and closes `open` of a frame later, before the next one starts, so a cut or a typed
 * letter cannot smear. Give `when` the stretches that move fast ([first, last], both included): every other frame is drawn
 * once and costs nothing. The scene must read its time from useCurrentFrame, and draw on an opaque ground.
 *
 *   <Shutter when={[[36, 50], [84, 104]]}><Scene /></Shutter>
 */
export const Shutter: React.FC<{when: readonly (readonly [number, number])[]; samples?: number; open?: number; children: React.ReactNode}> = ({when, samples = 24, open = 0.5, children}) => {
  const f = useCurrentFrame();
  if (!when.some(([a, b]) => f >= a && f <= b)) return <>{children}</>;
  return <AbsoluteFill><Mean from={0} count={samples} at={(i) => f + (open * (i + 0.5)) / samples}>{children}</Mean></AbsoluteFill>;
};

/** The average of `count` moments, half against half and each half the same way. One layer on another, 24 deep, rounds a flat colour a little darker each time,
 *  and where a moving thing's box ends that shows as an edge. In halves it is five roundings, not 24.
 *  `data-echo` says which copies are only blur: words.ts reads the first one and leaves out the rest. */
const Mean: React.FC<{from: number; count: number; at: (i: number) => number; children: React.ReactNode}> = ({from, count, at, children}) => {
  if (count === 1) return <Freeze frame={at(from)}>{children}</Freeze>;
  const under = Math.ceil(count / 2);
  return (
    <>
      <Mean from={from} count={under} at={at}>{children}</Mean>
      <AbsoluteFill data-echo style={{opacity: (count - under) / count}}>
        <Mean from={from + under} count={count - under} at={at}>{children}</Mean>
      </AbsoluteFill>
    </>
  );
};
