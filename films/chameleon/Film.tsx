import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {assets} from '../../src/engine/assets';
import {Shutter} from '../../src/engine/Shutter';
import {Branch} from './Branch';
import {Call, Controls} from './Call';
import {Pictures} from '../../src/engine/puppet';
import {Others} from './Joined';
import {One} from './One';
import {C, PICTURES, pic} from './theme';
import {E} from './timing';

const {Mix} = assets('chameleon');

const All: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.ink}}>
      {f < E.call && <One />}
      {f >= E.call && f < E.step + 15 && <Call f={f} />}
      {f >= E.step && <Branch f={f} />}
      <Others f={f} />
      {f >= E.call && f < E.step + 15 && <Controls f={f} />}
    </AbsoluteFill>
  );
};
export const Film: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Pictures names={PICTURES.map(pic)}>
      <Shutter samples={12} when={[[0, E.hit + 2], [E.pull, E.shut + 4], [E.out - 2, E.land + 6], [E.gold + 5, E.gold + 20], [E.call - 9, E.call + 16], [E.reach, E.si + 10], [E.step, E.step + 23], [E.cette - 1, E.cette + 13], [E.essa - 1, E.essa + 13], [E.name - 3, E.name + 17], [E.joins, E.joins + 19]]}>
        <All />
      </Shutter>
    </Pictures>
    <Mix />
  </AbsoluteFill>
);
