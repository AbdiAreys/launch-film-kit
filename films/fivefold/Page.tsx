import React from 'react';
import {go} from '../../src/engine/flow';
import {clamp01, rand} from '../../src/engine/motion';
import {C, H, NAME, W, type} from './kit';
import {E} from './timing';

// The product's page. The star has the large panel on the left; this is what stands beside it: who sells, how many, the last tickets, how many places are up, and the one control.

const X = 1226;
const R = W - 56;
const SOLD = 48_217;
/** Tickets are sold all the time, a few at a time, never evenly. The frames on which the number changes. */
const SALES = Array.from({length: 60}, (_, i) => ({at: E.screen - 40 + i * 5 + Math.round(3 * rand(i + 3)), n: 1 + Math.floor(3 * rand(i * 7 + 1))}));
const sold = (f: number) => SALES.reduce((s, v) => (f >= v.at ? s + v.n : s), SOLD);
/** The last tickets: a new one at the top every second or so. */
const TICKETS = [['Naxos to Paros', '1 seat', '€19'], ['Oban to Mull', '4 seats', '€46'], ['Split to Hvar', '2 seats', '€38'], ['Bergen to Voss', '2 seats', '€71'], ['Calais to Dover', '1 car', '€94'], ['Kos to Kalymnos', '3 seats', '€42'], ['Ystad to Rønne', '2 seats', '€58'], ['Capri to Naples', '5 seats', '€115'], ['Picton to Wellington', '1 car', '€138'], ['Hydra to Poros', '2 seats', '€33']] as const;
const COME = [-99, -98, -97, -96, 288, 322, 349, 379, 403, 428];
const ROW = 62;

/** Where the hand presses. */
export const FOUR = {x: R - 62, y: 938};

export const Page: React.FC<{f: number}> = ({f}) => {
  const state = f < E.press + 7 ? 0 : f < E.back + 13 ? 1 : 2; // it says what the star shows
  const down = f >= E.press && f < E.back + 13;
  return (
    <div style={{position: 'absolute', inset: 0, width: W, height: H, background: C.paper}}>
      <div style={{...type(38, 600), position: 'absolute', left: X, top: 62}}>{NAME}</div>
      <div style={{...type(32, 500, C.pale), position: 'absolute', right: W - R, top: 66}}>Tern Ferries</div>
      <div style={{...type(196, 600), position: 'absolute', left: X - 8, top: 146, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.05em'}}>{sold(f).toLocaleString('en-US')}</div>
      <div style={{...type(40, 500, C.pale), position: 'absolute', left: X, top: 368}}>tickets sold today</div>
      <div style={{position: 'absolute', left: X, top: 456, width: R - X, height: 4 * ROW, overflow: 'hidden'}}>
        {TICKETS.map(([way, what, price], i) => {
          const come = COME[i] < 0 ? 1 : go(f, COME[i], 0.5);
          const y = (COME.slice(i + 1).reduce((s, at) => s + (at < 0 ? 1 : go(f, at, 0.5)), 0) - 0.55 * (1 - come)) * ROW; const on = clamp01((come - 0.15) / 0.5);
          return f < COME[i] - 8 || y > 4 * ROW ? null : (
            <div key={i} style={{...type(34, 500), position: 'absolute', left: 0, top: 0, translate: `0 ${y}px`, width: R - X, height: ROW, opacity: on * clamp01(1 - (y - 3 * ROW) / (0.35 * ROW)), borderBottom: `2px solid ${C.line}`, boxSizing: 'border-box'}}>
              <span style={{position: 'absolute', left: 0, top: 10}}>{way}</span><span style={{position: 'absolute', left: 392, top: 10, color: C.pale}}>{what}</span><span style={{position: 'absolute', right: 0, top: 10}}>{price}</span>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: X, top: 744, ...type(50, 600)}}>{['Up in five places.', 'Up in one. Still selling.', 'Whole again in 41 seconds.'][state]}</div>
      <div style={{position: 'absolute', left: X, top: 917, ...type(34, 500, C.pale)}}>Places to unplug</div>
      {[1, 2, 3, 4].map((n) => {
        const lit = n === 4 && down;
        return <div key={n} style={{position: 'absolute', left: R - 82 - (4 - n) * 92, top: 896, width: 82, height: 82, borderRadius: 20, background: lit ? C.lost : '#F1EAE1', ...type(42, 600, lit ? C.paper : C.ink), lineHeight: '82px', textAlign: 'center', scale: n === 4 ? String(1 - 0.08 * (go(f, E.press, 0.9) - go(f, E.press + 5, 0.7))) : undefined}}>{n}</div>;
      })}
    </div>
  );
};
