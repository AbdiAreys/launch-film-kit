import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {App} from '../../src/engine/app/core';
import {assets} from '../../src/engine/assets';
import {Bird} from './shots/Bird';
import {Dawn} from './shots/Dawn';
import {End} from './shots/End';
import {Face} from './shots/Face';
import {Hear} from './shots/Hear';
import {Map} from './shots/Map';
import {Who} from './shots/Who';
import {Wood} from './shots/Wood';
import {DAWN, NIGHT} from './theme';
import {T, type ShotId} from './timing';

const {Mix} = assets('churr');
const SHOTS: Record<ShotId, React.FC<{f: number}>> = {
  wood: Wood,
  hear: Hear,
  face: Face,
  who: Who,
  bird: Bird,
  map: Map,
  dawn: Dawn,
  end: End,
};
/** The sun comes up between two shots, and the product's light theme with it. */
const LIGHT: readonly ShotId[] = ['dawn', 'end'];

const At: React.FC<{id: ShotId}> = ({id}) => {
  const Shot = SHOTS[id];
  const f = useCurrentFrame();
  return <App skin={LIGHT.includes(id) ? DAWN : NIGHT}><Shot f={f} /></App>;
};

/** Churr: what you hear is what is drawn. */
export const Film: React.FC = () => (
  <AbsoluteFill style={{background: NIGHT.ground, overflow: 'hidden'}}>
    {(Object.keys(SHOTS) as ShotId[]).map((id) => (
      <Sequence key={id} name={id} from={T[id].from} durationInFrames={T[id].to - T[id].from}>
        <AbsoluteFill style={{overflow: 'hidden'}}><At id={id} /></AbsoluteFill>
      </Sequence>
    ))}
    <Mix />
  </AbsoluteFill>
);
