// A sentence that arrives word by word from a mask, mixing plain words with departure-board slots that turn to their next choice and light up in the accent.
// Needs the frame, its arrival and turn frames, its choices per slot, keyed places for the sentence's middle, and optional light and exit frames.

import React from 'react';
import {Icon, Txt, useSkin, wide} from './core';
import {go, keyed, land} from './skin';

export type Bit = string | readonly {text: string; icon?: string}[];
type Choice = {text: string; icon?: string};

const REEL_KEYS = [[-2, 0], [-1, 0.14], [0, 0.52], [1, 0.93], [2, 1.02], [3, 1.03], [6, 1]] as const;
const EDGE = 1.4;
const MASK = 'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)';

const colour = (a: string, b: string, t: number) =>
  t <= 0 ? a : t >= 1 ? b : `color-mix(in oklab, ${b} ${(t * 100).toFixed(1)}%, ${a})`;

/** A sentence of plain words and turning slots, centred on keyed places in the frame. */
export const Slots: React.FC<{
  f: number;
  /** Frame from which the words arrive, 2 frames apart. */
  from: number;
  bits: readonly Bit[];
  /** Frames at which every slot turns to its next choice. */
  turns: readonly number[];
  size?: number;
  /** Keyed [frame, middle x, middle y, scale]. */
  places: readonly (readonly [number, number, number, number])[];
  /** Frame from which the slots fill with the accent over 5 frames. */
  lit?: number;
  /** Frame from which the sentence fades out over 7 frames. */
  out?: number;
}> = ({f, from, bits, turns, size = 100, places, lit, out}) => {
  const k = useSkin();
  const fam = k.title ?? k.voice;
  const weight = k.titleWeight ?? 500;
  const plainWeight = Math.min(400, weight);
  const track = -0.03;
  const boxH = size * 1.24;
  const pad = size * 0.32;
  const iconSq = size * 0.72;
  const iconGap = size * 0.2;
  const iconSize = size * 0.42;
  const corner = size * 0.2;
  const iconCorner = size * 0.15;
  const gap = size * 0.28;
  const base = boxH / 2 + size * 0.35;
  const rise = size * 0.6;
  const litP = lit === undefined ? 0 : land(f, lit, lit + 5);
  const slotBg = colour(k.raised, k.accent, litP);
  const slotInk = colour(k.ink, k.onAccent, litP);
  const gone = out === undefined ? 0 : go(f, out, out + 7);
  if (gone >= 1) return null;

  const at = (i: number) => keyed(f, places.map((p) => [p[0], p[i]] as const));
  const [cx, cy, scale] = [at(1), at(2), at(3)];

  const wordW = (c: Choice) => wide(c.text, size, fam, weight, track);
  const slotW = (c: Choice) => pad * 2 + wordW(c) + (c.icon ? iconSq + iconGap : 0);

  const item = (c: Choice, y: number, blur: number, key: string) => {
    const tw = wordW(c);
    const wx = pad + (c.icon ? iconSq + iconGap : 0);
    const top = (boxH - iconSq) / 2;
    return (
      <div key={key} style={{position: 'absolute', left: 0, top: y, width: '100%', height: boxH, filter: blur > 0.05 ? `blur(${blur}px)` : undefined}}>
        {c.icon && (
          <>
            <div style={{position: 'absolute', left: pad, top, width: iconSq, height: iconSq, borderRadius: iconCorner, background: k.panel, boxShadow: `inset 0 0 0 ${EDGE}px ${k.line}`}} />
            <Icon n={c.icon} s={iconSize} c={k.ink} x={pad + (iconSq - iconSize) / 2} y={top + (iconSq - iconSize) / 2} />
          </>
        )}
        <Txt x={wx} y={base} s={size} kind="title" c={slotInk} room={tw}>
          {c.text}
        </Txt>
      </div>
    );
  };

  let slotNo = 0;
  const cells = bits.map((bit, i) => {
    const t = land(f, from + i * 2, from + i * 2 + 7);
    const lift = (1 - t) * rise;
    const clip = `inset(0 0 ${(1 - t) * (boxH - rise)}px 0)`;

    if (typeof bit === 'string') {
      const w = wide(bit, size, fam, plainWeight, track);
      return (
        <div key={i} style={{position: 'relative', flex: 'none', width: w, height: boxH, overflow: 'hidden', clipPath: clip}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: boxH, transform: `translateY(${lift}px)`}}>
            <Txt x={0} y={base} s={size} kind="title" w={plainWeight} c={k.soft}>
              {bit}
            </Txt>
          </div>
        </div>
      );
    }

    const choices: readonly Choice[] = bit;
    const n = choices.length;
    const local = turns.map((turn) => turn + slotNo).slice().sort((a, b) => a - b);
    slotNo++;
    let active = -1;
    for (let j = 0; j < local.length; j++) if (f >= local[j] - 2 && f < local[j] + 6) active = j;
    const done = local.filter((turn) => f >= turn + 6).length;
    const now = done % n;
    const oldC = active >= 0 ? choices[active % n] : choices[now];
    const newC = active >= 0 ? choices[(active + 1) % n] : choices[now];
    const p = active >= 0 ? keyed(f - local[active], REEL_KEYS) : 1;
    const width = active >= 0 ? slotW(oldC) + (slotW(newC) - slotW(oldC)) * p : slotW(choices[now]);
    const speed = active >= 0 ? Math.abs(keyed(f - local[active] + 0.5, REEL_KEYS) - keyed(f - local[active] - 0.5, REEL_KEYS)) : 0;
    const blur = Math.min(7, speed * boxH * 0.5);

    return (
      <div key={i} style={{position: 'relative', flex: 'none', width, height: boxH, overflow: 'hidden', clipPath: clip}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: boxH, transform: `translateY(${lift}px)`}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: boxH, borderRadius: corner, background: slotBg, boxShadow: `inset 0 0 0 ${EDGE}px ${k.line}`, overflow: 'hidden'}}>
            <div style={{position: 'absolute', inset: 0, maskImage: MASK, WebkitMaskImage: MASK}}>
              {active >= 0 ? (
                <>
                  {item(oldC, -p * boxH, blur, 'old')}
                  {item(newC, (1 - p) * boxH, blur, 'new')}
                </>
              ) : (
                item(choices[now], 0, 0, 'now')
              )}
            </div>
          </div>
        </div>
      </div>
    );
  });

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', opacity: 1 - gone}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, transform: `translate(${cx}px, ${cy}px) scale(${scale})`, transformOrigin: '0 0'}}>
        <div style={{position: 'absolute', left: 0, top: 0, display: 'flex', alignItems: 'flex-start', gap, width: 'max-content', transform: 'translate(-50%, -50%)'}}>{cells}</div>
      </div>
    </div>
  );
};
