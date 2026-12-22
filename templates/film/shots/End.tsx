import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, ramp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {share} from '../../../src/engine/stretch';
import {Line} from '../../../src/engine/type';
import {Ground, Word, say} from '../kit';
import {C, H, NAME, PAIRS, W} from '../theme';
import {T} from '../timing';

// The end card: the name takes the whole frame, then makes room for what the product is, in five words, and where to get it. Nothing
// comes after it. The last thing of the chain should turn into the name or the mark; here the name only pushes in.
export const End: React.FC = () => {
  const {land, line} = T.end.events;
  return (
    <Shutter when={[[0, land + 16], [line - 6, line + 10]]}>
      <Card />
    </Shutter>
  );
};

const Card: React.FC = () => {
  const f = useCurrentFrame();
  const {land, line, url} = T.end.events;
  const [name, rest] = share([1, 0.5 * ramp(f, line - 6, line + 8, ease.inOut)], 0, H);
  return (
    <Ground color={C.paper}>
      <Word text={NAME} y={name.at} h={name.size} at={land} f={f} ground={PAIRS[0][0]} ink={PAIRS[0][1]} />
      {rest.size > 200 && (
        <>
          <Line words={['What', 'it', 'is,', 'in', 'five', 'words.']} at={line + 3} stagger={2} style={say(92, {weight: 700})} x={W / 2} y={rest.at + 165} />
          <Line words={['yourproduct.com']} at={[url]} style={say(54)} x={W / 2} y={rest.at + 268} enter={{how: 'mask'}} />
        </>
      )}
    </Ground>
  );
};
