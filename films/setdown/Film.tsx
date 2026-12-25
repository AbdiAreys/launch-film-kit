import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {ease, ramp} from '../../src/engine/motion';
import {worldAt} from '../../src/engine/place';
import {Shutter} from '../../src/engine/Shutter';
import {Face} from './Mat';
import {cameraAt, LAST, WATCH} from './movement';
import {Watch} from './Parts';
import {C, DARK, MAT, Mix, PALE} from './product';
import {CAMERA, E, LONG, TIMING} from './timing';
import {Tweezers} from './Tweezers';

// One bench, one camera, one light, no cuts. `Cuts` is here so that the film is timed like every other.

/** Far enough to reach every corner of the mat from where the ring begins. */
const ALL = 3000;

const Bench: React.FC = () => {
  const f = useCurrentFrame();
  // the mat goes dark from the part that was forgotten, and pale again from the watch that runs
  const dark = ALL * ramp(f, E.flip, E.flip + LONG.flip, ease.inOut);
  const pale = ALL * ramp(f, E.wipe, E.wipe + LONG.wipe, ease.inOut);
  const from = ([x, y]: readonly [number, number]) => `${x + MAT.w / 2}px ${y + MAT.h / 2}px`;
  const cover: React.CSSProperties = {position: 'absolute', left: -MAT.w / 2, top: -MAT.h / 2, width: MAT.w, height: MAT.h, overflow: 'hidden'};
  const inside = <T extends object>(face: React.ReactElement<T>) => <div style={{position: 'absolute', left: MAT.w / 2, top: MAT.h / 2}}>{face}</div>;
  return (
    <AbsoluteFill style={{background: C.bench, overflow: 'hidden'}}>
      <div style={{position: 'absolute', transformOrigin: '0 0', transform: worldAt(cameraAt(f))}}>
        {/* the mat stands on the bench: a rim, an edge that catches the light, and its shadow */}
        <div style={{position: 'absolute', left: -MAT.w / 2 - MAT.rim, top: -MAT.h / 2 - MAT.rim, width: MAT.w + 2 * MAT.rim, height: MAT.h + 2 * MAT.rim, borderRadius: MAT.round + MAT.rim, background: C.rim, boxShadow: '0 -2px 0 #DAD7CB, 0 7px 0 #67655E, 26px 44px 60px rgba(2, 5, 14, 0.62)'}} />
        <div style={{...cover, borderRadius: MAT.round}}>
          {inside(<Face f={f} t={PALE} />)}
          {dark > 0 && pale < ALL && (
            <div style={{...cover, left: 0, top: 0, clipPath: `circle(${dark}px at ${from(LAST.lay)})`}}>
              {inside(<Face f={f} t={DARK} />)}
            </div>
          )}
          {pale > 0 && pale < ALL && (
            <div style={{...cover, left: 0, top: 0, clipPath: `circle(${pale}px at ${from(WATCH)})`}}>
              {inside(<Face f={f} t={PALE} />)}
            </div>
          )}
          {/* a window somewhere to the upper left */}
          <div style={{...cover, left: 0, top: 0, background: 'linear-gradient(128deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0) 42%, rgba(12, 16, 30, 0.13))'}} />
        </div>
        <Watch f={f} />
        <Tweezers f={f} />
      </div>
    </AbsoluteFill>
  );
};

const Shot: React.FC = () => (
  <Shutter samples={16} when={Object.values(CAMERA)}>
    <Bench />
  </Shutter>
);

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.bench}}>
    <Cuts timing={TIMING} shots={{}} world={Shot} />
    <Mix />
  </AbsoluteFill>
);
