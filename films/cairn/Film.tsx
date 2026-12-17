import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {Answer, Receipt} from './shots/Answer';
import {Ask} from './shots/Ask';
import {Blaze} from './shots/Blaze';
import {Flash} from './shots/Flash';
import {FogShot} from './shots/FogShot';
import {Inline} from './shots/Inline';
import {Settled, Sign} from './shots/Marks';
import {Pages} from './shots/Pages';
import {Person} from './shots/Person';
import {Stack} from './shots/Stack';
import {Table} from './shots/Table';
import {Trail} from './shots/Trail';
import {Hook, Nobody} from './shots/Type';
import {C, Mix} from './theme';
import {type ShotId, TIMING} from './timing';

const shots: Record<ShotId, React.FC> = {
  hook: Hook,
  nobody: Nobody,
  flash: Flash,
  stack: Stack,
  fog: FogShot,
  ask: Ask,
  table: Table,
  pages: Pages,
  blaze: Blaze,
  receipt: Receipt,
  answer: Answer,
  inline: Inline,
  person: Person,
  trail: Trail,
  settled: Settled,
  sign: Sign,
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.lichen}}>
    <Cuts timing={TIMING} shots={shots} />
    <Mix />
  </AbsoluteFill>
);
