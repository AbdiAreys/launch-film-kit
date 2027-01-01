import React from 'react';
import {rand} from '../../src/engine/motion';
import {C, abs, say} from './kit';

/** Where line 214 stands when it is as large as the frame: the eye never has to look for it. */
export const L = {x: 252, y: 269, h: 232, pad: 68, size: 146, w: 1590};

/** The days the team has written something: from the first one to this morning. */
export const YEARS = {from: 2016.42, to: 2026.98};
/** The past of a file, at the foot of the window: a mark for everything that was ever written about it. */
export const Past: React.FC<{w: number; h: number; at: number; gap?: number; size?: number}> = ({w, h, at, gap = 13, size = 30}) => {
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
      <div style={{...abs(pin - size * 0.07, -h * 0.34, Math.max(2, size * 0.14), h * 1.34), background: C.ink, borderRadius: 4}} />
      <div style={{...abs(pin - size * 0.42, -h * 0.34 - size * 0.4, size * 0.84, size * 0.84), background: C.ink, borderRadius: size}} />
    </div>
  );
};
