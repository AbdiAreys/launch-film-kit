// The small line under the word: typed as it is spoken, the way a caption is.
import React from 'react';
import {fontOf} from './font';
import {C} from './theme';
import {E} from './timing';

const LINES = [
  {text: 'Osaka says', from: -12, to: E.shut - 2, ink: C.cream, x: 1012},
  {text: 'Lyon hears', from: E.land - 3, to: E.sim - 4, ink: C.crimson, x: 1000},
  {text: 'São Paulo hears', from: E.sim + 2, to: E.call - 8, ink: C.lemon, x: 1000},
];
export const Say: React.FC<{f: number}> = ({f}) => (
  <>
    {LINES.map((l) => {
      if (f < l.from || f > l.to + 5) return null;
      const n = Math.min(Math.floor((f - l.from) * 1.6), l.text.length); const gone = Math.max(0, Math.floor((f - l.to) * 3));
      return <div key={l.text} style={{position: 'absolute', left: l.x, top: 150, fontFamily: fontOf, fontSize: 58, lineHeight: 1, color: l.ink, whiteSpace: 'pre'}}><span style={{opacity: 0}}>{l.text.slice(0, gone)}</span>{l.text.slice(gone, n)}</div>;
    })}
  </>
);
