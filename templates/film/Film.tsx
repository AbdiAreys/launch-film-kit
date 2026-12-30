import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {after, flow, flowBox, go, type Box} from '../../src/engine/flow';
import {Say} from '../../src/engine/product';
import {C, H, Mix, NAME, W, type} from './kit';
import {E} from './timing';

// Plain blocks, to show how a film is built and not what yours looks like. There is one stage, and nothing on it is swapped: one thing is the case, then the ground
// of the name, then the window, then one of the crowd again, then the mark. Write your own table of changes in brief.md, then put your own things here instead. The crowd that
// makes room for the name is only the shortest way to end a starter: several films from this kit end like that, so yours ends another way.

const block = (b: Box, background: string): React.CSSProperties => ({position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: b.r, background});

/** The customer's world: more of them than the frame can hold. */
const CROWD = Array.from({length: 35}, (_, i): Required<Box> => ({x: -75 + (i % 7) * 300, y: -65 + Math.floor(i / 7) * 245, w: 270, h: 215, r: 18}));
const CASE = CROWD[17];
const NEARNESS = 2.6;
const WINDOW: Box = {x: 180, y: 90, w: 1560, h: 900, r: 28};
const NEAR: Box = {x: W / 2 - WINDOW.w * NEARNESS * 0.75, y: H / 2 - WINDOW.h * NEARNESS * 0.15, w: WINDOW.w * NEARNESS, h: WINDOW.h * NEARNESS, r: 28};
const MARK: Box = {x: 560, y: 450, w: 130, h: 150, r: 40};

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const one = flowBox(f, [[0, CASE], [E.name, {x: 0, y: 0, w: W, h: H, r: 0}], [E.window, WINDOW], [E.press, NEAR], [E.all, CASE], [E.end, MARK]]);
  const inside = go(f, E.window) * (1 - go(f, E.all));
  return (
    <AbsoluteFill style={{background: C.ground}}>
      {CROWD.map((b, i) => {
        if (b === CASE) return null;
        // it starts at the case and reaches its neighbours first, and at the end they make room for the name
        const late = after(b.x, b.y, CASE.x, CASE.y, 90, 14);
        const color = f >= E.all ? C.accent : f >= E.wrong + late ? C.soft : C.line;
        return <div key={i} style={block({...b, x: b.x + (b.x < CASE.x ? -1 : 1) * flow(f, [[0, 0], [E.end, 1100]], 0.4, late / 3)}, color)} />;
      })}
      <div style={{...block(one, C.accent), overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: '65%', top: '10%', width: '20%', height: '10%', borderRadius: 999, background: C.ground, opacity: inside}} />
      </div>
      {f >= E.name && f < E.window - 4 && <div style={{...type(150, 500, C.ground), position: 'absolute', inset: 0, display: 'grid', placeItems: 'center'}}><Say f={f} at={E.name}>{NAME}</Say></div>}
      {f >= E.end && <div style={{...type(150), position: 'absolute', left: 740, top: 440}}><Say f={f} at={E.end + 4}>{NAME}</Say></div>}
      {f >= E.line && <div style={{...type(48, 400, C.soft), position: 'absolute', left: 748, top: 640}}><Say f={f} at={E.line}>What it is, in five words</Say></div>}
      <Mix />
    </AbsoluteFill>
  );
};
