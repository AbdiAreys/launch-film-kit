import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Said} from '../kit';
import {C, NAME, Shot3D} from '../theme';
import {T} from '../timing';

const E = T.name.events;
/** The frame of marks.py that this shot begins on. */
export const REST = 144;
export const Name: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Shot3D name="marks" i={REST + f} />
      <Said f={f} center lines={[NAME]} from={E.name} to={999} y={520} size={230} color={C.ink} weight={800} />
      <Said f={f} center lines={['Your AI agent makes your launch film.']} from={E.line} to={999} y={786} size={72} color={C.ink} weight={650} />
      <Said f={f} center lines={['Free and open source:  github.com/AbdiAreys/launch-film-kit']} from={E.url} to={999} y={890} size={48} color={C.ink} weight={600} />
    </AbsoluteFill>
  );
};
