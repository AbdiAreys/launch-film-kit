import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import type {Timing} from './grid';

/** The edit: every shot of the timing, hard cut to hard cut. A shot's component reads useCurrentFrame() from 0. A shot
 * without a component yet shows its name, so a film plays end to end from its first day. */
export const Cuts: React.FC<{timing: Timing; shots: Record<string, React.FC>}> = ({timing, shots}) => (
  <>
    {Object.entries(timing.shots).map(([id, s]) => {
      const Shot = shots[id];
      return (
        <Sequence key={id} name={id} from={s.from} durationInFrames={s.to - s.from}>
          {Shot ? (
            <Shot />
          ) : (
            <AbsoluteFill style={{background: '#ddd', alignItems: 'center', justifyContent: 'center', font: '600 96px Arial, sans-serif', color: '#999'}}>{id}</AbsoluteFill>
          )}
        </Sequence>
      );
    })}
  </>
);
