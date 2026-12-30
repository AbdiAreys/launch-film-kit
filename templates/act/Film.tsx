import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {flow, flowBox, go, type Box} from '../../src/engine/flow';
import {Cursor, Say} from '../../src/engine/product';
import {C, H, Mix, NAME, W, type} from './kit';
import {E} from './timing';

// Two half discs, to show how an act film is built and not what yours looks like. The same act three times in the same place, with one thing changed. Then the frame is one of three on the
// product's screen, and one press sends the act through all of them. Then the name comes out of it. Your thing is a photograph that acts: src/engine/puppet.tsx, and docs/act-film.md.

const ACTS = [{at: E.one, says: 'One', ground: C.first}, {at: E.two, says: 'Two', ground: C.second}, {at: E.three, says: 'Three', ground: C.third}];
const FULL: Box = {x: 0, y: 0, w: W, h: H, r: 0};
const TILES: Box[] = [0, 1, 2].map((i) => ({x: 40 + i * 620, y: 40, w: 600, h: 840, r: 36}));
const MOUTH = {x: 640, y: 560};

/** The thing. It opens and shuts on one corner, and its eye goes where the word is. */
const Thing: React.FC<{x: number; y: number; k: number; open: number; eye: number}> = ({x, y, k, open, eye}) => (
  <svg width={1} height={1} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    <g transform={`scale(${k})`} fill={C.ink}>
      <g transform={`rotate(${-30 * open})`}><path d="M-430 0A430 430 0 0 1 430 0Z" /><circle cx={60 + 30 * eye} cy={-210} r={52} fill={C.first} /></g>
      <path d="M-430 0A430 430 0 0 0 430 0Z" transform={`rotate(${22 * open})`} />
    </g>
  </svg>
);
/** A word that comes out of (x, y), letter by letter, and goes back in at `until`. */
const Out: React.FC<{f: number; at: number; until?: number; x: number; y: number; to: number; size: number; children: string}> = ({f, at, until = 1e5, x, y, to, size, children}) => (
  <>{[...children].map((ch, i) => {
    const on = flow(f, [[-99, 0], [at, 1], [until, 0]], 0.5, 1.5 * i);
    return on < 0.02 ? null : <span key={i} style={{...type(size, 700), position: 'absolute', left: 0, top: 0, transform: `translate(${x + (to + i * size * 0.62 - x) * on}px, ${y - size * 0.62 * on}px) scale(${on})`, transformOrigin: '0 50%'}}>{ch}</span>;
  })}</>
);

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const n = f >= E.three ? 2 : f >= E.two ? 1 : 0;
  const one = flowBox(f, [[0, FULL], [E.screen, TILES[0]], [E.name, FULL]]);
  const small = one.h / H;
  const breath = 0.04 * Math.sin(f / 7);
  const says = (at: number, until: number) => flow(f, [[-99, 0.1], [at, 1], [until, 0.1]], 0.5);
  const act = f < E.screen ? says(ACTS[n].at, ACTS[n + 1]?.at - 6 || E.screen - 6) : f < E.name - 6 ? says(E.press + 4, E.name) : says(E.name, 1e5);
  const mouth = {x: one.x + MOUTH.x * (one.w / W) * (one.w < 1200 ? 1.35 : 1), y: one.y + MOUTH.y * small};
  return (
    <AbsoluteFill style={{background: C.night}}>
      {f > E.screen - 6 && TILES.slice(1).map((t, i) => (
        <div key={i} style={{position: 'absolute', left: t.x + (W - t.x) * (1 - go(f, E.screen, 0.45, 2 * i)) + (W - t.x) * go(f, E.name, 0.45), top: t.y, width: t.w, height: t.h, borderRadius: t.r, overflow: 'hidden', background: ACTS[i + 1].ground}}>
          <Out f={f} at={E.press + 10 + 6 * i} x={300} y={500} to={60} size={150}>{ACTS[i + 1].says}</Out>
          <Thing x={280} y={610} k={0.5} open={0.1 + breath + 0.9 * go(f, E.press + 8 + 6 * i)} eye={go(f, E.press + 4 + 6 * i)} />
        </div>
      ))}
      <div style={{position: 'absolute', left: one.x, top: one.y, width: one.w, height: one.h, borderRadius: one.r, overflow: 'hidden', background: ACTS[Math.max(0, n - 1)].ground}}>
        {/* the new ground opens out of the mouth */}
        <div style={{position: 'absolute', inset: 0, background: ACTS[n].ground, clipPath: `circle(${2300 * go(f, ACTS[n].at + 4, 0.4)}px at ${MOUTH.x}px ${MOUTH.y}px)`}} />
      </div>
      {f < E.screen && ACTS.map((a, i) => <Out key={i} f={f} at={a.at} until={(ACTS[i + 1]?.at ?? E.screen) - 8} x={mouth.x} y={mouth.y} to={i === 2 ? 900 : 1060} size={360}>{a.says}</Out>)}
      {f > E.press && f < E.name + 4 && <Out f={f} at={E.press + 4} until={E.name - 6} x={340} y={540} to={100} size={150}>{ACTS[2].says}</Out>}
      {f >= E.name - 4 && <Out f={f} at={E.name + 4} x={mouth.x} y={mouth.y} to={860} size={230}>{NAME}</Out>}
      <Thing x={mouth.x} y={mouth.y} k={0.5 + 0.5 * ((one.w - 600) / (W - 600))} open={act + breath} eye={act} />
      {f > E.screen && f < E.name + 6 && (
        <div style={{position: 'absolute', left: W / 2 - 190, top: 920 + 200 * (1 - go(f, E.screen + 6)) + 240 * go(f, E.name), width: 380, height: 110, borderRadius: 55, background: C.paper}}>
          <span style={{...type(40, 600), position: 'absolute', left: 44, top: 32}}>{NAME}</span>
          <span style={{position: 'absolute', right: 24, top: 21, width: 116, height: 68, borderRadius: 34, background: f >= E.press ? C.first : C.soft}}><span style={{position: 'absolute', top: 7, left: 7 + 48 * go(f, E.press + 2, 0.7), width: 54, height: 54, borderRadius: 27, background: C.paper}} /></span>
        </div>
      )}
      {f > E.screen && f < E.name && <Cursor x={flow(f, [[0, 1700], [E.press - 5, W / 2 + 116]])} y={flow(f, [[0, 1200], [E.press - 5, 980], [E.press + 20, 1200]])} />}
      {f >= E.line && <div style={{...type(52, 500), position: 'absolute', left: 872, top: 700}}><Say f={f} at={E.line}>What it is, in five words</Say></div>}
      <Mix />
    </AbsoluteFill>
  );
};
