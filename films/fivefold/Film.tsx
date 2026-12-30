import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {flow, go} from '../../src/engine/flow';
import {clamp01, lerp} from '../../src/engine/motion';
import {Cursor, Say} from '../../src/engine/product';
import {Pictures, Puppets} from '../../src/engine/puppet';
import {bodies, ground, panel, PANEL} from './act';
import {C, H, Mix, NAME, PICTURES, W, type} from './kit';
import {FOUR, Page, sold, X} from './Page';
import {heap, layersOf, Names, Standing} from './star';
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

/** The tickets that somebody sells on it. They go on under the last arm, and the same number is then the number on the page. */
const Sold: React.FC<{f: number; slide: number}> = ({f, slide}) => {
  if (f < E.sold - 2 || f > E.claim + 18) return null;
  const p = go(f, E.screen, 0.36); const rise = go(f, E.screen - 1, 0.44); const pale = go(f, E.screen + 4, 0.4);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, translate: `${lerp(640, X - 8, p) + slide}px ${lerp(766, 146, rise)}px`, opacity: clamp01((f - E.sold + 2) / 5)}}>
      <div style={{...type(196, 600), fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.05em'}}>{sold(f).toLocaleString('en-US')}</div>
      <div style={{...type(40, 500), position: 'absolute', left: 8, top: 222, color: `color-mix(in srgb, ${C.pale} ${Math.round(100 * pale)}%, ${C.ink})`}}>tickets sold today</div>
    </div>
  );
};

const One: React.FC = () => {
  const f = useCurrentFrame();
  const box = panel(f); const all = bodies(f); const many = all.length > 5; const parts = many ? [] : all.map((b) => layersOf(b, C.ink));
  const page = f > E.screen - 14 && f < E.claim + 18; const slide = f < E.claim - 14 ? 0 : box.x + box.w - PANEL.x - PANEL.w;
  return (
    <AbsoluteFill style={{background: C.paper}}>
      {page && <div style={{position: 'absolute', inset: 0, translate: `${box.x + box.w - PANEL.x - PANEL.w}px 0`}}><Page f={f} /></div>}
      <AbsoluteFill style={{clipPath: page ? `inset(${box.y}px ${W - box.x - box.w}px ${H - box.y - box.h}px ${box.x}px round ${box.r}px)` : undefined}}><Ground f={f} /></AbsoluteFill>
      <Sold f={f} slide={slide} />
      {many ? <Puppets layers={heap(all, C.ink)} /> : (
        <>
          <Puppets layers={parts.flatMap((p) => p.shadow)} style={{opacity: 0.26}} />
          {all.map((b, i) => <React.Fragment key={all.length - i}><Puppets layers={parts[i].body} /><Names bodies={[b]} /></React.Fragment>)}
          <Standing bodies={all} />
        </>
      )}
      {f < E.pale4 && <div style={{...type(78, 600), position: 'absolute', left: 64, top: 800, lineHeight: 1.08, opacity: clamp01((E.pale4 - 4 - f) / 5)}}>Your database,<br />in five places.</div>}
      {f >= E.word - 2 && <div style={{...type(520, 700, C.on), position: 'absolute', left: 0, width: W, textAlign: 'center', top: 258, lineHeight: 1, letterSpacing: '-0.045em'}}><Say f={f} at={E.word} take={5}>{NAME}</Say></div>}
      {f > E.screen + 8 && f < E.press + 30 && <Cursor x={flow(f, [[0, 1990], [E.press - 12, FOUR.x + 14]], 0.36)} y={flow(f, [[0, 1190], [E.press - 12, FOUR.y + 6], [E.press + 20, 1230]], 0.36)} s={1.1} ink={C.ink} />}
      <Mix />
    </AbsoluteFill>
  );
};
export const Film: React.FC = () => <Pictures names={PICTURES}><One /></Pictures>;
