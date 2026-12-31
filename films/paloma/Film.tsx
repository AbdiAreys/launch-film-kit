import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, Mix} from './kit';
import {E} from './timing';
import {Clash} from './worlds/clash';
import {Dove, Row} from './worlds/dove';
import {Dusk, Near, passing} from './worlds/dusk';
import {Knit} from './worlds/knit';
import {One} from './worlds/one';
import {Yard} from './worlds/yard';
import {Pull, Zip, near} from './worlds/zip';

// Eight places, one after the other, and each is made of what the one before it left behind.
export const Film: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <Mix />
      {f < E.zip + 12 && <Clash f={f} />}
      {f >= E.zip - 3 && f < E.dusk - 4 && <AbsoluteFill style={near(f)}><Zip f={f} /></AbsoluteFill>}
      {f >= E.asks - 10 && f < E.whole + 20 && <AbsoluteFill style={near(f)}><Pull f={f} /></AbsoluteFill>}
      {f >= E.dusk - 4 && f < E.yard + 16 && <Dusk f={f} />}
      {f >= E.wing - 4 && f < E.knit + 1 && <Yard f={f} />}
      {f > E.wing - 14 && passing(f) < 5200 && <Near f={f} />}
      {f >= E.one - 4 && f < E.row1 + 10 && <One f={f} />}
      {f >= E.knit + 1 && f < E.one + 18 && <Knit f={f} over={f >= E.one - 4} />}
      {f >= E.row1 - 4 && f < E.open - 1 && <Row f={f} />}
      {f >= E.open - 1 && <Dove f={f} />}
    </AbsoluteFill>
  );
};
