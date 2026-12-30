import React from 'react';
import {go} from '../../src/engine/flow';
import {clamp01, lerp, rand} from '../../src/engine/motion';
import {C, NAME, W, type} from './kit';
import {E} from './timing';

// The product's screen. The star is the screen: every arm is a place, and what is sold runs in along it (act.ts). What stands round it is the number, and the one control.

const R = W - 72;
const SOLD = 48_217;
/** Tickets are sold all the time, a few at a time, never evenly. The frames on which the number changes. */
const SALES = Array.from({length: 60}, (_, i) => ({at: E.sold - 12 + i * 5 + Math.round(3 * rand(i + 3)), n: 1 + Math.floor(3 * rand(i * 7 + 1))}));
export const sold = (f: number) => SALES.reduce((s, v) => (f >= v.at ? s + v.n : s), SOLD);

/** Where the hand presses. */
export const PRESS = {x: 1120, y: 972};
const LINE = [['Up in', 'five places.'], ['One place left.', 'Still selling.'], ['Whole again', 'in 41 seconds.']];
const TURN = [E.press + 7, E.back + 4]; // it says what the star shows
const EM = 500;

/** The number of tickets, and one of them. It begins under the last arm, comes along to the screen, and when only one place is left it takes all the room the others had. */
export const Sold: React.FC<{f: number}> = ({f}) => {
  if (f < E.sold - 2 || f > E.claim + 8) return null;
  const come = go(f, E.screen, 0.36); const big = go(f, E.cut + 11, 0.36) - go(f, E.back, 0.36); const gone = go(f, E.claim - 4, 0.36);
  const size = lerp(196, 270, come) + 165 * big; const right = lerp(1290, R, come); const top = lerp(778, 112, go(f, E.screen - 1, 0.44)) - 460 * gone;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: clamp01((f - E.sold + 2) / 5)}}>
      <div style={{...type(EM, 600), lineHeight: 1, position: 'absolute', right: W - right, top, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.05em', transformOrigin: '100% 0', scale: String(size / EM)}}>{sold(f).toLocaleString('en-US')}</div>
      {f < E.screen && <div style={{...type(66, 600), lineHeight: 1.08, position: 'absolute', left: 1372, top: 816, whiteSpace: 'nowrap', opacity: Math.min(clamp01((f - E.home) / 5), clamp01((E.screen - 5 - f) / 4))}}>Two seats,<br />last ferry home.</div>}
      <div style={{...type(40, 500), position: 'absolute', right: W - (f < E.screen ? 1290 : R) - 4, top: (f < E.screen ? 988 : 64) - 460 * gone, whiteSpace: 'nowrap', opacity: Math.max(clamp01((E.screen - 5 - f) / 4), clamp01((f - E.screen - 5) / 5))}}>{f < E.screen ? '' : 'Tern Ferries, '}tickets sold today</div>
    </div>
  );
};

/** The name of the product, what the star shows in words, and the one control. */
export const Page: React.FC<{f: number}> = ({f}) => {
  const come = go(f, E.screen + 2, 0.36); const gone = go(f, E.claim - 4, 0.36); const down = go(f, E.press, 0.9) - go(f, E.press + 5, 0.7);
  const button = 1 - come + go(f, E.cut + 2, 0.36); const up = -460 * (1 - come) - 460 * gone;
  return (
    <>
      <div style={{...type(40, 600), position: 'absolute', left: 76, top: 64 + up}}>{NAME}</div>
      {LINE.map(([one, two], i) => {
        const on = Math.min(i ? clamp01((f - TURN[i - 1] - 1) / 4) : 1, i < 2 ? clamp01((TURN[i] - f) / 4) : 1);
        return on <= 0 ? null : <div key={one} style={{...type(62, 600), lineHeight: 1.08, position: 'absolute', left: 74, top: 124 + up, whiteSpace: 'nowrap', opacity: on}}>{one}<br />{two}</div>;
      })}
      {button < 0.99 && <div style={{...type(62, 600, C.on), position: 'absolute', left: PRESS.x - 220, top: PRESS.y - 58 + 300 * button, width: 440, lineHeight: '116px', textAlign: 'center', borderRadius: 32, background: C.ink, scale: String(1 - 0.07 * down)}}>Unplug four</div>}
    </>
  );
};
