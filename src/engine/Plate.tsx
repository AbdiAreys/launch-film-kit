import React from 'react';
import {Img, staticFile} from 'remotion';
import type {PhotoFile} from './assets';

/** One ring of a plate. `from` and `to` are radii as shares of the picture's width; without `from` it is a whole disc, as on a real paper wheel.
 * `turn` in degrees, `size` 1 at rest, `lift` in pixels is the height of the paper above what lies under it, `show` 0..1. */
export type Ring = {to: number; from?: number; turn?: number; size?: number; lift?: number; show?: number};

/** One part of a plate that is not round, cut out along its own line: an arm, a gate, a key, a strip of a chart. `cut` is that line as corners in the picture, 0..1 (as many as the
 * curve needs), and `at` the point it hangs on, its middle if you leave it out. `turn` in degrees, `dx` and `dy` in pixels of the frame. Where it was is a hole, with whatever you drew under the plate in it. */
export type Piece = {cut: readonly (readonly [number, number])[]; at?: readonly [number, number]; turn?: number; dx?: number; dy?: number; size?: number; lift?: number; show?: number};
/** A part in its place leaves no seam: it is not cut at all until it moves. */
const rests = ({turn, dx, dy, size = 1, lift, show = 1}: Piece) => !turn && !dx && !dy && !lift && size === 1 && show === 1;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** An old picture taken apart: discs and rings cut from it, each with its own turn, on one centre. (`cx`, `cy`) is that centre in the picture, 0..1;
 * (`x`, `y`) is where it stands in the frame, and `w` the width of the whole picture there. Rings are drawn in order, the largest first.
 *
 *   <Plate photo={photo('wheel')} cx={0.503} cy={0.497} x={960} y={540} w={1500} rings={[{to: 0.46, turn: a}, {to: 0.3, turn: -b, lift: 6}]} />
 *
 *   <Plate photo={photo('semaphore')} x={960} y={540} w={1500} pieces={[{cut: [[0.41, 0.2], [0.72, 0.22], [0.72, 0.27], [0.41, 0.26]], at: [0.42, 0.23], turn: -40 * p, lift: 6}]} />
 *
 * Without `rings` the picture stays whole and `turn` turns it. `ink` prints it in two colours, dark and light (#rrggbb), and keeps its line. */
export const Plate: React.FC<{
  photo: PhotoFile | null; cx?: number; cy?: number; x: number; y: number; w: number; rings?: readonly Ring[]; pieces?: readonly Piece[]; turn?: number; ink?: readonly [string, string];
}> = ({photo, cx = 0.5, cy = 0.5, x, y, w, rings, pieces = [], turn = 0, ink}) => {
  if (!photo?.width || !photo.height) return null;
  const h = (w * photo.height) / photo.width;
  const id = ink && `ink${ink.join('').replaceAll('#', '')}`;
  const [dark, light] = ink ? ink.map(rgb) : [[], []];
  const all: readonly Ring[] = rings ?? [{to: Infinity, turn: pieces.length ? 0 : turn}];
  const loose = pieces.filter((p) => !rests(p));
  const line = (cut: Piece['cut'], x0 = 0, y0 = 0) => `M${cut.map(([a, b]) => `${(a * w - x0).toFixed(2)} ${(b * h - y0).toFixed(2)}`).join('L')}Z`;
  const holes = loose.length ? `path(evenodd, "M0 0H${w}V${h}H0Z${loose.map((p) => line(p.cut)).join('')}")` : undefined;
  const picture: React.CSSProperties = {position: 'absolute', width: w, height: h, maxWidth: 'none', filter: id && `url(#${id})`};
  return (
    <div style={{position: 'absolute', left: x - cx * w, top: y - cy * h, width: w, height: h, ...(pieces.length > 0 && {transformOrigin: `${cx * 100}% ${cy * 100}%`, transform: `rotate(${turn}deg)`})}}>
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
        const [r, x0, y0] = [Math.min(to, 9) * w * size, cx * w, cy * h];
        return (
          <div key={i} style={{position: 'absolute', inset: 0, opacity: show, clipPath: holes}}>
            {lift > 0 && Number.isFinite(to) && (
              // a round shadow drawn as a round gradient: it falls the same way however far the ring has gone, and costs no filter
              <div style={{position: 'absolute', left: x0 - r - 4 * lift, top: y0 - r - 3.4 * lift, width: 2 * r + 8 * lift, height: 2 * r + 8 * lift, background: `radial-gradient(circle closest-side, ${from ? `transparent ${from * w * size - 2 * lift}px, ` : ''}rgba(0,0,0,0.6) ${from ? from * w * size : r}px, rgba(0,0,0,0.6) ${r}px, rgba(0,0,0,0.22) ${r + 1.4 * lift}px, transparent ${r + 3.4 * lift}px)`}} />
            )}
            <div style={{position: 'absolute', inset: 0, transformOrigin: `${cx * 100}% ${cy * 100}%`, transform: `rotate(${own}deg) scale(${size})`}}>
              <Img src={staticFile(photo.file)} style={{position: 'absolute', width: '100%', height: '100%', maxWidth: 'none', maskImage: cut, WebkitMaskImage: cut, filter: id && `url(#${id})`}} />
            </div>
          </div>
        );
      })}
      {loose.map(({cut, at, turn: own = 0, dx = 0, dy = 0, size = 1, lift = 0, show = 1}, i) => {
        const [xs, ys] = [cut.map((c) => c[0] * w), cut.map((c) => c[1] * h)];
        const [x0, y0, x1, y1] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
        const hinge = at ? [at[0] * w - x0, at[1] * h - y0] : [(x1 - x0) / 2, (y1 - y0) / 2];
        return (
          // the shadow stays where the light puts it, however far the part has turned: it is on the box that does not turn
          <div key={`p${i}`} style={{position: 'absolute', left: x0 + dx, top: y0 + dy, width: x1 - x0, height: y1 - y0, opacity: show, filter: lift > 0 ? `drop-shadow(0 ${0.6 * lift}px ${0.9 * lift}px rgba(0,0,0,0.55))` : undefined}}>
            <div style={{position: 'absolute', inset: 0, transformOrigin: `${hinge[0]}px ${hinge[1]}px`, transform: `rotate(${own}deg) scale(${size})`}}>
              <div style={{position: 'absolute', inset: 0, clipPath: `path("${line(cut, x0, y0)}")`}}>
                <Img src={staticFile(photo.file)} style={{...picture, left: -x0, top: -y0}} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
