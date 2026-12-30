import React from 'react';
import {C, Face, abs, bar, code, say} from './kit';
import {FILE} from './lines';
import {Past} from './parts';

export const [WW, WH] = [1540, 960];
const FILES: [string, string, boolean][] = [['cart', '2018', false], ['checkout', '2017', false], ['payments', '2016', true], ['banks.ts', '2020', false], ['capture.ts', '2017', false], ['receipt.ts', '2018', false], ['refund.ts', '2021', false], ['shipping', '2016', false]];
const ASKED: [string, string, string][] = [
  ['Why do we round VAT down?', 'Mira Holt', '9:41'],
  ['Why is the limit 49,999?', 'Tomas Rey', '9:20'],
  ['Who still uses this export?', 'Dana Cole', 'Yesterday'],
  ['Why 59 seconds and not 60?', 'Aisha Lund', 'Yesterday'],
];
const READ: [string, string][] = [['Commits', '48,212'], ['Reviews', '21,774'], ['Tickets', '9,310'], ['Messages', '1,203,551']];
/** The numbers take big steps first and then small ones. */
const read = (v: string, k: number) => Math.round(Number(v.replace(/,/g, '')) * k).toLocaleString('en-US');
const Tri: React.FC<{open?: boolean}> = ({open}) => <svg width={14} height={14} viewBox="0 0 14 14" style={{transform: open ? 'rotate(90deg)' : undefined}}><path d="M5 2.500l4.500 4.500L5 11.500" fill="none" stroke={C.soft} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** The product in its four parts, each on its place in the window, so that each can be pushed out on its own side. The file itself, the mark and the name are things of the stage. */
export const ROW = 41;
export const CODE = {x: 300, y: 116};
export const Side: React.FC<{count: number}> = ({count}) => (
  <div style={{...abs(0, 0, 276, WH), background: '#131314', boxShadow: `inset -2px 0 0 ${C.hair}`}}>
    <div style={{...abs(30, 108), ...say(20, C.soft, 400)}}>attic / shop</div>
    {FILES.map(([n, y, open], i) => {
      const inside = i > 2 && i < 7;
      const here = n === 'capture.ts';
      return (
        <div key={n} style={{...abs(16, 144 + i * 44, 244, 42), borderRadius: 10, background: here ? '#2A2A2D' : undefined, display: 'flex', alignItems: 'center', gap: 10, boxSizing: 'border-box', padding: `0 12px 0 ${inside ? 40 : 14}px`}}>
          {!inside && <Tri open={open} />}
          <span style={{...say(21, here ? C.ink : '#C9C7C2', here ? 500 : 400), flex: 1}}>{n}</span>
          <span style={{...say(20, C.dim, 400)}}>{y}</span>
        </div>
      );
    })}
    <div style={{...abs(30, 548), ...say(20, C.soft, 400)}}>Has read</div>
    {READ.map(([k, v], i) => <div key={k} style={{...abs(30, 584 + i * 36, 216), ...say(20, '#C9C7C2', 400), display: 'flex', justifyContent: 'space-between'}}><span>{k}</span><span style={{color: C.ink, fontWeight: 500, letterSpacing: 0}}>{read(v, count)}</span></div>)}
    <Face who="Dana Cole" s={46} style={abs(28, WH - 74)} />
    <div style={{...abs(88, WH - 76), ...say(21, C.ink, 500)}}>Dana Cole</div>
    <div style={{...abs(88, WH - 50), ...say(20, C.soft, 400)}}>3 weeks here</div>
  </div>
);
export const Head: React.FC = () => (
  <>
    <div style={{...abs(CODE.x + 8, 32), ...code(25, C.ink, 500)}}>{FILE}</div>
    <div style={{...abs(CODE.x + 360, 34, 408), ...say(21, C.soft, 400), textAlign: 'right'}}>9 people, 10 years</div>
    <div style={{...abs(1122, 32), ...say(24, C.ink, 500)}}>Asked in this file</div>
    <div style={{...abs(276, 84, WW - 276, 2), background: C.hair}} />
  </>
);
/** What others asked. */
export const Asked: React.FC = () => (
  <>
    <div style={{...abs(1092, 84, 2, 716), background: C.hair}} />
    {ASKED.map(([q, who, when], i) => (
      <div key={q} style={abs(1122, 112 + i * 172, 400, 150)}>
        <div style={{...say(25, C.ink, 500)}}>{q}</div>
        <div style={{...abs(0, 44, 400), display: 'flex', gap: 10, alignItems: 'center'}}><Face who={who} s={36} /><span style={say(20, C.soft, 400)}>{who}, {when}</span></div>
        <div style={{position: 'absolute', left: 0, top: 94, ...bar(38, '#2A2A2D'), ...say(20, C.ink, 400), display: 'flex', alignItems: 'center', padding: '0 24px 0 14px'}}>{['The tax office rounds down', 'More needs a signature', 'Nobody since 2023', 'Sixty meets the backup'][i]}</div>
        {i < 3 && <div style={{...abs(0, 152, 390, 2), background: C.hair}} />}
      </div>
    ))}
  </>
);
/** Its whole past. */
export const Foot: React.FC = () => (
  <div style={{...abs(276, 800, WW - 276, 160), background: '#131314', boxShadow: `inset 0 2px 0 ${C.hair}`}}>
    <div style={{...abs(CODE.x + 8 - 276, 40)}}><Past w={1196} h={62} at={2026.95} gap={8} size={20} /></div>
  </div>
);
