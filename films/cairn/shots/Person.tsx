import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {ease, lerp, ramp} from '../../../src/engine/motion';
import {Ground, Say} from '../kit';
import {stone} from '../mark';
import {C, H, W, photo} from '../theme';
import {T} from '../timing';

// Who it is for: someone new, who reads the trail instead of asking again. A stone as big as a wall stands behind them.

const X = 1440; // the middle of the stone
const HEIGHT = 1250; // taller than the frame, so the photo's own lower edge is never seen

export const Person: React.FC = () => {
  const f = useCurrentFrame();
  const {day, why} = T.person.events;
  const s = stone('top');
  const img = photo('person-api');
  const arrive = ramp(f, 0, 10, ease.out);
  const drift = f / 72;
  return (
    <Ground>
      {/* the stone slides in behind and keeps going a little; the person moves less: that is the depth */}
      <svg width={1120} height={860} viewBox={`${s.cx - s.w / 2} ${s.cy - s.h / 2} ${s.w} ${s.h}`} preserveAspectRatio="none" style={{position: 'absolute', left: X - 420 + lerp(220, 0, arrive) - 40 * drift, top: 150, overflow: 'visible'}}>
        <path d={s.d} fill={C.blaze} />
      </svg>
      {img?.width && img.height ? (
        <Img
          src={staticFile(img.file)}
          style={{position: 'absolute', height: HEIGHT, width: (HEIGHT * img.width) / img.height, left: W + 24 - (HEIGHT * img.width) / img.height + lerp(80, 0, arrive) - 16 * drift, top: 44 + lerp(26, 0, arrive)}}
        />
      ) : null}
      <Say words={['Day', 'one.']} land={[day, day + 7]} size={220} x={110} y={470} />
      {/* each line drops out from under the one above it, not through it */}
      {[
        {words: ['Already'], land: [why], top: 524, y: 668},
        {words: ['knows', 'why.'], land: [why + 6, why + 12], top: 706, y: 822},
      ].map((l) => (
        <div key={l.top} style={{position: 'absolute', left: 0, top: l.top, width: W, height: H - l.top, overflow: 'hidden'}}>
          <Say words={l.words} land={l.land} size={150} x={116} y={l.y - l.top} />
        </div>
      ))}
    </Ground>
  );
};
