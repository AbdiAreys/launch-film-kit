import React from 'react';
import {Paint, Txt, useSkin, wide} from '../../../src/engine/app/core';
import {land, part} from '../../../src/engine/app/skin';
import {usePictures} from '../../../src/engine/picture';
import {CALLS, drawSong, Mark, NAME, SONG} from '../product';
import {SONG_INK, SONG_INK_RED} from '../theme';
import {T} from '../timing';
import {HIGH} from './Dawn';

export const LAST = 'Know who sang.';
const S = T.end.from;
const call = CALLS.filter((c) => c.name === 'whip').pop()!;

/** Up in the mist. The last songs leave, the name is there, and one more bird writes the mark beside it. */
export const End: React.FC<{f: number}> = ({f}) => {
  const k = useSkin();
  const pics = usePictures([SONG]);
  if (!pics) return null;
  const e = T.end.events;
  const size = 168;
  const w = wide(NAME, size, k.voice, 500, -0.045);
  const m = 150;
  const gap = 34;
  // the name moves over to make room for who it is named after
  const room = land(f, e.call - 7, e.call + 7, 4);
  const x = 960 - w / 2 + ((m + gap) / 2) * room;
  const y = 590;
  const mx = 960 - (w + m + gap) / 2;
  const written = part(f, e.call, e.call + (call.to - call.from));
  const set = land(f, e.mark, e.mark + 9);
  return (
    <div style={{position: 'absolute', inset: 0, background: k.ground}}>
      <Paint
        draw={(g) => {
          const abs = S + f;
          const drop = HIGH.y + HIGH.up + 90 * land(f, 0, 30, 2);
          g.globalAlpha = 1 - part(f, 6, 40);
          drawSong(g, pics[0], SONG_INK, abs - HIGH.span, abs, 0, drop, 1920, HIGH.h, 0.42, 0.98);
          g.globalAlpha = 1;
          if (written > 0 && set < 1) {
            const span = call.to - call.from;
            g.globalAlpha = 1 - set;
            const s = 1 - 0.12 * set;
            const [bw, bh] = [m * 1.12 * s, m * 1.02 * s];
            drawSong(g, pics[0], SONG_INK_RED, call.from, call.from + span * written, mx + (m - bw) / 2, y - 60 - bh / 2, bw * written, bh, call.low - 0.02, call.high + 0.02);
          }
        }}
      />
      {[...NAME].map((ch, i) => {
        const p = land(f, e.name + i * 2.4, e.name + i * 2.4 + 14);
        return <Txt key={i} x={x + wide(NAME.slice(0, i), size, k.voice, 500, -0.045) + (i ? -0.045 * size : 0)} y={y + 26 * (1 - p)} s={size} w={500} track={-0.045} o={p}>{ch}</Txt>;
      })}
      {set > 0 && <div style={{opacity: Math.min(1, set * 1.5)}}><Mark x={mx} y={y - 60 - m / 2} s={m} c={k.accent} p={0.4 + 0.6 * set} /></div>}
      {[...LAST].map((ch, i) => {
        const p = land(f, e.line + i * 0.8, e.line + i * 0.8 + 11);
        const all = wide(LAST, 44, k.voice, 500, -0.02);
        return <Txt key={i} x={960 - all / 2 + wide(LAST.slice(0, i), 44, k.voice, 500, -0.02)} y={y + 110 + 10 * (1 - p)} s={44} track={0} c={k.soft} o={p}>{ch}</Txt>;
      })}
    </div>
  );
};
