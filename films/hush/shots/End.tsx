import React from 'react';
import {Beat, Line} from '../../../src/engine/type';
import {Ground, say, ui} from '../kit';
import {C, W} from '../theme';
import {T} from '../timing';

// Night. "Hush." is already there on the cut, the amber line rises below it, and the film holds still to the last frame.

const LINE = 'On your clock.';

export const End: React.FC = () => {
  const {word, line} = T.end.events;
  return (
    <Ground color={C.night} grain={0.04}>
      <Beat words={['Hush.']} at={[word]} style={say(240)} x={W / 2} y={536} />
      <Line words={[LINE]} at={[line]} style={ui(64, 600, {color: C.amber})} x={W / 2} y={699} enter={{how: 'rise'}} />
    </Ground>
  );
};
