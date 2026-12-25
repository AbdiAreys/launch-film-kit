import React from 'react';
import {AbsoluteFill} from 'remotion';

/** One sketch device: its id and the component that draws the single 1920 x 1080 frame. */
export type Sketch = {id: string; component: React.FC};
/** One board of a brand exploration (docs/start.md): `A-key`, `A-screen` or `A-move`. With `frames` it moves, at 30 a second. */
export type Board = {id: string; component: React.FC; frames?: number};

const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

/** A sketch still with the bottom band (large enough to read on a four-across contact sheet) naming the device and its sentence, or its strike reason in red, and a red
 * diagonal line across a struck sketch. Square corners throughout. */
export const SketchFrame: React.FC<{Still: React.FC; label: string; struck: string}> = ({Still, label, struck}) => {
  const bandText = struck ? `${label.split(/\s{2,}/)[0]}${label ? '  ' : ''}struck: ${struck}` : label;
  return (
    <AbsoluteFill style={{width: 1920, height: 1080, backgroundColor: '#ffffff', overflow: 'hidden', borderRadius: 0}}>
      <AbsoluteFill style={{width: 1920, height: 1080}}>
        <Still />
      </AbsoluteFill>
      {label || struck ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 80,
            padding: '0 24px',
            boxSizing: 'border-box',
            backgroundColor: 'rgba(17, 17, 17, 0.88)',
            color: struck ? '#ff8a7a' : '#ffffff',
            fontFamily: SANS,
            fontSize: 38,
            lineHeight: '80px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            borderRadius: 0,
          }}
        >
          {bandText}
        </div>
      ) : null}
      {struck ? (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none'}}
        >
          <line x1={0} y1={0} x2={1920} y2={1080} stroke="#e0301e" strokeWidth={10} strokeLinecap="square" />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};
