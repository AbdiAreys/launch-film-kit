import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, lerp, ramp} from '../motion';
import {fontFacts} from '../fonts';
import {useWidths} from '../measure';
import {fontOf, Line, type TypeStyle} from '../type';
import {morph, outline} from '../shapes';
import {started} from './Opens';
import {between, type Box, clip, Fit, FRAME, H, into, kick, middle, type Point, rect, Shot, W} from './shared';

// CLOSE. The last thing goes into the mark: the whole ground gives up its colour and runs together into the mark's outline, the name
// opens beside it, then the line and the address. On the last chord the mark is hit once more, and the change goes out over the
// ground and lights what the film left on it.
// Takes over from: any act that ends with a thing standing in `from` on one plain ground (`colour`).
// Hands over: nothing. It is the end.

export const Close: React.FC<{
  /** The last thing, drawn for a width of `from.w`. It goes into the mark. */
  thing?: React.ReactNode;
  from: Box;
  /** The colour of the ground it stands on: the mark is made of it. */
  colour: string;
  /** The mark: its outside line in a box of 1 by 1, and what is drawn on it, for a box of 100 by 100. */
  mark: {outline: readonly Point[]; Inside?: React.FC};
  ground: string;
  /** What the ground keeps of the film, quiet, and the same thing lit. */
  Trace?: React.FC<{lit: boolean}>;
  name: string;
  line: string;
  address: string;
  styles: {name: TypeStyle; line: TypeStyle; address: TypeStyle};
  /** How tall the mark is beside the name, as a part of the size of the name. */
  size?: number;
  turn: number;
  named: number;
  lined: number;
  addressed: number;
  again?: number;
}> = (p) => (
  <Shot when={[[p.turn - 1, p.turn + 24], [p.named - 1, p.named + 26], [(p.again ?? 1e6) - 1, (p.again ?? 1e6) + 26]]}>
    <Scene {...p} />
  </Shot>
);

const Scene: React.FC<React.ComponentProps<typeof Close>> = ({thing, from, colour, mark, ground, Trace, name, line, address, styles, size = 1.12, turn, named, lined, addressed, again = 1e6}) => {
  const f = useCurrentFrame();
  const chars = [...name];
  const track = (styles.name.tracking ?? -0.02) * styles.name.size;
  // where each letter stands in the finished word, kerning and all
  const m = useWidths(chars.map((_, i) => ({text: chars.slice(0, i + 1).join(''), font: fontOf(styles.name), spacing: track})));
  if (!m) return null;
  const word = m[m.length - 1];
  const gap = styles.name.size * 0.3;
  const k = Math.min(1, 1560 / (word + gap + styles.name.size * size)); // a long name is set smaller, never cut
  const s = styles.name.size * k;
  const side = s * size;
  const left = (W - (side + gap * k + word * k)) / 2;
  const base = 560;
  const box: Box = {x: left, y: base - s * 0.36 - side / 2, w: side, h: side};
  const x0 = left + side + gap * k;

  const shape = started(into(mark.outline, box));
  const field = morph(started(rect(FRAME)), shape, (u) => {
    const late = 4 * (1 - Math.abs(2 * u - 1));
    return ramp(f, turn + late, turn + late + 17, ease.inOut);
  });
  const small = ramp(f, turn, turn + 18, ease.inOut);
  const [cx, cy] = middle(box);
  const hit = 1 - 0.09 * kick(f, again) - 0.05 * kick(f, turn + 21);
  const wave = f < again ? 0 : ramp(f, again, again + 24, ease.sway) * 2100;
  const ring = (e: number) => outline(shape.map(([x, y]): Point => {
    const d = Math.hypot(x - cx, y - cy) || 1;
    return [cx + ((x - cx) * (d + e)) / d, cy + ((y - cy) * (d + e)) / d];
  }));
  return (
    <AbsoluteFill style={{background: ground, overflow: 'hidden'}}>
      {Trace && <Trace lit={false} />}
      {Trace && wave > 0 && f < again + 24 && (
        <AbsoluteFill style={{clipPath: `path(evenodd, "${ring(wave)}${ring(Math.max(0, wave - 420))}")`}}>
          <Trace lit />
        </AbsoluteFill>
      )}
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${cx}px ${cy}px`, transform: `scale(${hit})`}}>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <path d={outline(field)} fill={colour} />
        </svg>
        {thing && small < 1 && (
          <AbsoluteFill style={{clipPath: clip(field)}}>
            <Fit box={between(from, {x: cx - 2, y: cy - (2 * from.h) / from.w, w: 4, h: (4 * from.h) / from.w}, small)} of={from.w}>{thing}</Fit>
          </AbsoluteFill>
        )}
        {mark.Inside && f > turn + 12 && (
          <svg viewBox="0 0 100 100" style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, overflow: 'visible'}}>
            <g transform={`translate(50 50) scale(${ramp(f, turn + 12, turn + 24, ease.arrive)}) translate(-50 -50)`}><mark.Inside /></g>
          </svg>
        )}
      </div>
      {/* each letter comes out of the side the mark is on, in the room it will keep */}
      <div data-word={name} style={{position: 'absolute', left: x0, top: 0}}>
        {chars.map((c, i) => {
          const p = ramp(f, named + i * 1.4, named + i * 1.4 + 12, ease.out);
          if (p <= 0 || c === ' ') return null;
          const [a, b] = [(i ? m[i - 1] : 0) * k, m[i] * k];
          return (
            <div key={i} style={{position: 'absolute', left: a - s * 0.06, top: base - s * 1.1, width: b - a + s * 0.12, height: s * 1.5, overflow: p < 1 ? 'hidden' : undefined}}>
              <span style={{position: 'absolute', left: s * 0.06, top: s * (0.1 + (fontFacts(styles.name.family)?.base ?? 0.1)), font: fontOf({...styles.name, size: s}), lineHeight: `${s}px`, color: styles.name.color, whiteSpace: 'pre', transform: `translateX(${lerp(-1.15, 0, p) * (b - a + s * 0.12)}px)`}}>{c}</span>
            </div>
          );
        })}
      </div>
      <Line words={line.split(' ')} at={lined} stagger={2} style={styles.line} x={W / 2} y={base + 190} enter={{how: 'mask'}} />
      <Line words={[address]} at={addressed} style={styles.address} x={W / 2} y={H - 110} enter={{how: 'mask'}} />
    </AbsoluteFill>
  );
};
