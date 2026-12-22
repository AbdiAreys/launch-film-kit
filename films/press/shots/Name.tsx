import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, lerp, ramp, swell} from '../../../src/engine/motion';
import {PLAIN, Shot3D, TYPE} from '../theme';
import {T} from '../timing';

// The play button the film has followed all along takes off, turns over and is chrome (blender/chrome.py). The name, what the
// thing does and the one line you type open beside it, each letter out of the side the button went to. On the last chord it
// turns over again, and the turn goes through the name as a wave of thin letters.

const E = T.name.events;
const INK = '#101113';
const QUIET = '#55585D';

/** A line whose letters slide out of their own places, one after another. A letter keeps the room of its final weight, so nothing beside it moves. */
const Line: React.FC<{f: number; text: string; from: number; rate: number; x: number; y: number; size: number; high?: number; family: string; weight: number; thin?: number; tight?: number; color: string; wave?: number}> = ({
  f,
  text,
  from,
  rate,
  x,
  y,
  size,
  high = 1.24,
  family,
  weight,
  thin = weight,
  tight = 0,
  color,
  wave,
}) => (
  <div style={{position: 'absolute', left: x, top: y, whiteSpace: 'pre', fontFamily: family, fontWeight: weight, fontSize: size, lineHeight: high, color, fontVariantLigatures: 'none'}}>
    {[...text].map((c, i) => {
      const p = ramp(f, from + i * rate, from + i * rate + 11, ease.out);
      const passing = wave === undefined ? 0 : swell(f, wave + (text.length - i) * 1.3, 5);
      return (
        <span key={i} style={{position: 'relative', display: 'inline-block', marginRight: tight * size, clipPath: p < 1 ? 'inset(-10% -3% -10% -3%)' : undefined}}>
          <span style={{visibility: 'hidden'}}>{c}</span>
          <span style={{position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', justifyContent: 'center', fontWeight: lerp(lerp(thin, weight, p), thin, passing), transform: `translateX(${(1 - p) * 112}%)`}}>{c}</span>
        </span>
      );
    })}
  </div>
);

export const Name: React.FC = () => {
  const f = useCurrentFrame();
  const name = {f, rate: 1.1, x: 104, size: 132, family: PLAIN, weight: 600, thin: 300, tight: -0.032, color: INK};
  const says = {f, rate: 0.45, x: 109, size: 40, family: PLAIN, weight: 400, color: QUIET};
  return (
    <AbsoluteFill>
      <Shot3D name="chrome" i={f} />
      <Line {...name} text="launch" from={E.name} y={388} wave={E.again + 7} />
      <Line {...name} text="film kit" from={E.name + 4} y={520} wave={E.again + 9} />
      <Line {...says} text="Your AI agent makes" from={E.line} y={690} />
      <Line {...says} text="your launch film." from={E.line + 7} y={743} />
      <Line f={f} text="git clone https://github.com/AbdiAreys/launch-film-kit" from={E.clone} rate={0.42} x={109} y={956} size={28} family={TYPE} weight={500} tight={-0.03} color={INK} />
    </AbsoluteFill>
  );
};
