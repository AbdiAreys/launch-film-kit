import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, lerp, ramp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {Line} from '../../../src/engine/type';
import {BIG, Card, Ground, float, pairOf, say, sideOf} from '../kit';
import {C, NAME, W} from '../theme';
import {T} from '../timing';

// The end card: the thing the film followed becomes the mark, in the signal colour; then the name, what the product is in five words, and
// where to get it. Nothing comes after it. Draw your own mark here, and let the last thing of your chain turn into it.
const {land, line, url} = T.end.events;
const LAST = T.things.events.step.length - 1;

export const End: React.FC = () => (
  <Shutter when={[[0, land], [url - 4, url + 10]]}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const [ground, ink] = pairOf(LAST);
  const p = ramp(f, 0, land, ease.inOut);
  return (
    <Ground color={ground}>
      <Card x={lerp(sideOf(LAST), W / 2, p)} y={lerp(float(T.end.from + f), 210, p)} size={lerp(BIG, 200, p)} turn={p + ramp(f, url - 4, url + 10, ease.inOut)} color={p < 0.5 ? ink : C.accent} ink={ground} />
      {/* a long name is set smaller, so it stays inside the frame */}
      <Line words={[NAME]} at={land} style={say(Math.min(300, 2600 / NAME.length), {weight: 700, color: ink})} x={W / 2} y={620} enter={{how: 'mask'}} />
      <Line words={['What', 'it', 'is,', 'in', 'five', 'words.']} at={line} stagger={2} style={say(126, {weight: 700, color: ink})} x={W / 2} y={800} enter={{how: 'mask'}} />
      <Line words={['yourproduct.com']} at={url} style={say(72, {color: ink})} x={W / 2} y={940} enter={{how: 'mask'}} />
    </Ground>
  );
};
