import React, {useLayoutEffect, useRef} from 'react';
import {unwoven, WEAVES, weaveStage, woven} from './weave-math.ts';

/** A pixel-woven rectangle: `f` build frame, `w`/`h` outer size, `px` pixel size, `color` fill, `seed` block jitter, `out` frame the weave reverses from, `style` outer style. */
export const Weave: React.FC<{f: number; w: number; h: number; px: number; color: string; seed?: number; out?: number; style?: React.CSSProperties}> = ({
  f,
  w,
  h,
  px,
  color,
  seed = 1,
  out,
  style,
}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const cols = Math.ceil(w / px);
  const rows = Math.ceil(h / px);
  const bcols = Math.ceil(cols / 5);
  const back = out !== undefined && f >= out;
  const stage = (x: number, y: number) => (back ? unwoven(f - out!, x, y, bcols, seed) : weaveStage(f, x, y, bcols, seed));
  let solid = true;
  for (let y = 0; y < rows && solid; y++) {
    for (let x = 0; x < cols; x++) {
      if (stage(x, y) < WEAVES - 1) {
        solid = false;
        break;
      }
    }
  }
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, cols, rows);
    ctx.fillStyle = color;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (woven(stage(x, y), x, y)) ctx.fillRect(x, y, 1, 1);
  });
  if (solid) return <div style={{width: w, height: h, background: color, overflow: 'hidden', ...style}} />;
  return <canvas ref={ref} width={cols} height={rows} style={{width: w, height: h, display: 'block', imageRendering: 'pixelated', overflow: 'hidden', ...style}} />;
};
