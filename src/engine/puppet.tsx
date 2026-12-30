// A photograph that acts. The cut-out lies on a fine mesh and is bent on every frame: a jaw opens, an eye looks, a throat swallows, a lid lifts, a rope swings.
// It is still one photograph, with its own light on it, and that is why it looks alive and not animated. films/chameleon and films/rooster are made of it (docs/act-film.md).
//
//   <Pictures names={['myfilm/photos/hero.webp']}>
//     <Puppets layers={[
//       {mesh: moved(body, 52, 128), tex: HERO, flat: rgb('#A33B00')},   // its shadow: the same mesh, moved, in a darker tone of the ground
//       {mesh: body, tex: HERO},
//     ]} />
//   </Pictures>
//   const body = photo([1344, 756], bends(look(552, 226, 60, 20, 8), jaw({at: [455, 376], up: -31, low: 15, shut: 0.4, reach: 390}), breath(60, 470, 330, 0.03)), {k: 1.5, x: -200, y: -27});
//
// Bends work in pixels of the photograph, one after the other. Read the places off `npm run photos -- look <photo>`. Never bend a whole picture out of its shape: bend the part that
// moves in life, as far as it moves in life, and leave everything round it where it was. A part that comes off is a cut-out of its own on a mesh of its own: dragged away, it would smear what it is joined to. One WebGL context draws them all.
import React, {useLayoutEffect, useRef, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {clamp01, lerp} from './motion';

const [W, H] = [1920, 1080];
export type XY = readonly [number, number];
export type Bend = (p: XY) => XY;
export type Mesh = {pos: Float32Array; uv: Float32Array; idx: Uint32Array};
/** A second skin that comes in scale by scale. It spreads from (x, y) as far as `r`, in pixels of the picture as it is placed, before bending. */
export type Turn = {x: number; y: number; r: number; cell?: number; jag?: number; soft?: number};
/** `tex` is the picture, `to` its second skin, brought in by `turn`. With `flat` only its outline is filled, in one colour: a shadow, or a ground (`full()`). `q` is the size of the placed picture, for the size of the scales. */
export type Layer = {mesh: Mesh; tex?: string; to?: string; turn?: Turn; flat?: [number, number, number, number]; flatTo?: [number, number, number, number]; q?: [number, number]; fade?: [number, number]};

const soft = (t: number) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const RAD = Math.PI / 180;
/** Several bends as one, the first one first. */
export const bends = (...all: readonly (Bend | false | null | undefined)[]): Bend => (p) => all.reduce<XY>((q, b) => (b ? b(q) : q), p);
/** A soft push of everything near (cx, cy), nothing outside `r`: an eye that looks somewhere, a fingertip that gives. */
export const look = (cx: number, cy: number, r: number, dx: number, dy: number): Bend => ([x, y]) => {
  const q = ((x - cx) ** 2 + (y - cy) ** 2) / (r * r);
  if (q >= 1) return [x, y];
  const w = (1 - q) ** 2;
  return [x + dx * w, y + dy * w];
};
/** Something round under the skin: a chest that breathes (`much` 0.03 with a sine), a lump that goes down a throat (0.5, moving). */
export const breath = (cx: number, cy: number, r: number, much: number): Bend => ([x, y]) => {
  const [dx, dy] = [x - cx, y - cy];
  const w = much * Math.exp(-(dx * dx + dy * dy) / (r * r));
  return [x + dx * w, y + dy * w];
};
/** Everything within `all` of (cx, cy) turns by `deg` about `about`, nothing outside `none`: a head that nods on a neck that stays, a tail that rolls on, a lever. */
export const nod = ({at, about = at, deg, all, none}: {at: XY; about?: XY; deg: number; all: number; none: number}): Bend => ([x, y]) => {
  const a = deg * RAD * (1 - soft((Math.hypot(x - at[0], y - at[1]) - all) / (none - all)));
  const [dx, dy, s, c] = [x - about[0], y - about[1], Math.sin(a), Math.cos(a)];
  return [about[0] + dx * c - dy * s, about[1] + dx * s + dy * c];
};
/** A mouth, a lid, a pair of scissors: two halves on one hinge, photographed OPEN (what is inside cannot be invented). `up` and `low` are the angles of the two edges in the photograph, in degrees,
 * 0 to the right and more is down; `shut` 0 is the photograph, 1 closed, on the angle `on`. `face` -1 for one that opens to the left. Full within `reach` pixels of the hinge, gone at `reach + fade`. */
export const jaw = ({at, up, low, shut, on = (up + low) / 2, reach, fade = 220, give = 110, face = 1}: {at: XY; up: number; low: number; shut: number; on?: number; reach: number; fade?: number; give?: number; face?: 1 | -1}): Bend => ([x, y]) => {
  const [dx, dy] = [(x - at[0]) * face, y - at[1]]; const r = Math.hypot(dx, dy);
  if (shut === 0 || r < 0.5) return [x, y];
  const a = Math.atan2(dy, dx) / RAD; const [U, L] = [lerp(up, on, shut), lerp(low, on, shut)];
  let b = a;
  if (a >= up && a <= low) b = lerp(U, L, (a - up) / (low - up));
  else if (a > low && a < low + give) b = a + (L - low) * (1 - soft((a - low) / give));
  else if (a < up && a > up - give) b = a + (U - up) * (1 - soft((up - a) / give));
  b = lerp(a, b, 1 - soft((r - reach) / fade)) * RAD;
  return [at[0] + r * Math.cos(b) * face, at[1] + r * Math.sin(b)];
};

/** Where a photograph stands in the frame: `k` times its size, with its corner at (x, y). */
export type Place = {k: number; x: number; y: number; flip?: boolean};
/** Where a place of the photograph is in the frame, for a word that comes out of a mouth: put(at, bend([628, 392])). */
export const put = (p: Place, [x, y]: XY): XY => [p.x + (p.flip ? -x : x) * p.k, p.y + y * p.k];
/** A photograph of `size` pixels, bent, in its place. More columns and rows for a finer bend. */
export const photo = (size: XY, bend: Bend, at: Place, nx = 150, ny = 84): Mesh => sheet((u, v) => put(at, bend([u * size[0], v * size[1]])), nx, ny);

const VS = `#version 300 es
in vec2 p; in vec2 uv; uniform vec2 size; out vec2 v; out float px; void main(){ v=uv; px=p.x; gl_Position=vec4(p.x/size.x*2.-1., 1.-p.y/size.y*2., 0., 1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 v; in float px; uniform vec2 fade; out vec4 o; uniform sampler2D a; uniform sampler2D b; uniform int mode; uniform vec4 flatA; uniform vec4 flatB; uniform vec2 q; uniform vec4 turn; uniform vec3 how; uniform bool two;
vec2 h2(vec2 c){ vec2 s=vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))); return fract(sin(s)*43758.5453); }
float on(){
  vec2 g=v*q/how.x; vec2 i=floor(g); float best=9., arr=0.; float second=9.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 c=i+vec2(x,y); vec2 r=h2(c); vec2 m=c+.18+.64*r; float d=length(g-m); if(d<best){ second=best; best=d; arr=length(m*how.x-turn.xy)+how.y*h2(c+7.).x; } else if(d<second) second=d; }
  float k=(turn.z-arr)/how.z; if(k<=0.) return 0.; if(k>=1.) return 1.;
  return smoothstep(-.06,.06,k*1.25-best);
}
void main(){
  float m = two ? on() : 0.;
  if(mode==1){ float al=textureLod(a,v,3.).a; vec4 f=mix(flatA,flatB,m); o=vec4(f.rgb*f.a*al,f.a*al); return; }
  if(mode==2){ vec4 f=mix(flatA,flatB,m); o=vec4(f.rgb*f.a,f.a); return; }
  vec4 c=texture(a,v,-.6); if(two) c=mix(c,texture(b,v,-.6),m); if(fade.y>fade.x) c*=smoothstep(fade.x,fade.y,px); o=c;
}`;

let shared: {gl: WebGL2RenderingContext; prog: WebGLProgram; u: (n: string) => WebGLUniformLocation | null; bufs: WebGLBuffer[]} | null = null;
const textures = new Map<string, WebGLTexture>();
const images = new Map<string, HTMLImageElement>();

const context = () => {
  if (shared) return shared;
  const c = document.createElement('canvas');
  const gl = c.getContext('webgl2', {alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true});
  if (!gl) throw new Error('no WebGL 2 here');
  const prog = gl.createProgram() as WebGLProgram;
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
    const sh = gl.createShader(t) as WebGLShader;
    gl.shaderSource(sh, s); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(String(gl.getShaderInfoLog(sh)));
    gl.attachShader(prog, sh);
  }
  gl.bindAttribLocation(prog, 0, 'p'); gl.bindAttribLocation(prog, 1, 'uv');
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(String(gl.getProgramInfoLog(prog)));
  gl.useProgram(prog);
  const at = new Map<string, WebGLUniformLocation | null>();
  shared = {gl, prog, u: (n) => { if (!at.has(n)) at.set(n, gl.getUniformLocation(prog, n)); return at.get(n) ?? null; }, bufs: [0, 1, 2].map(() => gl.createBuffer() as WebGLBuffer)};
  return shared;
};

const texture = (gl: WebGL2RenderingContext, name: string) => {
  const has = textures.get(name);
  if (has) return has;
  const img = images.get(name);
  if (!img) throw new Error(`picture ${name} is not loaded`);
  const t = gl.createTexture() as WebGLTexture;
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  textures.set(name, t);
  return t;
};

/** Every picture is in memory before the first frame is drawn. `names` are paths in public/: "myfilm/photos/hero.webp". Put it round the whole film, once. */
export const Pictures: React.FC<{names: readonly string[]; children: React.ReactNode}> = ({names, children}) => {
  const [ready, set] = useState(() => names.every((n) => images.has(n)));
  const [handle] = useState(() => (ready ? null : delayRender('pictures')));
  useLayoutEffect(() => {
    if (ready) return;
    Promise.all(names.map((n) => new Promise<void>((ok, no) => {
      const i = new Image();
      i.onload = () => { i.decode().then(() => { images.set(n, i); ok(); }, no); };
      i.onerror = () => no(new Error(`missing picture ${n}`));
      i.src = staticFile(n);
    }))).then(() => set(true), (e) => cancelRender(e));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useLayoutEffect(() => { if (ready && handle !== null) continueRender(handle); }, [ready, handle]);
  return ready ? <>{children}</> : null;
};

/** Draws the layers, the first one at the back. Positions are film pixels inside this view. */
export const Puppets: React.FC<{layers: (Layer | null | false | undefined)[]; w?: number; h?: number; style?: React.CSSProperties}> = ({layers, w = W, h = H, style}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const {gl, u, bufs} = context();
    const k = window.devicePixelRatio || 1;
    const [pw, ph] = [Math.round(w * k), Math.round(h * k)];
    const g = gl.canvas as HTMLCanvasElement;
    if (g.width < pw || g.height < ph) { g.width = Math.max(g.width, pw); g.height = Math.max(g.height, ph); }
    if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
    gl.viewport(0, g.height - ph, pw, ph);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform2f(u('size'), w, h);
    for (const l of layers) {
      if (!l) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs[0]); gl.bufferData(gl.ARRAY_BUFFER, l.mesh.pos, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs[1]); gl.bufferData(gl.ARRAY_BUFFER, l.mesh.uv, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs[2]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, l.mesh.idx, gl.DYNAMIC_DRAW);
      if (l.tex) { const [ta, tb] = [texture(gl, l.tex), texture(gl, l.to ?? l.tex)]; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tb); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ta); }
      gl.uniform1i(u('a'), 0); gl.uniform1i(u('b'), 1);
      gl.uniform1i(u('mode'), l.flat ? (l.tex ? 1 : 2) : 0);
      const F = l.flat ?? [0, 0, 0, 0]; gl.uniform4f(u('flatA'), ...F); gl.uniform4f(u('flatB'), ...(l.flatTo ?? F));
      gl.uniform1i(u('two'), l.turn ? 1 : 0);
      const t = l.turn ?? {x: 0, y: 0, r: 0};
      gl.uniform4f(u('turn'), t.x, t.y, t.r, 0); gl.uniform3f(u('how'), t.cell ?? 26, t.jag ?? 160, t.soft ?? 120);
      gl.uniform2f(u('q'), ...(l.q ?? [W, H])); gl.uniform2f(u('fade'), ...(l.fade ?? [0, 0]));
      gl.drawElements(gl.TRIANGLES, l.mesh.idx.length, gl.UNSIGNED_INT, 0);
    }
    const d = c.getContext('2d');
    if (!d) return;
    d.clearRect(0, 0, pw, ph);
    d.drawImage(g, 0, 0, pw, ph, 0, 0, pw, ph);
  });
  return <canvas ref={ref} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, ...style}} />;
};

const grids = new Map<string, {uv: Float32Array; idx: Uint32Array}>();
const grid = (nx: number, ny: number) => {
  const key = `${nx}x${ny}`;
  let g = grids.get(key);
  if (!g) {
    const uv = new Float32Array((nx + 1) * (ny + 1) * 2); const idx = new Uint32Array(nx * ny * 6);
    let n = 0;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { uv[n++] = i / nx; uv[n++] = j / ny; }
    n = 0;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.set([a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1], n); n += 6; }
    g = {uv, idx}; grids.set(key, g);
  }
  return g;
};
/** A picture as a mesh. `bend` gets a place in the picture (shares of its width and height) and gives film pixels. */
export const sheet = (bend: (u: number, v: number) => readonly [number, number], nx = 128, ny = 72): Mesh => {
  const {uv, idx} = grid(nx, ny);
  const pos = new Float32Array(uv.length);
  for (let i = 0; i < uv.length; i += 2) { const p = bend(uv[i], uv[i + 1]); pos[i] = p[0]; pos[i + 1] = p[1]; }
  return {pos, uv, idx};
};
/** A strip along a line: a tongue, a rope, a road, a cable. `line(s)` is the middle at s (0 root, 1 tip), `half(s)` half its thickness, `u(s)` where in the picture it reads. */
export const strip = (line: (s: number) => readonly [number, number], half: (s: number) => number, u: (s: number) => number = (s) => s, n = 90, stand = 0): Mesh => {
  const rows = 6;
  const pos = new Float32Array((n + 1) * (rows + 1) * 2); const uv = new Float32Array(pos.length); const idx = new Uint32Array(n * rows * 6);
  let k = 0;
  for (let i = 0; i <= n; i++) {
    const s = i / n; const [x, y] = line(s); const a = line(Math.max(0, s - 0.004)); const b = line(Math.min(1, s + 0.004));
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const [nx, ny] = [(-(b[1] - a[1]) / d) * (1 - stand), ((b[0] - a[0]) / d) * (1 - stand) + stand]; const h = half(s);
    for (let j = 0; j <= rows; j++) { const v = j / rows; pos[k] = x + nx * h * (2 * v - 1); pos[k + 1] = y + ny * h * (2 * v - 1); uv[k] = u(s); uv[k + 1] = v; k += 2; }
  }
  k = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const a = i * (rows + 1) + j; idx.set([a, a + 1, a + rows + 1, a + 1, a + rows + 2, a + rows + 1], k); k += 6; }
  return {pos, uv, idx};
};
/** The same mesh a little further on: its shadow. */
export const moved = (m: Mesh, dx: number, dy: number): Mesh => { const pos = new Float32Array(m.pos.length); for (let i = 0; i < pos.length; i += 2) { pos[i] = m.pos[i] + dx; pos[i + 1] = m.pos[i + 1] + dy; } return {...m, pos}; };
/** A colour as the layers want it. */
export const rgb = (hex: string, a = 1): [number, number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).concat(a) as [number, number, number, number];
/** The whole frame, for the ground. */
export const full = (w = W, h = H): Mesh => ({pos: new Float32Array([0, 0, w, 0, 0, h, w, h]), uv: new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), idx: new Uint32Array([0, 1, 2, 1, 3, 2])});
