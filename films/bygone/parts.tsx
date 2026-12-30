import React from 'react';
import {clamp01, rand} from '../../src/engine/motion';
import {C, W, abs, bar, code, say} from './kit';
import {LINE, NUMBER} from './lines';

// ------------------------------------------------------------------------ one line of code, as large as a frame
/** Where line 214 stands in every shot that is about it: the eye never has to look for it. */
export const L = {x: 298, y: 290, h: 190, pad: 56, size: 118, w: 1324};
const Num: React.FC<{y: number; n?: number; color?: string}> = ({y, n = NUMBER, color = C.dim}) => <div style={{...abs(0, y, L.x - 44, L.h), ...code(66, color), display: 'flex', alignItems: 'center', justifyContent: 'flex-end'}}>{n}</div>;
export const Line: React.FC<{on?: boolean; gone?: boolean; caret?: boolean; w?: number; text?: string}> = ({on, gone, caret, w = L.w, text = LINE}) => (
  <>
    <Num y={L.y} color={on ? C.ink : C.dim} />
    {on && <div style={{...abs(L.x, L.y, w), ...bar(L.h, C.ink)}} />}
    {!gone && <div style={{...abs(L.x + L.pad, L.y, W, L.h), ...code(L.size, on ? C.black : C.ink), display: 'flex', alignItems: 'center'}}>{text}</div>}
    {caret && <div style={{...abs(L.x + L.pad + (gone ? 0 : LINE.length * L.size * 0.565) + 6, L.y + 26, 7, L.h - 52), background: C.ink}} />}
  </>
);
/** The reason, attached under the line. */
export const Under: React.FC<{text: string; w: number; size?: number; children?: React.ReactNode}> = ({text, w, size = 92, children}) => (
  <div style={{...abs(L.x, L.y + L.h + 14, w), ...bar(L.h, C.reason), overflow: 'hidden'}}>
    <div style={{...abs(L.pad, 0, W, L.h), ...say(size, C.black, 600), display: 'flex', alignItems: 'center'}}>{text}</div>
    {children}
  </div>
);

// ------------------------------------------------------------------------ the past of the file
/** The control of the product: everything the team ever wrote, from the first day to this morning. */
export const YEARS = {from: 2016.42, to: 2026.98};
export const Past: React.FC<{w: number; h: number; at: number; gap?: number; size?: number; ends?: boolean}> = ({w, h, at, gap = 13, size = 30, ends}) => {
  const n = Math.floor(w / gap);
  const X = (t: number) => ((t - YEARS.from) / (YEARS.to - YEARS.from)) * w;
  const pin = Math.min(n - 1, Math.round(X(at) / gap)) * gap + gap * 0.22;
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      {Array.from({length: n}, (_, i) => {
        const seen = i * gap >= pin - gap / 2;
        const tall = 0.24 + 0.34 * rand(i * 3.1) * (0.5 + 0.5 * Math.min(1, i / 30)) + 0.2 * rand(i * 7.7);
        return <div key={i} style={{...abs(i * gap, h * (1 - tall), gap * 0.32, h * tall), borderRadius: gap, background: seen ? '#8C8A86' : '#3A3A3D'}} />;
      })}
      {Array.from({length: 10}, (_, i) => 2017 + i).map((y) => <div key={y} style={{...abs(X(y + 0.5) - 60, h + size * 0.55, 120), ...say(size, Math.floor(at) === y ? C.ink : C.dim, 500), textAlign: 'center'}}>{y}</div>)}
      {ends && <div style={{...abs(0, h + size * 0.55), ...say(size, C.dim, 400)}}>First day</div>}
      <div style={{...abs(pin - size * 0.07, -h * 0.34, Math.max(2, size * 0.14), h * 1.34), background: C.ink, borderRadius: 4}} />
      <div style={{...abs(pin - size * 0.42, -h * 0.34 - size * 0.4, size * 0.84, size * 0.84), background: C.ink, borderRadius: size}} />
    </div>
  );
};
export const unit = clamp01;
