import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp01, rand} from './motion';

// Fog as a soft moving texture, drawn once per page with canvas noise (no image file, the same in every render).

const TW = 512;
const TH = 288;
let url: string | null = null;

const texture = () => {
  if (url) return url;
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [TW, TH];
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(TW, TH);
  const wrap = (a: number, n: number) => ((a % n) + n) % n;
  // value noise that repeats every `n` cells across, so the texture tiles sideways and can drift for ever
  const noise = (x: number, y: number, n: number, s: number) => {
    const [xi, yi] = [Math.floor(x), Math.floor(y)];
    const [u, v] = [x - xi, y - yi].map((t) => t * t * (3 - 2 * t));
    const g = (i: number, j: number) => rand(wrap(i, n) * 41.3 + j * 97.1 + s * 13.7);
    return (g(xi, yi) * (1 - u) + g(xi + 1, yi) * u) * (1 - v) + (g(xi, yi + 1) * (1 - u) + g(xi + 1, yi + 1) * u) * v;
  };
  for (let y = 0; y < TH; y++) {
    for (let x = 0; x < TW; x++) {
      let [z, amp, sum] = [0, 1, 0];
      for (let o = 0, n = 3; o < 5; o++, n *= 2) {
        z += amp * noise((x / TW) * n, (y / TH) * n * 1.4, n, o);
        sum += amp;
        amp *= 0.55;
      }
      const a = clamp01((z / sum - 0.28) / 0.44);
      const i = (y * TW + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
      img.data[i + 3] = 255 * a * a * (3 - 2 * a);
    }
  }
  ctx.putImageData(img, 0, 0);
  url = canvas.toDataURL('image/png');
  return url;
};

/** A bank of fog over the whole frame. Put things between several of them and they sit at different depths. `speed` is
 * px a frame (nearer banks move faster), `zoom` how large its shapes are, `tint` its colour. */
export const Fog: React.FC<{opacity: number; speed?: number; zoom?: number; offset?: number; y?: number; tint?: string}> = ({
  opacity,
  speed = 2,
  zoom = 1.4,
  offset = 0,
  y = 0,
  tint = '#E9ECE8',
}) => {
  const f = useCurrentFrame();
  if (opacity <= 0) return null;
  const [w, h] = [1920 * zoom, 1080 * zoom];
  const mask = `url(${texture()})`;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity,
        background: tint,
        WebkitMaskImage: mask,
        maskImage: mask,
        WebkitMaskSize: `${w}px ${h}px`,
        maskSize: `${w}px ${h}px`,
        WebkitMaskPosition: `${-(((offset + f * speed) % w) + w)}px ${y}px`,
        maskPosition: `${-(((offset + f * speed) % w) + w)}px ${y}px`,
      }}
    />
  );
};
