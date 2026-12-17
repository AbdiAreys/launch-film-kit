import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {grid} from './motion';

/** Film grain over everything below it: soft noise, new on every 30 fps frame, the same in every render. It takes the
 * digital flatness off large plain grounds and hides banding. 0.04 to 0.07 is plenty; if you can see it, it is too much. */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.05}) => {
  const f = grid(useCurrentFrame());
  const {width, height} = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [w, h] = [Math.round(width / 2), Math.round(height / 2)];
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    const img = ctx.createImageData(w, h);
    const px = new Uint32Array(img.data.buffer);
    let s = (f + 17) * 2654435761;
    for (let i = 0; i < px.length; i++) {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      // the sum of two uniforms is softer than one, closer to film
      const v = 128 + ((((s >>> 8) & 255) + ((s >>> 16) & 255) - 255) * 92) / 255;
      px[i] = (255 << 24) | (v << 16) | (v << 8) | v;
    }
    ctx.putImageData(img, 0, 0);
  }, [f, w, h]);
  return (
    <AbsoluteFill style={{mixBlendMode: 'overlay', opacity, pointerEvents: 'none'}}>
      <canvas ref={ref} width={w} height={h} style={{width: '100%', height: '100%', filter: 'blur(0.4px)'}} />
    </AbsoluteFill>
  );
};
