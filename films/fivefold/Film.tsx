import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {flow, go} from '../../src/engine/flow';
import {clamp01} from '../../src/engine/motion';
import {Cursor, Say} from '../../src/engine/product';
import {Pictures, Puppets} from '../../src/engine/puppet';
import {bodies, ground, panel} from './act';
import {C, H, Mix, NAME, PICTURES, W, type} from './kit';
import {Page, PRESS, Sold} from './Page';
import {heap, layersOf, Names, Standing} from './star';
import {E} from './timing';

// One star, one stage, no cuts. act.ts says what the star does, star.tsx draws it, Page.tsx is the product round it.

const WAY = [-122, -8.5, 26.5, 119, 186.5]; // where its arms point, in degrees
/** A new ground. Where something broke it opens as a circle; from a whole star it spreads as a star, whose arms swell until they are everything. */
const Ground: React.FC<{f: number}> = ({f}) => {
  const {under, over, star, p, from: [x, y], at} = ground(f);
  if (p > 0.998) return <AbsoluteFill style={{background: over}} />;
  return (
    <AbsoluteFill style={{background: under}}>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        {star ? <g transform={`translate(${x} ${y}) rotate(${(at.r * 180) / Math.PI})`} stroke={over} strokeWidth={5600 * p ** 1.6} strokeLinecap="round">{WAY.map((w) => <path key={w} d={`M0 0H${2500 * p}`} transform={`rotate(${w})`} />)}</g>
          : <circle cx={x} cy={y} r={2100 * p} fill={over} />}
      </svg>
    </AbsoluteFill>
  );
};

const One: React.FC = () => {
  const f = useCurrentFrame();
  const box = panel(f); const all = bodies(f); const many = all.length > 5; const parts = many ? [] : all.map((b) => layersOf(b, C.ink));
  const named = f >= E.word - 2; const page = f > E.screen - 14 && f < E.claim + 18;
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <AbsoluteFill style={{clipPath: page ? `inset(${box.y}px ${W - box.x - box.w}px ${H - box.y - box.h}px ${box.x}px round ${box.r}px)` : undefined}}><Ground f={f} /></AbsoluteFill>
      {page && <Page f={f} />}
      {f < E.screen + 9 && <Sold f={f} />}
      {many ? <Puppets layers={heap([...all.filter((b) => !b.top), ...(named ? [] : all.filter((b) => b.top))], C.ink)} /> : (
        <>
          <Standing bodies={all} what="ride" />
          <Puppets layers={parts.flatMap((p) => p.shadow)} style={{opacity: 0.26}} />
          {all.map((b, i) => <React.Fragment key={all.length - i}><Puppets layers={parts[i].body} /><Names bodies={[b]} /></React.Fragment>)}
          <Standing bodies={all} what="say" />
          {f >= E.screen + 9 && <Sold f={f} />}
        </>
      )}
      {f < E.pale4 && <div style={{...type(78, 600), position: 'absolute', left: 64, top: 800, lineHeight: 1.08, opacity: clamp01((E.pale4 - 4 - f) / 5)}}>Your database,<br />in five places.</div>}
      {named && <div style={{...type(520, 700, C.on), position: 'absolute', left: 0, width: W, textAlign: 'center', top: 258, lineHeight: 1, letterSpacing: '-0.045em'}}><Say f={f} at={E.word} take={5}>{NAME}</Say></div>}
      {many && named && <Puppets layers={heap(all.filter((b) => b.top), C.ink)} />}
      {f > E.screen + 8 && f < E.press + 30 && <Cursor x={flow(f, [[0, 1990], [E.press - 12, PRESS.x + 150]], 0.36)} y={flow(f, [[0, 1190], [E.press - 12, PRESS.y + 12], [E.press + 20, 1230]], 0.36)} s={1.1} ink={C.ink} />}
      <Mix />
    </AbsoluteFill>
  );
};
export const Film: React.FC = () => <Pictures names={PICTURES}><One /></Pictures>;
