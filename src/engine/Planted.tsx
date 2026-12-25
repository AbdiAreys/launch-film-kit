import React from 'react';
import {ease, ramp} from './motion';
import {baseOf, fontOf, type TypeStyle} from './type';
import {useWidths} from './measure';

// Words that belong to the place they are in (docs/native.md). They stand on something and come up out of it, so put them inside the
// world, under its camera and its shutter, never on a layer above the picture.

const gap = (s: TypeStyle) => s.size * (0.24 + (s.space ?? 0));

/** A line that stands on an edge at (x, y): a horizon, a shelf, a rule in the product. Each word rises out of the edge on its own frame
 * (`at`: one frame, or one for every word, such as the frames of a voice) and sinks back from `leave`. `floor(x)` moves the edge under a
 * word: a wave, a slope. */
export const Planted: React.FC<{f: number; text: string; style: TypeStyle; x: number; y: number; at: number | number[]; leave?: number; floor?: (x: number) => number; align?: 'left' | 'center'}> = ({f, text, style, x, y, at, leave = Infinity, floor, align = 'left'}) => {
  const words = text.split(' ');
  const track = (style.tracking ?? -0.02) * style.size;
  const widths = useWidths(words.map((w) => ({text: w, font: fontOf(style), spacing: track})));
  if (!widths) return null;
  const whole = widths.reduce((a, b) => a + b, 0) + gap(style) * (words.length - 1);
  let left = align === 'center' ? x - whole / 2 : x;
  const tall = style.size * 1.3;
  return (
    <>
      {words.map((w, i) => {
        const from = (Array.isArray(at) ? (at[i] ?? at[at.length - 1]) : at + 2 * i) - 2;
        const k = ramp(f, from, from + 13, ease.out) * (1 - ramp(f, leave + 2 * i, leave + 2 * i + 11, ease.inOut));
        const at0 = left;
        left += widths[i] + gap(style);
        if (k <= 0) return null;
        return (
          // the box ends at the edge: what has not come up yet is under it, and what hangs below a letter shows once it stands
          <div key={i} style={{position: 'absolute', left: at0 - style.size * 0.2, top: y - tall + (floor?.(at0 + widths[i] / 2) ?? 0), width: widths[i] + style.size * 0.4, height: tall, clipPath: `inset(-20% 0 ${-30 * ramp(k, 0.9, 1, ease.inOut)}% 0)`}}>
            <span style={{position: 'absolute', left: style.size * 0.2, bottom: 0, whiteSpace: 'pre', font: fontOf(style), lineHeight: 1, letterSpacing: track, color: style.color, transformOrigin: '0 100%', transform: `translateY(${((1 - k) * 1.15 + baseOf(style)) * style.size}px) rotate(${(1 - k) * 4}deg)`}}>{w}</span>
          </div>
        );
      })}
    </>
  );
};

/** Text in the product that changes where it stands: the old line rolls up and out, the new one rolls in. `k` goes from 0 to 1. */
export const Rolled: React.FC<{k: number; from: string; to: string}> = ({k, from, to}) =>
  k >= 1 ? <>{to}</> : k <= 0 ? <>{from}</> : (
    <span style={{position: 'relative', display: 'inline-block', whiteSpace: 'pre', clipPath: 'inset(0 -600px 0 -20px)'}}>
      <span style={{display: 'inline-block', transform: `translateY(${-108 * k}%)`}}>{from}</span>
      <span style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${108 * (1 - k)}%)`}}>{to}</span>
    </span>
  );
