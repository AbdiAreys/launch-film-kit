import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ramp} from '../../../src/engine/motion';
import {Line} from '../../../src/engine/type';
import {Company, World, X, say, strike} from '../kit';
import {C, NAME, W} from '../theme';
import {T} from '../timing';

// The name, on the thing that was there from the first frame: light runs over it and leaves the letters. Then what it is, in five words. Everything the viewer has met is in the
// picture, whole, and goes on climbing to the last frame.
const {name, line} = T.end.events;
const TAG = 'What it is, in five words';

export const End: React.FC = () => {
  const f = useCurrentFrame();
  const lit = ramp(f, name - 1, name + 9, strike);
  const second = ramp(f, line, line + 10, strike);
  return (
    <World t={T.end.from + f}>
      <Company t={T.end.from + f} />
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${W - 520 - 880 * lit}px 0 0)`}}>
        {/* a long name is set smaller, so that it stays on the balloon */}
        <Line words={[NAME]} at={0} style={say(Math.min(132, 1150 / NAME.length), {color: C.cloud})} x={X} y={440} enter={{how: 'cut'}} />
      </div>
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${W - 520 - 880 * second}px 0 0)`}}>
        <Line words={TAG.split(' ')} at={0} stagger={0} style={say(42, {color: C.cloud})} x={X} y={516} enter={{how: 'cut'}} />
      </div>
    </World>
  );
};
