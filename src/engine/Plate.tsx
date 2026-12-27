import React from 'react';
import {Img, staticFile} from 'remotion';
import type {PhotoFile} from './assets';

/** One ring of a plate. `from` and `to` are radii as shares of the picture's width; without `from` it is a whole disc, as on a real paper wheel.
 * `turn` in degrees, `size` 1 at rest, `lift` in pixels is the height of the paper above what lies under it, `show` 0..1. */
export type Ring = {to: number; from?: number; turn?: number; size?: number; lift?: number; show?: number};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** An old picture taken apart: discs and rings cut from it, each with its own turn, on one centre. (`cx`, `cy`) is that centre in the picture, 0..1;
 * (`x`, `y`) is where it stands in the frame, and `w` the width of the whole picture there. Rings are drawn in order, the largest first.
 *
 *   <Plate photo={photo('wheel')} cx={0.503} cy={0.497} x={960} y={540} w={1500} rings={[{to: 0.46, turn: a}, {to: 0.3, turn: -b, lift: 6}]} />
 *
 * Without `rings` the picture stays whole and `turn` turns it. `ink` prints it in two colours, dark and light (#rrggbb), and keeps its line. */
export const Plate: React.FC<{
  photo: PhotoFile | null; cx?: number; cy?: number; x: number; y: number; w: number; rings?: readonly Ring[]; turn?: number; ink?: readonly [string, string];
}> = ({photo, cx = 0.5, cy = 0.5, x, y, w, rings, turn = 0, ink}) => {
  if (!photo?.width || !photo.height) return null;
  const h = (w * photo.height) / photo.width;
  const id = ink && `ink${ink.join('').replaceAll('#', '')}`;
  const [dark, light] = ink ? ink.map(rgb) : [[], []];
  const all: readonly Ring[] = rings ?? [{to: Infinity, turn}];
  return (
    <div style={{position: 'absolute', left: x - cx * w, top: y - cy * h, width: w, height: h}}>
      {ink && (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={`${'0.3 0.59 0.11 0 0 '.repeat(3)}0 0 0 1 0`} />
            <feComponentTransfer>
              <feFuncR type="table" tableValues={`${dark[0]} ${light[0]}`} />
              <feFuncG type="table" tableValues={`${dark[1]} ${light[1]}`} />
              <feFuncB type="table" tableValues={`${dark[2]} ${light[2]}`} />
            </feComponentTransfer>
          </filter>
        </svg>
      )}
      {all.map(({to, from = 0, turn: own = 0, size = 1, lift = 0, show = 1}, i) => {
        const at = `circle at ${cx * w}px ${cy * h}px`;
        const edge = 0.6 / Math.max(size, 0.01); // about one pixel of soft edge, at any size
        const cut = Number.isFinite(to)
          ? `radial-gradient(${at}, ${from ? `transparent ${from * w - edge}px, #000 ${from * w + edge}px, ` : ''}#000 ${to * w - edge}px, transparent ${to * w + edge}px)`
          : undefined;
        return (
          // the shadow is outside the turn, so that it falls the same way however far the ring has gone
          <div key={i} style={{position: 'absolute', inset: 0, opacity: show, filter: lift ? `drop-shadow(0 ${lift}px ${2 * lift}px rgba(0,0,0,0.6))` : undefined}}>
            <div style={{position: 'absolute', inset: 0, transformOrigin: `${cx * 100}% ${cy * 100}%`, transform: `rotate(${own}deg) scale(${size})`}}>
              <Img src={staticFile(photo.file)} style={{position: 'absolute', width: '100%', height: '100%', maxWidth: 'none', maskImage: cut, WebkitMaskImage: cut, filter: id && `url(#${id})`}} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
