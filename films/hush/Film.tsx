import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {Calm} from './shots/Calm';
import {Digest} from './shots/Digest';
import {End} from './shots/End';
import {Phone} from './shots/Phone';
import {Slots} from './shots/Slots';
import {Sweep} from './shots/Sweep';
import {C, Mix} from './theme';
import {type ShotId, TIMING} from './timing';

// Every shot in timing.ts needs a component here. Cuts plays them in order, hard cut to hard cut, and the mix plays
// over all of it.
const shots: Record<ShotId, React.FC> = {
  calm: Calm,
  sweep: Sweep,
  slots: Slots,
  phone: Phone,
  digest: Digest,
  end: End,
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.night}}>
    <Cuts timing={TIMING} shots={shots} />
    <Mix />
  </AbsoluteFill>
);
