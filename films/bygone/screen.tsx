import React from 'react';
import {C, W, abs, code} from './kit';
import {FILE} from './lines';
import {Past} from './parts';

/** The product's window: one file, and under it its whole past. The rows of the file, the mark and the name are things of the stage. */
export const WIN = {x: 64, y: 44, w: 1300, h: 992};
export const [HEAD, FOOT] = [96, 150];
/** What stands in the window left and right of this stands on one line with the code. */
const EDGE = 42;
export const Head: React.FC = () => (
  <>
    <div style={{...abs(-W, HEAD - 2, 3 * W, 2), background: C.hair}} />
    <div style={{...abs(EDGE, 0, WIN.w - 2 * EDGE, HEAD), ...code(28, C.soft), display: 'flex', alignItems: 'center', justifyContent: 'flex-end'}}>{FILE}</div>
  </>
);
export const Foot: React.FC = () => <div style={abs(EDGE, 14)}><Past w={WIN.w - 2 * EDGE} h={56} at={2026.95} gap={9.6} size={26} /></div>;
