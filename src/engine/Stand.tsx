import React from 'react';
import {Img, staticFile} from 'remotion';
import type {PhotoFile} from './assets';

/** A cut-out photograph that stands in another photograph, instead of lying on top of it: it takes the room's light, shades towards the floor, touches the
 * floor with the shadow of its own outline, and is mirrored where the floor is wet. `x` is its middle and `floor` the line it stands on, in pixels.
 *
 *   <Stand photo={photo('box')} x={960} floor={820} w={300} light={0.66} left="#5a4433" right="#e6e0ec" wet={0.8} />
 *
 * `light` is how bright the thing is in this room, `left` and `right` the colour of the light on each side (take them from the room beside it), `soft` the
 * lens in pixels. `lift` raises it off the floor and `turn` tips it: the shadow spreads and pales, and the mirrored one goes the other way. */
export const Stand: React.FC<{
  photo: PhotoFile | null; x: number; floor: number; w: number; light?: number; left?: string; right?: string; wet?: number; soft?: number; lift?: number; turn?: number;
}> = ({photo, x, floor, w, light = 0.7, left = '#ffffff', right = '#ffffff', wet = 0, soft = 0.5, lift = 0, turn = 0}) => {
  if (!photo?.width || !photo.height) return null;
  const src = staticFile(photo.file);
  const h = (w * photo.height) / photo.width;
  const away = 1 / (1 + (3 * Math.max(0, lift)) / h); // 1 on the floor, less the higher it is
  const fill: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', maxWidth: 'none'};
  const fade = 'linear-gradient(#000, rgba(0,0,0,0.35) 45%, transparent 85%)';
  const foot = 'linear-gradient(transparent 55%, #000 80%)';
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: floor - h, width: w, height: h}}>
      {wet > 0 && (
        <div style={{...fill, top: '95%', maskImage: fade, WebkitMaskImage: fade, opacity: wet * away, filter: `blur(${(soft + 0.008 * w).toFixed(2)}px)`}}>
          <Img src={src} style={{...fill, transform: `translateY(${lift}px) rotate(${-turn}deg) scaleY(-1)`, filter: `brightness(${(light * 0.75).toFixed(3)}) saturate(0.75)`}} />
        </div>
      )}
      {/* the wide shadow, then the tight one, which has the thing's own outline */}
      <div style={{...fill, left: '-22%', width: '144%', top: '78%', height: '34%', opacity: 0.6 * away, background: 'radial-gradient(closest-side, #000, transparent)', filter: `blur(${0.04 * w + 0.3 * lift}px)`}} />
      <Img src={src} style={{...fill, opacity: 0.95 * away * away, maskImage: foot, WebkitMaskImage: foot, transform: `translateY(3.2%) scaleX(1.02) rotate(${turn}deg)`, filter: `brightness(0) blur(${(0.025 * w + 0.4 * lift).toFixed(2)}px)`}} />
      <div style={{...fill, transform: `translateY(${-lift}px) rotate(${turn}deg)`, filter: `blur(${soft}px)`}}>
        {/* cut to its outline last, over a blurred copy of itself: the light reaches the very edge and leaves no bright rim */}
        <div style={{...fill, isolation: 'isolate', background: '#14100e', maskImage: `url(${src})`, maskSize: '100% 100%', WebkitMaskImage: `url(${src})`, WebkitMaskSize: '100% 100%'}}>
          {[6, 0].map((blur) => <Img key={blur} src={src} style={{...fill, filter: `brightness(${light}) contrast(1.12) saturate(0.82) blur(${blur}px)`}} />)}
          <div style={{...fill, mixBlendMode: 'multiply', background: `linear-gradient(96deg, ${left}, ${right})`}} />
          <div style={{...fill, background: 'linear-gradient(transparent 45%, rgba(0,0,0,0.55))'}} />
        </div>
      </div>
    </div>
  );
};
