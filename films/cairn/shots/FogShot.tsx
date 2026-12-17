import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fog} from '../../../src/engine/Fog';
import {Grain} from '../../../src/engine/Grain';
import {ease, pop, ramp} from '../../../src/engine/motion';
import {C, H, Photo, UI, W} from '../theme';
import {T} from '../timing';

// Talk is fog. Four messages, each nearer than the last, each lost behind the bank of fog the next one brings.

const SAID = [
  {who: 'June', text: 'Wait, didn’t we kill annual?', x: 250, y: 210, size: 62},
  {who: 'Tom', text: 'Wasn’t that Q3?', x: 1150, y: 330, size: 72},
  {who: 'Priya', text: 'It’s in the doc.', x: 270, y: 520, size: 88},
  {who: 'Tom', text: 'Which doc?', x: 1010, y: 712, size: 116},
];

export const FogShot: React.FC = () => {
  const f = useCurrentFrame();
  const at = T.fog.events.msg;
  return (
    <AbsoluteFill style={{background: '#B9C1BE', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1.04 + f * 0.0011})`, transformOrigin: '42% 60%'}}>
        <Photo name="fog" w={W} h={H} fy={0.45} />
      </div>
      <Fog opacity={0.55} speed={1.2} zoom={1.7} offset={400} />
      {SAID.map((m, i) => {
        if (f < at[i]) return null;
        const p = pop(f, at[i]);
        const next = at[i + 1] ?? 999;
        const lost = ramp(f, next - 4, next + 16, ease.inOut);
        const drift = (f - at[i]) * (0.25 + i * 0.22);
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: 'absolute',
                left: m.x,
                top: m.y,
                transform: `translate(${-drift}px, 0) scale(${0.9 + 0.1 * p})`,
                transformOrigin: '0% 100%',
                filter: lost > 0 ? `blur(${lost * (5 + i * 2)}px)` : undefined,
                fontFamily: UI,
                color: C.slate,
              }}
            >
              <div style={{fontSize: Math.max(40, m.size * 0.5), fontWeight: 600, color: C.stone, marginBottom: m.size * 0.22, marginLeft: 2}}>{m.who}</div>
              <div
                style={{
                  background: C.card,
                  borderRadius: 6,
                  padding: `${m.size * 0.42}px ${m.size * 0.6}px`,
                  fontSize: m.size,
                  lineHeight: 1.15,
                  fontWeight: 500,
                  letterSpacing: '-0.02em',
                  whiteSpace: 'nowrap',
                  boxShadow: `0 ${m.size * 0.18}px ${m.size * 0.7}px rgba(28,32,35,0.18)`,
                }}
              >
                {m.text}
              </div>
            </div>
            {i < 3 ? <Fog opacity={0.86 * lost} speed={2 + i * 1.6} zoom={1.5 + i * 0.35} offset={700 + i * 910} /> : null}
          </React.Fragment>
        );
      })}
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};
