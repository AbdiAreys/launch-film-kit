import React from 'react';

// Something the brand already draws with code: its own WebGL mark, a shader, a field of grains. It is taken whole, not drawn again, and
// put inside a film. A browser allows few WebGL pictures at once, and a hidden tab's picture can be gone when the frame is taken, so
// each renderer has ONE hidden canvas, and every place that shows it copies the picture onto a flat canvas of its own in the same tick.
//
//   const bird = live('bird', (canvas) => createBird(canvas));                 // outside the component; gives {draw(state)} or null
//   <Live of={bird} state={{look: 0.2, seconds: f / 30}} />                    // inside it
//
// `draw` must work the picture out from its state alone: no clock of its own, no memory of the last frame. If the brand's code keeps
// time, give it the time. While it is being made `Math.random` is seeded, so that every render tab scatters the same way.
// On a computer with no screen WebGL has to be asked for: LAUNCH_GL (tools/cli/lib.mjs).

export type Renderer<S> = {draw: (state: S) => void};
export type LiveSource<S> = {id: string; width: number; height: number; get: () => {canvas: HTMLCanvasElement; draw: (state: S) => void}};

const made = new Map<string, {canvas: HTMLCanvasElement; draw: (state: never) => void}>();

/** One renderer, made the first time it is drawn. `width` and `height` are what it is drawn at, in px of the film. */
export const live = <S,>(id: string, make: (canvas: HTMLCanvasElement) => Renderer<S> | null, {width = 1920, height = 1080}: {width?: number; height?: number} = {}): LiveSource<S> => ({
  id,
  width,
  height,
  get: () => {
    const old = made.get(id);
    if (old) return old as {canvas: HTMLCanvasElement; draw: (state: S) => void};
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;overflow:hidden;visibility:hidden';
    const canvas = document.createElement('canvas');
    canvas.style.cssText = `position:absolute;width:${width}px;height:${height}px`;
    box.appendChild(canvas);
    document.body.appendChild(box);
    const real = Math.random;
    let a = 7001;
    Math.random = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    try {
      const r = make(canvas);
      if (!r) throw new Error(`"${id}" got no WebGL. On a computer with no screen set LAUNCH_GL=angle-egl, and without a graphics card LAUNCH_GL=swiftshader.`);
      const entry = {canvas, draw: r.draw};
      made.set(id, entry as never);
      return entry;
    } finally {
      Math.random = real;
    }
  },
});

/** The renderer's picture for this state, as large as its source, in the corner of what it stands in. */
export const Live = <S,>({of, state, style}: {of: LiveSource<S>; state: S; style?: React.CSSProperties}) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const ratio = typeof window === 'undefined' ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  React.useLayoutEffect(() => {
    const canvas = ref.current;
    const pen = canvas?.getContext('2d');
    if (!canvas || !pen) return;
    const source = of.get();
    source.draw(state);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(source.canvas, 0, 0, canvas.width, canvas.height);
  });
  return <canvas ref={ref} width={Math.round(of.width * ratio)} height={Math.round(of.height * ratio)} style={{position: 'absolute', left: 0, top: 0, width: of.width, height: of.height, ...style}} />;
};
