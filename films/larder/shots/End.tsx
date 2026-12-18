import React from 'react';
import {Line} from '../../../src/engine/type';
import {Ground, say, sayUi} from '../kit';
import {C, NAME, W} from '../theme';
import {T} from '../timing';

// The end card: the name is cut in on the first frame of the shot, the green line rises into place below it, and the
// film holds to the last frame.
const LINE = "Dinner's already in there.";

const WORD_STYLE = say(240, {color: C.ink});
const LINE_STYLE = sayUi(60, {weight: 700, tracking: -0.01, color: C.green});

export const End: React.FC = () => {
  const {word, line} = T.end.events;
  return (
    <Ground color={C.oat}>
      <Line words={[`${NAME}.`]} at={[word]} style={WORD_STYLE} x={W / 2} y={538} enter={{how: 'cut'}} />
      <Line words={[LINE]} at={[line]} style={LINE_STYLE} x={W / 2} y={708} enter={{how: 'rise'}} />
    </Ground>
  );
};
