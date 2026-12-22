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
  return (
    <AbsoluteFill>
      {Array.from({length: samples}, (_, i) => (
        // each layer covers 1/(i+1) of what is under it, so all of them end up with an equal share
        <AbsoluteFill key={i} style={{opacity: 1 / (i + 1)}}>
          <Freeze frame={f + (open * (i + 0.5)) / samples}>{children}</Freeze>
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};
