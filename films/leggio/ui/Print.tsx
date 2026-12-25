import React from 'react';
import {baseOf, fontOf, type TypeStyle} from '../../../src/engine/type';

/** Text that is simply there, with its baseline at y: what an interface or a page has printed on it. `right` counts from the right edge. */
export const Print: React.FC<{style: TypeStyle; y: number; x?: number; right?: number; children: React.ReactNode}> = ({style, y, x, right, children}) => (
  <div style={{position: 'absolute', left: x, right, top: y - style.size + baseOf(style) * style.size, font: fontOf(style), lineHeight: `${style.size}px`, letterSpacing: `${style.tracking ?? 0}em`, color: style.color, whiteSpace: 'pre'}}>{children}</div>
);
