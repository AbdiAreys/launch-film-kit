// What we push: each part is a photographed material cut to shape, drawn in millimetres from the bar, and set at its own height over the
// street. The heights do the rest: when the eye goes down, the phone rushes up and the wheels hardly move.
import React from 'react';
import {ease, ramp} from '../../src/engine/motion.ts';
import {Phone, SCREEN} from './Phone.tsx';
import type {Src} from './Street.tsx';
import {C} from './theme.ts';
import {at} from './timing.ts';
import {breath, eye, rough, scaleAt, seenAt, shaken, slosh, walked, wind} from './walk.ts';

const MM = 1000;
/** The round corners of the cot, in millimetres: the blanket in it, its side, its rim. */
const COT = {in: 104, side: 118, rim: 120};
/** One layer at a height. `loose` is how much of the knocks reaches it: the wheels take them all, the blanket is on springs. */
const At: React.FC<{f: number; z: number; loose?: number; children: React.ReactNode}> = ({f, z, loose = 1, children}) => {
  const s = shaken(f);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `${seenAt(eye(f), z, MM)} translate(${s.x * loose * MM}px, ${s.up * loose * MM}px) rotate(${s.turn * loose}deg)`}}>{children}</div>
  );
};
const box = (x: number, y: number, w: number, h: number): React.CSSProperties => ({position: 'absolute', left: x, top: y, width: w, height: h});
const cloth = (src: string, tile: number): React.CSSProperties => ({backgroundImage: `url(${src})`, backgroundSize: `${tile}px ${tile}px`});
/** The leaves' shade goes over the pram as well as over the path: the same picture, pinned to the street, and two branches of it as in Street.tsx. */
const Leaves: React.FC<{f: number; src: Src}> = ({f, src}) => (
  <>
    {[0, 1].map((tree) => (
      <div key={tree} style={{position: 'absolute', inset: -60, ...cloth(src('shade'), 900), backgroundPosition: `180px ${walked(f) * MM + 60}px`, transformOrigin: '1600px 60%', transform: `rotate(${0.75 * wind(f, tree)}deg)`, mixBlendMode: 'multiply', opacity: 0.5 * ramp(f, at('choose', 'smooth') + 10, at('quiet', 'rise') + 22, ease.sway) * (1 - 0.35 * ramp(f, at('home', 'slabs') - 6, at('home', 'slabs') + 24, ease.sway))}} />
    ))}
  </>
);

const Wheel: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => (
  <div style={{...box(x - 23, y - 115, 46, 230), borderRadius: 18, overflow: 'hidden', background: '#1B1D1F'}}>
    {/* the tread comes over the top and goes down in front */}
    <div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.13) 0 7px, transparent 7px 23px)', backgroundPosition: `0 ${-(walked(f) * MM) % 23}px`}} />
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(0,0,0,0.65), rgba(255,255,255,0.12) 62%, rgba(0,0,0,0.45)), linear-gradient(0deg, rgba(0,0,0,0.75), transparent 30%, transparent 70%, rgba(0,0,0,0.75))'}} />
  </div>
);

/** Soft folds: a lit side and a dark side, close together. */
const Folds: React.FC<{lines: readonly string[]; w: number; h: number; wide?: number}> = ({lines, w, h, wide = 16}) => (
  <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
    {lines.map((l) => (
      <g key={l} fill="none" strokeLinecap="round" style={{filter: `blur(${wide * 0.42}px)`}}>
        <path d={l} stroke="#5A2E00" strokeOpacity={0.36} strokeWidth={wide} transform={`translate(${-wide * 0.45} ${wide * 0.2})`} />
        <path d={l} stroke="#FFF3C8" strokeOpacity={0.34} strokeWidth={wide * 0.7} transform={`translate(${wide * 0.45} ${-wide * 0.15})`} />
      </g>
    ))}
  </svg>
);

const Blanket: React.FC<{f: number; src: Src}> = ({f, src}) => {
  // the middle rises, and at the door the folds at the foot are pulled up and let go
  const b = breath(f);
  const up = 16 * b * ramp(f, at('home', 'brake'), at('home', 'stop'), ease.sway);
  return (
    <div style={{...box(128, -905, 394, 745), borderRadius: COT.in, overflow: 'hidden', ...cloth(src('blanket'), 250)}}>
      <Folds w={394} h={745} wide={34} lines={[`M-10 ${690 - up * 0.4}C90 ${640 - up} 130 ${590 - up} 122 500`, `M404 ${640 - up * 0.4}C330 ${610 - up} 300 ${560 - up} 306 470`, `M70 760C150 ${706 - up} 250 ${706 - up} 330 760`]} />
      {/* who lies there, under it */}
      <div style={{position: 'absolute', left: 92, top: 210, width: 214, height: 420, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,250,214,0.62), rgba(255,240,180,0.2) 62%, transparent)', filter: 'blur(10px)', transform: `translate(10px, -6px) scale(${1 + 0.035 * b}, ${1 + 0.02 * b})`, mixBlendMode: 'soft-light'}} />
      <div style={{position: 'absolute', left: 74, top: 200, width: 226, height: 440, borderRadius: '50%', boxShadow: `inset ${16 + 6 * b}px ${8 + 3 * b}px 38px -8px rgba(84,40,0,0.62)`, filter: 'blur(9px)'}} />
      {/* the edge is turned back */}
      <div style={{position: 'absolute', left: -10, right: -10, top: 205, height: 74, ...cloth(src('blanket'), 170), filter: 'brightness(1.16) saturate(0.72)', boxShadow: '-5px 9px 14px rgba(60,28,0,0.6), inset 0 3px 5px rgba(255,255,255,0.4)', borderRadius: '0 0 60px 60px / 0 0 26px 26px'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: COT.in, boxShadow: 'inset 16px 0 26px rgba(70,34,0,0.55), inset -8px -8px 18px rgba(255,240,190,0.35)'}} />
      <Leaves f={f} src={src} />
    </div>
  );
};

const HOOD = 'M80 -560V-800Q80 -1000 325 -1000T570 -800V-560Q325 -625 80 -560Z';
const Hood: React.FC<{f: number; src: Src}> = ({f, src}) => (
  <div style={{position: 'absolute', left: 0, top: 0, filter: 'drop-shadow(-10px 14px 14px rgba(15,22,38,0.55))'}}>
    <div style={{...box(80, -1000, 490, 440), clipPath: `path('${HOOD.replace(/(-?\d+) (-?\d+)/g, (_, x, y) => `${+x - 80} ${+y + 1000}`).replace(/V(-\d+)/g, (_, y) => `V${+y + 1000}`)}')`, ...cloth(src('hood'), 260)}}>
      <Folds w={490} h={440} wide={22} lines={['M10 300Q245 190 480 300', 'M10 180Q245 70 480 180']} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(80deg, rgba(8,14,20,0.6), transparent 34%, rgba(255,255,235,0.16) 72%, rgba(8,14,20,0.2)), linear-gradient(0deg, rgba(255,255,235,0.12), transparent 14%)'}} />
      <Leaves f={f} src={src} />
    </div>
  </div>
);

/** A cup of coffee as a spirit level: it moves with the last knocks, and lies still on the path. */
const Cup: React.FC<{f: number}> = ({f}) => {
  const [r, s] = [rough(f), shaken(f)];
  const still = Math.exp(-Math.max(0, f - at('home', 'stop')) / 40);
  const rings = Math.max(r, f < at('home', 'brake') ? 0 : 0.4 * still * ramp(f, at('home', 'brake'), at('home', 'stop')));
  const lean = {x: 4.5 * r * Math.sin(f * 0.83), y: 4 * r * Math.sin(f * 0.61 + 1) + s.up * 500 - 5 * slosh(f)};
  return (
    <svg width={130} height={130} viewBox="-65 -65 130 130" style={{position: 'absolute', left: 236 - 65, top: -72 - 65, overflow: 'visible'}}>
      <defs>
        <radialGradient id="coffee" cx="0.62" cy="0.4" r="0.75"><stop offset="0" stopColor="#A8703F" /><stop offset="0.55" stopColor="#7C4A25" /><stop offset="1" stopColor="#3F2110" /></radialGradient>
        <linearGradient id="rim" x1="1" y1="0.2" x2="0" y2="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#C2C0B8" /></linearGradient>
        <clipPath id="in"><circle r="37" /></clipPath>
      </defs>
      <circle r="47" fill="none" stroke="#23272A" strokeWidth="11" />
      <rect x="-9" y="44" width="18" height="34" fill="#23272A" />
      <circle r="42.5" fill="url(#rim)" />
      <circle r="38.5" fill="#8E877A" />
      <g clipPath="url(#in)">
        <rect x="-40" y="-40" width="80" height="80" fill="#2A150A" />
        <ellipse cx={lean.x} cy={lean.y} rx={36.5} ry={36.5} fill="url(#coffee)" />
        {[0, 1, 2].map((i) => {
          const u = (((f / 15 + i / 3) % 1) + 1) % 1;
          return <circle key={i} cx={lean.x * 1.4} cy={lean.y * 1.4} r={4 + 33 * u} fill="none" stroke="#E3B588" strokeWidth={2.6} opacity={0.85 * rings * (1 - u) * Math.min(1, u * 5)} />;
        })}
        <path d="M8 -27A29 29 0 0 1 28 -5" fill="none" stroke="#F3D9BD" strokeOpacity="0.55" strokeWidth="3.4" strokeLinecap="round" transform={`translate(${lean.x * 1.8} ${lean.y * 1.8})`} />
        <circle r="37" fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="5" />
      </g>
    </svg>
  );
};

const Bar: React.FC<{src: Src}> = ({src}) => (
  <>
    <div style={{...box(38, -16, 620, 32), borderRadius: 16, overflow: 'hidden', ...cloth(src('leather'), 120), boxShadow: '-3px 6px 9px rgba(10,14,24,0.5)'}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,226,190,0.12), rgba(255,226,190,0.42) 26%, transparent 52%, rgba(10,4,0,0.72))'}} />
      <div style={{position: 'absolute', left: 20, right: 0, top: 15, borderTop: '1.6px dashed rgba(255,226,180,0.85)'}} />
    </div>
    <div style={{...box(30, -17, 17, 34), borderRadius: 7, background: 'linear-gradient(180deg, #8F979A, #F2F4F3 28%, #6C7477 60%, #24282A)'}} />
  </>
);

/** The two tubes from the bar down to the cot: they join two heights, so each end is put where the eye sees it. */
const Arms: React.FC<{f: number}> = ({f}) => {
  const [e, s] = [eye(f), shaken(f)];
  const seen = (x: number, y: number, z: number) => [960 + (x + s.x - e.x) * scaleAt(e, z), 540 + (y + s.up - e.y) * scaleAt(e, z)];
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {[0.075, 0.575].map((x) => {
        const [[ax, ay], [bx, by], wide] = [seen(x, 0, 1), seen(x, -0.23, 0.78), 0.026 * scaleAt(e, 0.9)];
        return (
          <g key={x} fill="none" strokeLinecap="round">
            <path d={`M${ax} ${ay}L${bx} ${by}`} stroke="#23282B" strokeWidth={wide} />
            <path d={`M${ax + wide * 0.14} ${ay}L${bx + wide * 0.14} ${by}`} stroke="#7F888B" strokeWidth={wide * 0.32} />
          </g>
        );
      })}
    </svg>
  );
};

export const Pram: React.FC<{f: number; src: Src; font: string}> = ({f, src, font}) => {
  const glass = 71 / SCREEN.w;
  return (
    <>
      <At f={f} z={0.2} loose={1.3}>
        {[-130, -786].map((y) => [35, 615].map((x) => <Wheel key={`${x}${y}`} f={f} x={x} y={y} />))}
        <div style={{...box(20, -142, 610, 22), background: 'linear-gradient(180deg, #50585B, #1A1D1F)', borderRadius: 8}} />
        <div style={{...box(20, -798, 610, 22), background: 'linear-gradient(180deg, #50585B, #1A1D1F)', borderRadius: 8}} />
      </At>
      {/* the side of the cot: the same outline at rising heights */}
      {[0.5, 0.54, 0.58, 0.62, 0.66, 0.7, 0.74].map((z) => (
        <At key={z} f={f} z={z} loose={0.8}><div style={{...box(114, -920, 422, 774), borderRadius: COT.side, ...cloth(src('hood'), 260), filter: `brightness(${0.34 + (z - 0.5) * 1.1})`}} /></At>
      ))}
      <At f={f} z={0.78} loose={0.8}>
        <div style={{...box(110, -924, 430, 782), borderRadius: COT.rim, overflow: 'hidden', ...cloth(src('hood'), 260), boxShadow: 'inset 0 0 12px rgba(0,0,0,0.4)'}}><Leaves f={f} src={src} /></div>
        <Blanket f={f} src={src} />
      </At>
      <At f={f} z={0.98} loose={0.9}><Hood f={f} src={src} /></At>
      <Arms f={f} />
      <At f={f} z={1}>
        <Cup f={f} />
        <Bar src={src} />
      </At>
      <At f={f} z={1.03} loose={1.1}>
        {/* the holder, and the phone in it */}
        <div style={{...box(78, -52, 94, 60), borderRadius: 9, background: 'linear-gradient(90deg, #14171A, #3A4145 60%, #1B1F21)', boxShadow: '-6px 8px 12px rgba(10,14,24,0.6)'}} />
        <div style={{...box(86, -100, 78, 156.6), borderRadius: 13, background: 'linear-gradient(120deg, #8E9698, #2B3032 30%, #1A1D1F 70%, #7B8386)', boxShadow: '-7px 10px 16px rgba(10,14,24,0.55)'}}>
          <div style={{...box(1.4, 1.4, 75.2, 153.8), borderRadius: 11.8, background: '#0B0D0E'}} />
          <div style={{...box(3.5, 3.5, 71, SCREEN.h * glass), borderRadius: 9.6, overflow: 'hidden', background: C.ink}}>
            <div style={{position: 'absolute', left: 0, top: 0, transform: `scale(${glass})`, transformOrigin: '0 0', width: SCREEN.w, height: SCREEN.h}}><Phone f={f} font={font} /></div>
          </div>
        </div>
      </At>
    </>
  );
};
