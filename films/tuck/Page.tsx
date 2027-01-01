// The product's page, on the black of the pupil. One case: checkout, 3:12. Two buttons, and the hand is a duck.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {flow, go} from '../../src/engine/flow';
import {clamp01, lerp, press, rand, ramp} from '../../src/engine/motion';
import {type Bend, Puppets, bends, look, moved, rgb} from '../../src/engine/puppet';
import {C, CUT, H, PECK, W, lay, type} from './kit';
import {Mara, TILE} from './Mara';
import {E} from './timing';

const L = 88; const WIDE = W - 2 * L;
const GRAPH = {y: 318, h: 206};
// three minutes, from 3:11 to 3:14
const at = (m: number, s: number) => ((m - 11) * 60 + s) / 180;
const LIVE = at(12, 1); const DEAD = at(12, 7); const BACK = at(13, 8);

const normal = (x: number) => 0.8 + 0.1 * Math.sin(x * 23) * Math.sin(x * 61) + 0.07 * (rand(Math.round(x * 150)) - 0.5);
const orders = (x: number) => {
  const falls = clamp01((x - LIVE) / (DEAD - LIVE)); const rises = clamp01((x - BACK) / 0.075);
  return normal(x) * (x < BACK ? 1 - falls * falls * (3 - 2 * falls) : rises * rises * (3 - 2 * rises));
};
const Line: React.FC<{now: number}> = ({now}) => {
  const n = Math.max(2, Math.round(now * 300));
  const p = Array.from({length: n + 1}, (_, i) => { const x = (i / n) * now; return [x * WIDE, GRAPH.h * (1 - orders(x))] as const; });
  const [ex, ey] = p[n];
  return (
    <svg width={WIDE} height={GRAPH.h} style={{position: 'absolute', left: L, top: GRAPH.y, overflow: 'visible'}}>
      <path d={`M0 ${GRAPH.h}H${WIDE}`} stroke={C.line} strokeWidth={3} />
      <path d={`M${LIVE * WIDE} -34V${GRAPH.h}`} stroke={C.soft} strokeWidth={3} strokeDasharray="3 11" strokeLinecap="round" />
      <path d={p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')} fill="none" stroke={C.up} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={ex} cy={ey} r={15} fill={C.up} stroke={C.page} strokeWidth={6} />
    </svg>
  );
};
const text = (x: number, y: number): React.CSSProperties => ({position: 'absolute', left: x, top: y});
export const BUTTON = {x: 812, w: 408, h: 112};
const Button: React.FC<{y: number; down?: number; ground: string; ink: string; children: string}> = ({y, down = 0, ground, ink, children}) => (
  <div style={{position: 'absolute', left: BUTTON.x, top: y, width: BUTTON.w, height: BUTTON.h, borderRadius: 28, background: ground, scale: `${1 - 0.05 * down}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...type(46, 600, ink)}}>{children}</div>
);

const K = 1.32;
const TIP = [126, 489] as const;
const lean = (deg: number): Bend => ([x, y]) => { const a = (deg * Math.PI) / 180; const [dx, dy] = [x - 1340, y - 430]; return [1340 + dx * Math.cos(a) - dy * Math.sin(a), 430 + dx * Math.sin(a) + dy * Math.cos(a)]; };
/** The hand. It comes out of the right edge, looks at one button, and pecks the other. */
const Head: React.FC<{f: number}> = ({f}) => {
  const x = flow(f, [[0, 2200], [E.beak, BUTTON.x + BUTTON.w + 62], [E.turn, BUTTON.x + BUTTON.w + 96], [E.peck, BUTTON.x + BUTTON.w - 46, 0.62], [E.back, BUTTON.x + BUTTON.w + 150, 0.42]], 0.4);
  const y = flow(f, [[0, 610], [E.beak, 664], [E.turn, 872], [E.peck, 900, 0.62], [E.back, 806, 0.4]], 0.42);
  if (x > 2100) return null;
  const deg = flow(f, [[0, 5], [E.beak, 0], [E.turn, -2], [E.peck, 1.5, 0.6], [E.back, 2.5]], 0.45);
  const eye = flow(f, [[0, -4], [E.turn - 7, -2], [E.back + 4, -3]], 0.7); const low = flow(f, [[0, 0], [E.turn - 7, 5], [E.back + 4, -5]], 0.7);
  const bend = bends(look(490, 300, 32, eye, low), lean(deg));
  const tip = bend(TIP);
  const mesh = lay(CUT.peck, bend, {k: K, x: x - tip[0] * K, y: y - tip[1] * K}, 120, 50);
  return <Puppets layers={[{mesh: moved(mesh, 26, 34), tex: PECK, flat: rgb('#000000', 0.55)}, {mesh, tex: PECK}]} />;
};

export const Page: React.FC<{f: number; mara?: boolean}> = ({f, mara = true}) => {
  const pecked = f >= E.peck + 1; const up = f >= E.fixed;
  const now = lerp(at(12, 40) + 0.00125 * Math.min(f - E.page, E.peck - E.page), at(13, 44), ramp(f, E.peck + 2, E.fixed + 16, (t) => 1 - (1 - t) ** 2.2)) + 0.0009 * Math.max(0, f - E.fixed - 16);
  const count = up ? [97, 168, 203, 211, 214][Math.min(4, Math.floor((f - E.fixed) / 2.5))] : 0;
  return (
    <AbsoluteFill>
      <div style={{...type(46, 500, C.soft), ...text(L, 52)}}>{up ? '3:13 am' : '3:12 am'}</div>
      <div style={{...type(46, 500, C.soft), position: 'absolute', right: L, top: 52}}>On call tonight: <span style={{color: C.paper}}>Tuck</span></div>
      <div style={{...type(136, 600, C.paper), ...text(L - 6, 108)}}>Checkout is {up ? <span style={{color: C.up}}>up</span> : 'down'}</div>
      <div style={{...type(136, 600, up ? C.up : C.paper), position: 'absolute', right: L, top: 108, fontVariantNumeric: 'tabular-nums'}}>{count}</div>
      <div style={{...type(40, 500, C.soft), position: 'absolute', right: L, top: 252}}>orders a minute</div>
      <div style={{...type(36, 500, C.soft), ...text(L + LIVE * WIDE + 18, 268)}}>218 goes live</div>
      <Line now={now} />
      {mara && <Mara f={f} box={TILE} />}
      <div style={{...type(60, 600, C.paper), ...text(L + 236, 622)}}>Mara</div>
      <div style={{...type(42, 500, C.soft), ...text(L + 236, 698)}}>asleep since 11:20 pm</div>
      <Button y={634} ground={C.cell} ink={C.paper}>Wake Mara</Button>
      <div style={{position: 'absolute', left: TILE.x, top: 836, width: TILE.w, height: TILE.h, borderRadius: TILE.r, background: C.cell, display: 'flex', alignItems: 'center', justifyContent: 'center', ...type(92, 600, pecked ? C.up : C.paper)}}>{pecked ? '217' : '218'}</div>
      <div style={{...type(60, 600, C.paper), ...text(L + 236, 858)}}>Release {pecked ? '217' : '218'}</div>
      <div style={{...type(42, 500, C.soft), ...text(L + 236, 934)}}>{pecked ? 'worked all day' : 'broke checkout'}</div>
      <Button y={870} down={press(f, E.peck)} ground={pecked ? C.up : C.paper} ink={C.page}>{pecked ? '217 is live' : 'Go back to 217'}</Button>
      <Head f={f} />
    </AbsoluteFill>
  );
};
/** The page while it is still in the pupil, small, and on its way out of it. */
export const pageScale = (f: number) => lerp(0.205, 1, go(f, E.page, 0.46));
export const FRAME = {w: W, h: H};
