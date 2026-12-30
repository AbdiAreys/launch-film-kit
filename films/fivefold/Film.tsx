import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {flow} from '../../src/engine/flow';
import {ramp} from '../../src/engine/motion';
import {Cursor, Say} from '../../src/engine/product';
import {Pictures, Puppets} from '../../src/engine/puppet';
import {bodies, ground, panel, PANEL} from './act';
import {C, H, Mix, NAME, PICTURES, W, type} from './kit';
import {FOUR, Page} from './Page';
import {layersOf, Names} from './star';
import {E} from './timing';

// One star, one stage, no cuts. act.ts says what the star does, star.tsx draws it, Page.tsx is the product beside it.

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

/** What is said, large, at the lower left: two lines, of which only one changes at a time. */
const Line: React.FC<{f: number; at: number; until: number; y: number; children: string}> = ({f, at, until, y, children}) => (f < at || f >= until ? null : <div style={{...type(270, 600), position: 'absolute', left: 74, top: y, lineHeight: 1}}><Say f={f} at={at}>{children}</Say></div>);

const One: React.FC = () => {
  const f = useCurrentFrame();
  const box = panel(f); const all = bodies(f); const parts = all.map((b) => layersOf(b, C.ink));
  const page = f > E.screen - 14 && f < E.claim + 18;
  const claim = f >= E.claim + 3 && f < E.name + 10;
  return (
    <AbsoluteFill style={{background: C.paper}}>
      {page && <div style={{position: 'absolute', inset: 0, translate: `${box.x + box.w - PANEL.x - PANEL.w}px 0`}}><Page f={f} /></div>}
      <AbsoluteFill style={{clipPath: page ? `inset(${box.y}px ${W - box.x - box.w}px ${H - box.y - box.h}px ${box.x}px round ${box.r}px)` : undefined}}>
        <Ground f={f} />
        {claim && <div style={{...type(344, 600), position: 'absolute', left: 84, top: 476, lineHeight: 1}}><Say f={f} at={E.claim + 5} gap={4}>Always up</Say></div>}
        {claim && f >= E.name - 6 && <Over f={f} />}
        <Puppets layers={parts.flatMap((p) => p.shadow)} style={{opacity: 0.26}} />
        {all.map((b, i) => <React.Fragment key={all.length - i}><Puppets layers={parts[i].body} /><Names bodies={[b]} opacity={f < E.claim + 8 ? 1 : i < all.length - 1 ? 0 : ramp(f, E.last + 9, E.last + 14) - ramp(f, E.name - 8, E.name - 4)} /></React.Fragment>)}
      </AbsoluteFill>
      {f < E.four - 2 && <div style={{...type(50, 500), position: 'absolute', left: 82, top: 70}}>Your database, in five places.</div>}
      <Line f={f} at={-20} until={E.keep - 3} y={520}>Lose</Line>
      <Line f={f} at={-20} until={E.two - 2} y={775}>one.</Line>
      <Line f={f} at={E.two} until={E.four - 2} y={775}>two.</Line>
      <Line f={f} at={E.four} until={E.keep - 3} y={775}>four.</Line>
      <Line f={f} at={E.keep} until={E.screen - 13} y={520}>Keep</Line>
      <Line f={f} at={E.keep + 4} until={E.screen - 13} y={775}>one.</Line>
      {f >= E.name && <div style={{...type(470, 700), position: 'absolute', left: 0, width: W, textAlign: 'center', top: 648, lineHeight: 1, letterSpacing: '-0.045em'}}><Say f={f} at={E.name + 3}>{NAME}</Say></div>}
      {f >= E.line && <div style={{...type(76, 500), position: 'absolute', left: 0, width: 1740, textAlign: 'center', top: 548}}><Say f={f} at={E.line}>One is enough.</Say></div>}
      {f > E.screen + 8 && f < E.press + 30 && <Cursor x={flow(f, [[0, 1990], [E.press - 9, FOUR.x + 18]], 0.34)} y={flow(f, [[0, 1190], [E.press - 9, FOUR.y + 14], [E.press + 20, 1230]], 0.34)} s={1.1} ink={C.ink} />}
      <Mix />
    </AbsoluteFill>
  );
};
/** The sea goes over the promise, as a star, before the name stands on it. */
const Over: React.FC<{f: number}> = ({f}) => {
  const {over, p, from: [x, y], at} = ground(f);
  return <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}><g transform={`translate(${x} ${y}) rotate(${(at.r * 180) / Math.PI})`} stroke={over} strokeWidth={5600 * p ** 1.6} strokeLinecap="round">{WAY.map((w) => <path key={w} d={`M0 0H${2500 * p}`} transform={`rotate(${w})`} />)}</g></svg>;
};

export const Film: React.FC = () => <Pictures names={PICTURES}><One /></Pictures>;
