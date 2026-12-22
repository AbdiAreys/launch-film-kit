import React from 'react';
import {ease, ramp} from '../../src/engine/motion';
import {C, HAND, SAY} from './theme';

/** What somebody says, in one or two lines at the left. Each word rises into its line from below the edge of it, and the
 * lines leave upwards the same way. `from` and `to` are the first frame it moves and the first frame it is gone. */
export const Said: React.FC<{f: number; lines: string[]; from: number; to: number; x?: number; y: number; size?: number; color?: string; center?: boolean; weight?: number}> = ({
  f,
  lines,
  from,
  to,
  x = 110,
  y,
  size = 132,
  color = C.cream,
  center,
  weight = 700,
}) => {
  if (f < from || f >= to) return null;
  const lead = size * 1.02;
  let n = 0;
  return (
    <div style={{position: 'absolute', left: center ? 0 : x, top: y, width: center ? 1920 : undefined, textAlign: center ? 'center' : 'left', fontFamily: SAY, fontWeight: weight, fontSize: size, lineHeight: `${lead}px`, letterSpacing: '-0.035em', color, whiteSpace: 'nowrap'}}>
      {lines.map((line, i) => (
        <div key={i} style={{overflow: 'hidden', height: lead + size * 0.2, marginBottom: -size * 0.2, padding: `0 ${size * 0.06}px`, marginLeft: center ? 0 : -size * 0.06}}>
          {line.split(' ').map((w, j) => {
            const k = n++;
            const inn = ramp(f, from + k * 1.2, from + k * 1.2 + 9, ease.out);
            const out = ramp(f, to - 7 + i, to - 1 + i * 0.5, ease.leave);
            return (
              <span key={j} style={{display: 'inline-block', transform: `translateY(${(1 - inn) * lead * 1.25 - out * lead * 1.25}px)`, marginRight: '0.24em'}}>
                {w}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** A note written by hand on the storyboard: each line is wiped on at the pace of a quick pen, and off the same way. */
export const Note: React.FC<{f: number; lines: string[]; from: number; to: number; x: number; y: number; size?: number; color?: string}> = ({f, lines, from, to, x, y, size = 88, color = C.ink}) => {
  if (f < from || f >= to) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: HAND, fontSize: size, lineHeight: `${size * 0.94}px`, color, whiteSpace: 'nowrap'}}>
      {lines.map((line, i) => {
        const on = ramp(f, from + i * 6, from + i * 6 + 9, ease.inOut) * 112 - 6;
        const off = ramp(f, to - 8 + i * 1.5, to - 1, ease.inOut) * 112 - 6;
        return (
          <div key={i} style={{clipPath: `polygon(${off}% -20%, ${on}% -20%, ${on - 4}% 125%, ${off - 4}% 125%)`}}>
            {line}
          </div>
        );
      })}
    </div>
  );
};

/** Puts one colour in place of whatever a drawing was drawn in. Use it as style={{filter: 'url(#id)'}}. */
export const Ink: React.FC<{id: string; color: string}> = ({id, color}) => (
  <svg width="0" height="0" style={{position: 'absolute'}}>
    <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feFlood floodColor={color} />
      <feComposite in2="SourceAlpha" operator="in" />
    </filter>
  </svg>
);
