import React from 'react';
import {Rolled} from '../../../src/engine/Planted';
import {ease, ramp} from '../../../src/engine/motion';
import {LABEL_X} from '../plan';
import {C, say, W} from '../theme';
import {AT} from '../timing';
import {Print} from './Print';

const BASE = -56;
/** The right edge of the frame while the list is in it, less the margin. */
const EDGE = W - 1422 + LABEL_X;

/** What is played tonight and what time it is, on the table above the parts. */
export const Header: React.FC<{f: number}> = ({f}) => (
  <>
    <Print y={BASE} style={say(44)} x={LABEL_X}>Symphony in G</Print>
    <Print y={BASE} style={say(34, {color: C.quiet})} x={392}>Marthe Solberg</Print>
    <Print y={BASE} style={say(34, {color: C.quiet})} right={EDGE + 160}>Concert 19:30</Print>
    <Print y={BASE} style={say(44)} right={EDGE}>18:5<Rolled k={ramp(f, AT.all.done - 2, AT.all.done + 9, ease.inOut)} from="2" to="3" /></Print>
  </>
);
