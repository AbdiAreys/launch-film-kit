import React from 'react';
import {staticFile} from 'remotion';
import {Paint, Txt, useSkin} from '../../../src/engine/app/core';
import {cl, land, part} from '../../../src/engine/app/skin';
import {fill, Found, onPicture, pad, toned, usePictures} from '../../../src/engine/picture';
import {CALLS, drawSong, SONG} from '../product';
import {F, SONG_NIGHT, SONG_RED, WOOD_NIGHT} from '../theme';
import {T} from '../timing';

const WOOD = staticFile('churr/photos/wood.jpg');
export const LINE = 'Something is singing.';
/** How many frames of sound the whole width of the frame holds, here and at the start of the next shot. */
export const SPAN = 120;
const CELL = 24;
/** The gaps between the trunks, in the picture at rest: the first half of the line ends at one, the second begins at the other. */
const GAPS = [958, 1108] as const;

/** The wood at night. The caller is boxed among the trees and its voice is written in the mist beside it; then the trees themselves are read, stretch into columns and come out as sound. */
export const Wood: React.FC<{f: number}> = ({f}) => {
  const k = useSkin();
  const pics = usePictures([WOOD, SONG]);
  if (!pics) return null;
  const [wood, song] = pics;
  const e = T.wood.events;
  // the camera walks in: words, box and trees all move with the picture
  const zoom = 1.03 + 0.26 * (f / 120) ** 1.15;
  const read = part(f, e.read, e.read + 40);
  const front = -260 + (1920 + 900) * read;
  const calls = CALLS.filter((c) => c.name === 'whip' && c.from <= f && c.from < 120);
  const now = calls[calls.length - 1];
  const gone = 1 - part(f, e.read, e.read + 9);
  return (
    <>
      <Paint
        draw={(g) => {
          const night = toned(wood, WOOD_NIGHT);
          const full = pad('wood-night', 1920, 1080);
          fill(full, night, 0, 0, 1920, 1080, 0.52, 0.46, zoom);
          // the words stand in the mist: whatever is darker than the mist is nearer than they are
          const p = part(f, e.line, e.line + 26);
          if (p > 0 && gone > 0) {
            const words = pad('wood-words', 1920, 1080);
            words.font = `500 ${74 * zoom}px ${F.voice}`;
            words.letterSpacing = '-1.6px';
            words.fillStyle = '#f2fdf7';
            // the two halves stand in the two gaps between the trunks
            const split = LINE.lastIndexOf(' ') + 1;
            [LINE.slice(0, split), LINE.slice(split)].forEach((part2, side) => {
              const [gx, gy] = onPicture(wood, GAPS[side], 604, 0.52, 0.46, zoom);
              let x = side ? gx : gx - words.measureText(part2.trimEnd()).width;
              [...part2].forEach((ch, i) => {
                const n = e.line + (i + side * split) * 0.9;
                const q = land(f, n, n + 12);
                words.globalAlpha = q * gone;
                words.fillText(ch, x, gy + 10 * (1 - q));
                x += words.measureText(ch).width;
              });
            });
            words.globalAlpha = 1;
            words.globalCompositeOperation = 'destination-in';
            fill(words, toned(wood, [[0, '#ffffff', 0.12], [0.26, '#ffffff', 0.2], [0.5, '#ffffff', 0.96], [1, '#ffffff', 1]]), 0, 0, 1920, 1080, 0.52, 0.46, zoom);
            full.shadowColor = 'rgba(190,240,220,.5)';
            full.shadowBlur = 26;
            full.drawImage(words.canvas, 0, 0);
            full.shadowBlur = 0;
          }
          if (read <= 0) return void g.drawImage(full.canvas, 0, 0);
          const heard = pad('wood-song', 1920, 1080);
          heard.fillStyle = k.ground;
          heard.fillRect(0, 0, 1920, 1080);
          drawSong(heard, song, SONG_NIGHT, f - SPAN, f, 0, 0, 1920, 1080);
          const small = pad('wood-song-small', 1920 / CELL, 1080 / CELL);
          small.drawImage(heard.canvas, 0, 0, 1920 / CELL, 1080 / CELL);
          for (let x = 0; x < 1920; x += CELL) {
            const behind = front - x;
            if (behind <= 0) {
              g.drawImage(full.canvas, x, 0, CELL, 1080, x, 0, CELL, 1080);
              continue;
            }
            // a column of the wood is pulled out until it has no detail left from top to bottom
            const pull = cl(behind / 330);
            const high = 1080 * (1 - pull) ** 2.4 + 2;
            g.globalAlpha = 1;
            g.drawImage(full.canvas, x, 560 - (560 / 1080) * high, CELL, high, x, 0, CELL, 1080);
            for (let y = 0; y < 1080; y += CELL) {
              const own = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
              const q = (behind - 300 - own * 260) / 150;
              if (q <= 0) continue;
              if (q < 1) {
                g.imageSmoothingEnabled = false;
                g.globalAlpha = cl(q * 2.4);
                g.drawImage(small.canvas, x / CELL, y / CELL, 1, 1, x, y, CELL, CELL);
                g.imageSmoothingEnabled = true;
              } else {
                g.globalAlpha = 1;
                g.drawImage(heard.canvas, x, y, CELL, CELL, x, y, CELL, CELL);
              }
            }
            g.globalAlpha = 1;
          }
        }}
      />
      {gone > 0 && now && <Caller at={onPicture(wood, 1330, 300, 0.52, 0.46, zoom)} f={f} from={now.from} to={now.to} o={gone} song={song} n={calls.length} />}
    </>
  );
};

const Caller: React.FC<{at: readonly [number, number]; f: number; from: number; to: number; o: number; song: HTMLImageElement; n: number}> = ({at: [cx, cy], f, from, to, o, song, n}) => {
  const k = useSkin();
  const tight = [150, 118, 96, 84][Math.min(3, n - 1)];
  const last = n > 1 ? [150, 118, 96, 84][Math.min(3, n - 2)] : 210;
  const s = last + (tight - last) * land(f, from, from + 9);
  const wide = 300;
  return (
    <div style={{opacity: o}}>
      <Found x={cx - s / 2} y={cy - s / 2} w={s} h={s} p={part(f, 3, 9)} c={k.accent} arm={20} thick={2.4} />
      <Paint
        draw={(g) => {
          // the call is written as it is heard
          const until = Math.min(f + 1, to + 1);
          const w = ((until - from) / 24) * wide;
          if (w <= 0) return;
          g.globalAlpha = 1 - part(f, to + 4, to + 9);
          drawSong(g, song, SONG_RED, from, until, cx + s / 2 + 26, cy - 118, w, 200, 0.36, 0.72);
          g.fillStyle = k.accent;
          if (f <= to) g.fillRect(cx + s / 2 + 26 + w, cy - 100, 2, 170);
        }}
      />
      <Txt x={cx - s / 2} y={cy + s / 2 + 34} s={21} kind="detail" c={k.accent} o={part(f, 6, 10)}>{`${['34', '58', '81', '97'][Math.min(3, n - 1)]}%  ${n < 4 ? 'a bird, probably' : 'whip-poor-will'}`}</Txt>
    </div>
  );
};
