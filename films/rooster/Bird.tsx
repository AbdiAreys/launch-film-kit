import React, {useLayoutEffect, useRef, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';

// A photograph that moves in its own parts: the neck, the jaw, every spike of the comb, the wattles, the feathers, the eyelid.
// Places are shares of the picture's width, from its top left corner. A pose only says how far each part has gone.

export type P2 = readonly [number, number];
export type Rig = {
  src: string;
  crop: readonly number[]; // which part of the photograph the file holds: x, y, width, height
  face: 1 | -1;
  base: P2; // the neck turns about this
  neck: readonly [number, number]; // y where the neck has gone all the way, y where it holds still
  skull: P2; head: readonly [number, number]; // the head nods about skull; inside the first radius all of it, outside the second nothing
  hinge: P2; upper: number; lower: number; // the corner of the mouth, and where the two halves of the beak are, in radians, down is more
  comb: readonly [P2, P2]; // the line it stands on
  cuts: readonly number[]; soft: number; // x of the seven valleys between its eight spikes, and how soft they are
  slant?: readonly number[]; // how each valley leans, for spikes that do: the cuts are read at y = 0.28
  shut: number; // how far the beak closes, 0 all the way
  wattle: P2; swing: P2; reach: number; // hangs from, its middle, its size
  eye: P2; lid: number;
};
export type Pose = {tilt: number; rise: number; nod: number; jaw: number; comb: readonly number[]; lean: number; wattle: number; time: number; puff: number; blink: number};
export const STILL: Pose = {tilt: 0, rise: 0, nod: 0, jaw: 1, comb: [0, 0, 0, 0, 0, 0, 0, 0], lean: 0, wattle: 0, time: 0, puff: 0, blink: 0};

const VERT = `#version 300 es
in vec2 a; out vec2 px; uniform vec2 size;
void main(){ px = vec2(a.x, 1. - a.y) * size; gl_Position = vec4(a * 2. - 1., 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float;
in vec2 px; out vec4 o;
uniform sampler2D pic; uniform vec2 at; uniform float w; uniform vec4 crop; uniform float face;
uniform vec2 base; uniform vec2 neck; uniform vec2 skull; uniform vec2 head; uniform vec2 hinge; uniform float upper; uniform float lower;
uniform vec4 combLine; uniform vec2 wattleP; uniform vec2 swingP; uniform float reach; uniform vec2 eye; uniform float lid;
uniform float tilt; uniform float rise; uniform float nod; uniform float jaw; uniform float comb[8]; uniform float lean; uniform float wattle; uniform float time; uniform float puff; uniform float blink;
vec2 turn(vec2 p, vec2 c, float a){ float s = sin(a), k = cos(a); p -= c; return c + vec2(k * p.x - s * p.y, s * p.x + k * p.y); }
uniform float cuts[7]; uniform float soft; uniform float slant[7];
float gain(vec2 p){ float g = comb[0]; for (int i = 0; i < 7; i++) { float c = cuts[i] + slant[i] * (p.y - .28); float e = abs(slant[i]) > 0. ? mix(.003, soft, smoothstep(.27, .34, p.y)) : soft; g = mix(g, comb[i + 1], smoothstep(c - e, c + e, p.x)); } return g; }
void main(){
  vec2 p = (px - at) / w; vec2 s = p;
  // neck: all of it above neck.x, none below neck.y
  for (int i = 0; i < 4; i++) { float k = 1. - smoothstep(neck.x, neck.y, s.y); s = turn(p + vec2(0., rise * k), base, -tilt * k); }
  vec2 q = s;
  for (int i = 0; i < 4; i++) { float k = 1. - smoothstep(head.x, head.y, distance(s, skull)); s = turn(q, skull, -nod * k); }
  // comb: every spike is as tall as it is told
  { vec2 a = combLine.xy, b = combLine.zw; float t = (s.x - a.x) / (b.x - a.x); float yb = mix(a.y, b.y, t); float h = yb - s.y;
    if (h > 0.) { float in_ = smoothstep(-.12, 0., t) * (1. - smoothstep(1., 1.12, t)); float mid = (comb[1] + comb[2] + comb[3] + comb[4]) / 4.; float g = gain(vec2(s.x, yb - h / (1. + mid * in_))); float hs = h / (1. + g * in_);
      if (abs(slant[1]) > 0. && yb - hs < .278 && abs(gain(vec2(s.x, yb - hs)) - g) > .02) { o = vec4(0.); return; } // a piece of the next spike, seen in the gap
      s.x -= lean * hs * (0.55 + 0.45 * sin(t * 9. + time * .21)) * in_; s.y = yb - hs; } }
  // jaw: the space between the beaks closes, the lower beak goes with it, the throat gives
  { vec2 d = s - hinge; float r = length(d); float th = atan(d.y, d.x * face);
    float gap = lower - upper; float shut = (1. - jaw) * gap * (1. - smoothstep(.3, .46, r)) * smoothstep(0., .02, r);
    float open = max(.02, 1. - shut / gap); float m = lower + .5; float e = 1.9; float lo = upper + gap * open; float th2 = th;
    if (th > upper && th < lo) th2 = upper + (th - upper) / open;
    else if (th >= lo && th < m - shut) th2 = th + shut;
    else if (th >= m - shut && th < e) th2 = m + (th - (m - shut)) / (e - m + shut) * (e - m);
    s = hinge + r * vec2(cos(th2) * face, sin(th2)); }
  // wattles
  { vec2 b = s; for (int i = 0; i < 3; i++) { float k = (1. - smoothstep(reach * .55, reach * 1.25, distance(s, swingP))) * smoothstep(0., reach * .8, s.y - wattleP.y); s = turn(b, wattleP, -wattle * k); } }
  // feathers: a breath runs down the neck
  { float k = smoothstep(skull.y + .02, skull.y + .28, s.y); float v = dot(s - base, vec2(.55, .83));
    s += k * vec2(.0038, .0022) * (sin(v * 46. - time * .33) + .6 * sin(v * 23. + s.x * 31. + time * .19)); 
    vec2 c = mix(skull, base, .45); vec2 d = s - c; s = c + d * (1. - puff * exp(-dot(d, d) / .05)); }
  // the eyelid is the skin above the eye
  { vec2 d = (s - eye) / lid; if (blink > 0. && dot(d, d) < 1. && d.y < -1. + 2. * blink) s.y -= lid * 1.75; }
  vec2 uv = (s - crop.xy) / crop.zw;
  if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) { o = vec4(0.); return; }
  vec4 c = texture(pic, uv); vec3 rgb = c.rgb / max(c.a, .001); { float g = clamp((rgb.g - max(rgb.r, rgb.b)) * 9., 0., 1.); rgb = mix(rgb, vec3(max(rgb.r, rgb.b)), g); }
  float al = smoothstep(.42, .92, c.a);
  float l = dot(rgb, vec3(.3, .59, .11)); rgb = mix(vec3(l), rgb, 1.16); rgb = mix(rgb, rgb * rgb * (3. - 2. * rgb), .42);
  o = vec4(clamp(rgb, 0., 1.) * al, al);
}`;

const GW = 2000, GH = 1200;
let shared: {gl: WebGL2RenderingContext; canvas: HTMLCanvasElement; prog: WebGLProgram; loc: Record<string, WebGLUniformLocation | null>} | null = null;
const engine = () => {
  if (shared) return shared;
  const canvas = document.createElement('canvas');
  canvas.width = GW; canvas.height = GH;
  const gl = canvas.getContext('webgl2', {alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true})!;
  if (!gl) throw new Error('no WebGL2 here');
  const make = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? 'shader'); return x; };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const loc: Record<string, WebGLUniformLocation | null> = {};
  shared = {gl, canvas, prog, loc};
  return shared;
};
const textures = new Map<string, WebGLTexture>();
const loading = new Map<string, Promise<void>>();
const load = (src: string) => {
  if (!loading.has(src)) loading.set(src, (async () => {
    const img = new Image(); img.src = staticFile(src); await img.decode();
    const {gl} = engine(); const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    textures.set(src, t);
  })());
  return loading.get(src)!;
};

/** The picture `size` wide with its corner at x, y of the frame. `box` is the part of the frame it is drawn in: left, top, width, height. */
export const Bird: React.FC<{rig: Rig; pose: Pose; x: number; y: number; size: number; box?: readonly [number, number, number, number]; style?: React.CSSProperties}> = ({rig, pose, x, y, size, box: [left, top, w, h] = [0, 0, 1920, 1080], style}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const freed = useRef(false);
  const [ready, setReady] = useState(() => textures.has(rig.src));
  const [hold] = useState(() => (ready ? null : delayRender(`bird ${rig.src}`)));
  useLayoutEffect(() => { if (!ready) load(rig.src).then(() => setReady(true), (e) => cancelRender(e)); }, [ready, rig.src]);
  useLayoutEffect(() => {
    if (!ready || !ref.current) return;
    const {gl, canvas, prog, loc} = engine();
    const u = (n: string) => (loc[n] ??= gl.getUniformLocation(prog, n));
    const one = (n: string, v: number) => gl.uniform1f(u(n), v); const two = (n: string, v: P2) => gl.uniform2f(u(n), v[0], v[1]);
    gl.viewport(0, GH - h, w, h); gl.clearColor(0, 0, 0, 0); gl.disable(gl.BLEND); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, textures.get(rig.src)!);
    two('size', [w, h]); two('at', [x - left, y - top]); one('w', size); gl.uniform4f(u('crop'), rig.crop[0], rig.crop[1], rig.crop[2], rig.crop[3]); one('face', rig.face); two('base', rig.base); two('neck', rig.neck); two('skull', rig.skull); two('head', rig.head);
    two('hinge', rig.hinge); one('upper', rig.upper); one('lower', rig.lower); gl.uniform4f(u('combLine'), rig.comb[0][0], rig.comb[0][1], rig.comb[1][0], rig.comb[1][1]);
    two('wattleP', rig.wattle); two('swingP', rig.swing); one('reach', rig.reach); two('eye', rig.eye); one('lid', rig.lid);
    one('tilt', pose.tilt); one('rise', pose.rise); one('nod', pose.nod); one('jaw', Math.max(rig.shut, pose.jaw)); gl.uniform1fv(u('comb'), new Float32Array(pose.comb)); gl.uniform1fv(u('cuts'), new Float32Array(rig.cuts)); gl.uniform1fv(u('slant'), new Float32Array(rig.slant ?? [0, 0, 0, 0, 0, 0, 0])); one('soft', rig.soft); one('lean', pose.lean); one('wattle', pose.wattle); one('time', pose.time); one('puff', pose.puff); one('blink', pose.blink);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const c = ref.current.getContext('2d')!; c.clearRect(0, 0, w, h); c.drawImage(canvas, 0, 0, w, h, 0, 0, w, h);
    if (hold !== null && !freed.current) { freed.current = true; continueRender(hold); }
  });
  return <canvas data-bird={JSON.stringify({src: rig.src, x, y, size, box: [left, top, w, h], rig, pose})} ref={ref} width={w} height={h} style={{position: 'absolute', left, top, width: w, height: h, ...style}} />;
};
