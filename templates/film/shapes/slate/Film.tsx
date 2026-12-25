import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {Line} from '../../src/engine/type';
import {ADDRESS, LINE, LOOK, Mix, NAME, say} from './product';
import {Key, Move, Use} from './slate';
import {MOVE, type ShotId, T, TIMING} from './timing';

// The film starts as what was approved: slate/ holds the code of the picked boards. It is the film's own now, so take it apart. What it has in
// common becomes the place (one ground, one light, one camera: docs/native.md#one-place), and the shots become what happens in it.

/** The approved move, and then its last picture until the shot is over. */
const MoveShot: React.FC = () => { // PLACEHOLDER: the opening, from the moment before the move
  const f = useCurrentFrame();
  return <Freeze frame={Math.min(f, MOVE - 1)}><Move /></Freeze>;
};
const UseShot: React.FC = () => <Use />; // PLACEHOLDER: one whole use of the product, from what calls for it to what is different
const KeyShot: React.FC = () => <Key />; // PLACEHOLDER: the one picture, reached and not cut to

const E = T.close.events;
const CloseShot: React.FC = () => ( // PLACEHOLDER: the mark made of something the film had in its hands
  <AbsoluteFill style={{background: LOOK.grounds[0]}}>
    <div style={{position: 'absolute', left: 240, right: 240, top: 600, height: LOOK.rule, background: LOOK.line}} />
    <Line words={[NAME]} at={E.name} style={say(150)} x={240} y={576} align="left" enter={{how: 'mask'}} />
    <Line words={LINE.split(' ')} at={E.line} stagger={2} style={say()} x={240} y={600 + LOOK.size * 1.5} align="left" enter={{how: 'mask'}} />
    <Line words={[ADDRESS]} at={E.address} style={say(LOOK.size, {color: LOOK.accent})} x={240} y={600 + LOOK.size * 2.9} align="left" enter={{how: 'mask'}} />
  </AbsoluteFill>
);

const shots: Record<ShotId, React.FC> = {move: MoveShot, use: UseShot, key: KeyShot, close: CloseShot};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: LOOK.grounds[0]}}>
    <Cuts timing={TIMING} shots={shots} />
    <Mix />
  </AbsoluteFill>
);
