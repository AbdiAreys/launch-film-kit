import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {allFontsLoaded} from './fontGate';
import {FPS} from './grid.ts';
import {pointsOf, seededRandom} from './points.ts';

// One way of drawing: loose grains of colour. Draw a thing once on a small canvas, flat shapes and gradients are enough, and it becomes
// thousands of grains that each know their place. They can pour out of any point, stand, hang loose on the side away from the light, and
// leave again as the next thing. Everything is worked out from the frame number, so every tab draws the same picture.

const [W, H] = [1920, 1080];

export type Pic = {n: number; w: number; h: number; pos: Float32Array; col: Uint8Array; seed: Float32Array};
export type PicOpts = {/** how many grains */ grains?: number; seed?: number; /** the share of them that hangs off the side away from the light */ loose?: number};

/** A drawing as grains. `draw` paints it on a canvas of w x h. Make each one once, at the first use, never in every frame. */
export const makePic = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, {grains = 50000, seed = 1, loose = 0.14}: PicOpts = {}): Pic => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', {willReadFrequently: true})!;
  draw(g);
  return pointsOf(g.getImageData(0, 0, w, h).data, w, h, grains, seededRandom(seed), loose);
};

export type PicAt = {
  /** the middle of the drawing, and its foot */
  x: number;
  y: number;
  scale?: number;
  /** 0: every grain is still where it comes from. 1: the drawing stands */
  k?: number;
  /** where the grains come from, or go to: x, y and how wide they are spread */
  from?: readonly [number, number, number];
  /** how far they are blown about on the way: 0 to 0.5 */
  storm?: number;
  /** pixels across one grain */
  size?: number;
  dim?: number;
  /** a height the source is not allowed under, for grains that pour out of something half sunk */
  floor?: number;
  /** the two colours a grain has before it takes its place, 0 to 1 each */
  hot?: readonly [number, number, number];
  cool?: readonly [number, number, number];
};

const VS = `#version 300 es
precision highp float;
in vec2 a;in vec4 c;in vec4 s;
uniform vec2 res;uniform vec2 at;uniform vec2 scale;uniform vec3 src;uniform float k;uniform float t;uniform float size;uniform float storm;uniform float dim;uniform float floorY;uniform vec3 hot;uniform vec3 cool;
out vec4 col;
vec2 drift(vec2 p,float t){return vec2(sin(p.y*2.3+t)+sin(p.y*4.7-t*1.3),cos(p.x*2.1-t*.9)+cos(p.x*5.1+t*1.1))*.5;}
void main(){
  vec2 home=at+a*scale;
  float r=sqrt(s.x)*src.z,q=s.y*6.2832;
  vec2 sun=src.xy+vec2(cos(q),sin(q))*r;
  if(sun.y>floorY)sun.y=2.*floorY-sun.y;
  float m=clamp(k*1.55-s.w*.55,0.,1.);m=m*m*(3.-2.*m);
  float arc=sin(3.14159*m);
  vec2 p=mix(sun,home,m)+arc*storm*res.y*drift(home/res.y*3.+s.xy*.7,t*.6+m*2.);
  p+=m*drift(a*.05+s.xy*5.,t*.8)*.7*res.y/1080.;
  col=vec4(mix(mix(hot,cool,s.x),c.rgb,m)*dim,1.);
  gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0.,1.);
  gl_PointSize=size*(.7+.7*s.z);
}`;
const FS = `#version 300 es
precision mediump float;in vec4 col;out vec4 o;void main(){vec2 c=gl_PointCoord-.5;float a=smoothstep(.5,.3,length(c));o=vec4(col.rgb*a,a);}`;

type Gpu = {gl: WebGL2RenderingContext; at: (n: string) => WebGLUniformLocation | null; wire: (n: string, b: WebGLBuffer, size: number, type: number, norm: boolean) => void; made: Map<Pic, WebGLBuffer[]>};
const start = (canvas: HTMLCanvasElement): Gpu => {
  const gl = canvas.getContext('webgl2', {alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true});
  if (!gl) throw new Error('Grains needs WebGL 2. On a machine with no screen set LAUNCH_GL=angle-egl (docs/09-master-deliver.md).');
  const p = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'the grain shader does not compile');
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  gl.useProgram(p);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return {
    gl,
    at: (n) => gl.getUniformLocation(p, n),
    wire: (n, b, size, type, norm) => {
      const l = gl.getAttribLocation(p, n);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, size, type, norm, 0, 0);
    },
    made: new Map(),
  };
};
const paint = ({gl, at, wire, made}: Gpu, list: readonly (readonly [Pic, PicAt])[], t: number, q: number) => {
  gl.viewport(0, 0, W * q, H * q);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  for (const [pic, o] of list) {
    if (!made.has(pic)) {
      made.set(pic, [pic.pos, pic.col, pic.seed].map((d) => {
        const b = gl.createBuffer()!;
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
        return b;
      }));
    }
    const [a, c, s] = made.get(pic)!;
    wire('a', a, 2, gl.FLOAT, false);
    wire('c', c, 4, gl.UNSIGNED_BYTE, true);
    wire('s', s, 4, gl.FLOAT, false);
    const scale = o.scale ?? 1;
    const from = o.from ?? [o.x, o.y - pic.h * scale * 0.5, 20];
    gl.uniform2f(at('res'), W * q, H * q);
    gl.uniform2f(at('at'), o.x * q, o.y * q);
    gl.uniform2f(at('scale'), scale * q, scale * q);
    gl.uniform3f(at('src'), from[0] * q, from[1] * q, from[2] * q);
    const one = {k: o.k ?? 1, t, size: (o.size ?? 2.2) * q, storm: o.storm ?? 0.12, dim: o.dim ?? 1, floorY: (o.floor ?? 1e5) * q};
    for (const [n, v] of Object.entries(one)) gl.uniform1f(at(n), v);
    gl.uniform3fv(at('hot'), o.hot ?? [1, 0.93, 0.8]);
    gl.uniform3fv(at('cool'), o.cool ?? [0.6, 0.62, 0.7]);
    gl.drawArrays(gl.POINTS, 0, pic.n);
  }
};

/** Every grain drawing of one shot, on one canvas over the frame. `cast` is called once, after the fonts have loaded, and makes the drawings; `at`
 * says for each frame which of them are there, back to front. A browser gives a page only a few of these canvases: one for a shot. */
export function Grains<C>({cast, at}: {cast: () => C; at: (cast: C, f: number) => readonly (readonly [Pic, PicAt])[]}) {
  const f = useCurrentFrame();
  const canvas = useRef<HTMLCanvasElement>(null);
  const gpu = useRef<Gpu | null>(null);
  const [made, setMade] = useState<{cast: C} | null>(null);
  const [wait] = useState(() => delayRender('the grain drawings'));
  useLayoutEffect(() => {
    allFontsLoaded().then(() => setMade({cast: cast()}));
  }, []);
  useLayoutEffect(() => {
    if (!made || !canvas.current) return;
    const q = canvas.current.width / W;
    gpu.current ??= start(canvas.current);
    paint(gpu.current, at(made.cast, f), f / FPS, q);
    continueRender(wait);
  });
  const q = typeof window === 'undefined' ? 1 : Math.min(2, window.devicePixelRatio || 1);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <canvas ref={canvas} width={W * q} height={H * q} style={{width: W, height: H}} />
    </AbsoluteFill>
  );
}
