import React from 'react';
import {AbsoluteFill, Img, staticFile, useVideoConfig} from 'remotion';
import type {PhotoFile} from './assets';
import type {FlashTiming} from './grid';
import {grid, ramp} from './motion';

/** What a flash shows, and where the thing that matters stands in it: the sun in the picture of a sunrise. `cx`, `cy` and `r` are shares of the picture (r: of its width), read off the
 * grid that `npm run photos -- look <name>` lays over it. */
export type Seen = {photo: PhotoFile | null; cx: number; cy: number; r: number};

/** An old picture for about half a second, on a word that means something else too (docs/pictures/flashes.md). It opens out of a round thing of the product's own (x, y, r, in pixels of the
 * frame), lies so that its own sun, wheel or globe is exactly that thing, stands still, and closes back onto it.
 *
 *   <Flash t={t} on={TIMING.flashes[0]} x={787} y={270} r={180} show={[{photo: photo('dawn'), cx: 0.41, cy: 0.25, r: 0.085}]} />
 *   ...then whatever stays: the word, in the place it had, and the product's thing on top of its picture.
 *
 * With more than one picture in `show` they are changed in place, and the last one stays longest. */
export const Flash: React.FC<{t: number; on: FlashTiming; x: number; y: number; r: number; show: readonly Seen[]; open?: number; back?: string}> = ({t, on, x, y, r, show, open = 3, back = '#000'}) => {
  const {width: W, height: H} = useVideoConfig();
  if (t < on.from || t >= on.to || !show.length) return null;
  // the last one gets twice the time of the others
  const each = (on.to - on.from) / (show.length + (show.length > 1 ? 1 : 0));
  const {photo, cx, cy, r: own} = show[Math.min(show.length - 1, Math.floor((grid(t) - on.from) / each))];
  if (!photo?.width || !photo.height) return null;
  const w = r / own;
  const h = (w * photo.height) / photo.width;
  const p = Math.min(ramp(t, on.from - 1, on.from + open, (u) => u ** 0.8), 1 - ramp(t, on.to - open, on.to, (u) => u ** 1.6));
  // it grows by the same factor in every frame, or the first one would already cover the picture and nobody would see it open
  const far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 2;
  const hole = r * (far / r) ** p;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: back, clipPath: p < 1 ? `circle(${hole}px at ${x}px ${y}px)` : undefined}}>
      <Img src={staticFile(photo.file)} style={{position: 'absolute', left: x - cx * w, top: y - cy * h, width: w, height: h, maxWidth: 'none'}} />
    </AbsoluteFill>
  );
};
