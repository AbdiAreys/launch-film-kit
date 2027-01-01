import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {flowBox, go} from '../../src/engine/flow';
import {lerp} from '../../src/engine/motion';
import {Pictures} from '../../src/engine/puppet';
import {Shutter} from '../../src/engine/Shutter';
import {BALL, Eye, KI, pupilR} from './Eye';
import {C, H, Mix, PICTURES, W} from './kit';
import {Mara, OPEN, TILE} from './Mara';
import {EYE, EYE_R, Night} from './Night';
import {Page, pageScale} from './Page';
import {Row} from './Row';
import {E} from './timing';

const START = EYE_R / (BALL * KI); // the eye in the row, against the eye as high as the frame

const All: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= E.row - 7) return <Row f={f} />;
  // into the eye, and on into its pupil
  const t = go(f, E.near, 0.34);
  const near = Math.exp(lerp(Math.log(START), 0, t));
  const inside = go(f, E.page, 0.36);
  const zoom = near * Math.exp(lerp(0, Math.log(7), inside));
  const x = lerp(EYE[0], W / 2, t); const y = lerp(EYE[1], H / 2, t);
  const row = near / START;
  const s = pageScale(f);
  return (
    <AbsoluteFill style={{background: C.page}}>
      {near < 0.985 && <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${x - EYE[0] * row}px, ${y - EYE[1] * row}px) scale(${row})`}}><Night f={f} /></AbsoluteFill>}
      {f >= E.near - 8 && f < E.page + 14 && <Eye f={f} x={x} y={y} zoom={zoom} />}
      {f >= E.near + 4 && f < E.mara + 14 && (
        <AbsoluteFill style={f < E.page + 14 ? {clipPath: `circle(${pupilR(f, zoom) - 1}px at ${W / 2}px ${H / 2}px)`} : undefined}>
          <AbsoluteFill style={{background: C.page, opacity: go(f, E.page - 3, 0.7)}} />
          <AbsoluteFill style={{transform: `scale(${s})`, opacity: 0.9 * go(f, E.near + 12, 0.6) + 0.1 * inside}}><Page f={f} mara={f < E.mara - 8} /></AbsoluteFill>
        </AbsoluteFill>
      )}
      {f >= E.mara - 8 && <Mara f={f} box={flowBox(f, [[0, TILE], [E.mara, OPEN]], 0.34)} />}
    </AbsoluteFill>
  );
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Pictures names={PICTURES}>
      <Shutter samples={12} when={[[0, 10], [E.up1 - 4, E.up1 + 8], [E.search - 5, E.search + 9], [E.down2 - 4, E.down2 + 7], [E.up2 - 4, E.up2 + 8], [E.checkout - 5, E.checkout + 9], [E.down3 - 4, E.down3 + 7], [E.near - 5, E.near + 11], [E.page - 5, E.page + 11], [E.beak - 4, E.beak + 8], [E.turn - 4, E.turn + 7], [E.peck - 3, E.back + 11], [E.mara - 5, E.mara + 11], [E.seven - 5, E.seven + 11], [E.row - 5, E.row + 11], [E.name - 4, E.name + 12]]}>
        <All />
      </Shutter>
    </Pictures>
    <Mix />
  </AbsoluteFill>
);
