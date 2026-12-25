// One frame of the film, from a frame number. There is one street, one pram and one eye, and no cut.
import React from 'react';
import {Pram} from './Pram.tsx';
import {Shadow, Street, type Src} from './Street.tsx';
import {eye, seenAt} from './walk.ts';

export const Picture: React.FC<{f: number; font: string; src: Src}> = ({f, font, src}) => (
  <div style={{position: 'absolute', inset: 0, overflow: 'hidden', isolation: 'isolate', background: '#23282A'}}>
    <Street f={f} src={src} font={font} />
    <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: seenAt(eye(f), 0, 1000), mixBlendMode: 'multiply'}}><Shadow f={f} /></div>
    <Pram f={f} src={src} font={font} />
  </div>
);
