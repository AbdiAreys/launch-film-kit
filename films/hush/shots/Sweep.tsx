import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {useWidths} from '../../../src/engine/measure';
import {ease, lerp, ramp} from '../../../src/engine/motion';
import {Beat} from '../../../src/engine/type';
import {Ground, say} from '../kit';
import {C, H, UI, W, uiFont} from '../theme';
import {T} from '../timing';
import {BannerStack} from './Calm';

// One amber bar sweeps the buried frame clean with a cut, leaving the held count on night. Then eighteen frames of
// true black, and the name cuts in on the beat.

const TAG = '47 held until 12:30';

const HeldTag: React.FC = () => {
  const w = useWidths([{text: TAG, font: uiFont(30, 600)}]);
  if (!w) return null;
  const padX = 24;
  const bw = w[0] + padX * 2;
  return (
    <div
      style={{
        position: 'absolute',
        left: (W - bw) / 2,
        top: H / 2 - 27,
        width: bw,
        height: 54,
        borderRadius: 4,
        background: C.amber,
        color: C.night,
        fontFamily: UI,
        fontWeight: 600,
        fontSize: 30,
        lineHeight: '54px',
        textAlign: 'center',
        whiteSpace: 'nowrap',
      }}
    >
      {TAG}
    </div>
  );
};

export const Sweep: React.FC = () => {
  const f = useCurrentFrame();
  const {sweep, lock, black, name} = T.sweep.events;

  if (f >= name) {
    return (
      <Ground color={C.night} grain={0.04}>
        <Beat words={['Hush.']} at={[name]} style={say(220)} x={W / 2} y={628} />
      </Ground>
    );
  }
  if (f >= black) return <AbsoluteFill style={{background: C.black}} />;
  if (f >= lock) {
    return (
      <Ground color={C.night} grain={0.04}>
        <HeldTag />
      </Ground>
    );
  }

  const sweeping = f >= sweep;
  const p = sweeping ? ramp(f, sweep, 12, ease.snap) : 0;
  const barY = lerp(0, H, p);
  return (
    <Ground color={C.night} grain={0.04}>
      <BannerStack f={143} maskY={sweeping ? barY : -Infinity} />
      {sweeping && f <= 12 ? <div style={{position: 'absolute', left: 0, top: barY, width: W, height: 12, background: C.amber}} /> : null}
    </Ground>
  );
};
