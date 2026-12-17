import React from 'react';
import {Paint} from '../../../src/engine/Paint';
import {Mark} from '../mark';
import {C, MONO, SAY, SAY_TRACK, UI} from '../theme';
import {DECISION as D} from './story';

// The decision: the product's one screen. The same component is the paper card in the Blender shot (a still, 1200 x 1500)
// and the live screen it match-cuts to, so the two cannot differ by a pixel.

export const CARD_W = 1200;
export const CARD_H = 1500;

export const Tick: React.FC<{size: number; p?: number; color?: string}> = ({size, p = 1, color = C.blaze}) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{display: 'block', overflow: 'visible'}}>
    <path
      d="M6 21.5C9.2 24.2 12.1 27.6 14.6 31.6C19.6 21.4 26.4 13.1 35.2 6.8"
      fill="none"
      stroke={color}
      strokeWidth={6.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={1 - p}
      opacity={p > 0 ? 1 : 0}
    />
  </svg>
);

/** `tick(i)` 0..1 draws each reason's tick; `revisit` 0..1 pulls the paint under the last line. Print leaves both at 0. */
export const DecisionCard: React.FC<{tick?: (i: number) => number; lift?: (i: number) => number; revisit?: number}> = ({tick = () => 0, lift = () => 0, revisit = 0}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: CARD_W, height: CARD_H, background: C.card, color: C.slate, fontFamily: UI}}>
    <div style={{position: 'absolute', left: 96, top: 92, display: 'flex', alignItems: 'center', gap: 18, fontSize: 30, fontWeight: 500}}>
      <Mark size={56} />
      Decision
    </div>
    <div style={{position: 'absolute', left: 92, top: 232, width: 960, fontFamily: SAY, fontWeight: 600, fontSize: 116, lineHeight: '112px', letterSpacing: `${SAY_TRACK}em`}}>{D.title}</div>
    <div style={{position: 'absolute', left: 96, top: 492, fontSize: 33, color: C.quiet}}>
      {D.when} by {D.who}. {D.effect}.
    </div>
    {D.reasons.map((r, i) => (
      <div key={i} style={{position: 'absolute', left: 96, right: 96, top: 586 + i * 218, height: 218, borderTop: `2px solid ${C.line}`, transform: `translateY(${lift(i)}px)`}}>
        <div style={{position: 'absolute', left: 0, top: 44, width: 52, height: 52, borderRadius: 4, border: `2.5px solid ${C.grey}`, boxSizing: 'border-box'}} />
        <div style={{position: 'absolute', left: 4, top: 34}}>
          <Tick size={56} p={tick(i)} />
        </div>
        <div style={{position: 'absolute', left: 92, top: 36, width: 880}}>
          <div style={{fontSize: 43, lineHeight: '55px', fontWeight: 500, letterSpacing: '-0.015em'}}>{r.text}</div>
          <div style={{marginTop: 8, fontSize: 36, lineHeight: '46px', color: C.quiet, display: 'flex', gap: 14}}>
            {r.from}
            <span style={{fontFamily: MONO, fontSize: 34, wordSpacing: '-0.3em'}}>{r.at}</span>
          </div>
        </div>
      </div>
    ))}
    <div style={{position: 'absolute', left: 96, right: 96, top: 1240, borderTop: `2px solid ${C.line}`}} />
    <div style={{position: 'absolute', left: 78, top: 1300, width: 1044, height: 92}}>
      <Paint w={1044} h={92} p={revisit} color={C.blaze} seed={5} ragged={0.5} bristles={18} />
    </div>
    <div style={{position: 'absolute', left: 96, top: 1318, fontSize: 40, fontWeight: 500, letterSpacing: '-0.015em', whiteSpace: 'nowrap'}}>{D.revisit}</div>
  </div>
);
