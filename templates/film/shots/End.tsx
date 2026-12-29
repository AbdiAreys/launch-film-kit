import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ramp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {Line} from '../../../src/engine/type';
import {Button, Ground, HOME, Jobs, land, say, strike} from '../kit';
import {C, NAME, W} from '../theme';
import {T} from '../timing';

// All of them, done, come round the name on one beat, and go on by one place a beat to the last frame. The name is on the button that did it.
const {name, line} = T.end.events;
const TAG = 'What it is, in five words';

export const End: React.FC = () => (
  <Shutter when={[[0, 999]]} samples={12}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const t = T.end.from + f;
  const lit = ramp(f, name + 2, name + 12, strike);
  const second = ramp(f, line, line + 10, strike);
  return (
    <Ground t={t}>
      <Jobs t={t} />
      <Button {...HOME} r={308 * ramp(f, name - 1, name + 9, land)} bare />
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${W - 640 - 640 * lit}px 0 0)`}}>
        {/* a long name is set smaller, so that it stays on the button */}
        <Line words={[NAME]} at={0} style={say(Math.min(118, 900 / NAME.length), {color: C.night})} x={HOME.x} y={552} enter={{how: 'cut'}} />
      </div>
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${W - 640 - 640 * second}px 0 0)`}}>
        <Line words={TAG.split(' ')} at={0} stagger={0} style={say(48, {color: C.night})} x={HOME.x} y={628} enter={{how: 'cut'}} />
      </div>
    </Ground>
  );
};
