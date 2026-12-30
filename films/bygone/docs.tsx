import React from 'react';
import {C, Face, Photo, Say, THINGS, abs, bar, code, say} from './kit';

// What the team at Attic wrote and got, as few words on each as it needs. Drawn at one size, and used at that size or nearer.
const PAPER = '#F4F3F0';
const P = {ink: '#161514', soft: '#77746E'};
const box = (w: number, h: number, paper?: boolean): React.CSSProperties => ({position: 'relative', width: w, height: h, borderRadius: paper ? 10 : 24, background: paper ? PAPER : '#131315', boxShadow: paper ? undefined : 'inset 0 0 0 2px #2E2E32', overflow: 'hidden'});
const Pic: React.FC<{id: string; w: number; h: number}> = ({id, w, h}) => { const t = THINGS.find((x) => x.photo === id)!; return <div style={{...abs(0, 0, w, h), overflow: 'hidden'}}><Photo name={id} w={w} h={h} fx={t.fx} fy={t.fy} zoom={t.zoom} /></div>; };
export const HIT = C.reason;
export const SIZE = {order: [360, 620], review: [760, 520], ticket: [620, 640], letter: [820, 1060]} as const;

/** What somebody bought. */
export const Order: React.FC<{photo: string; date: string}> = ({photo, date}) => (
  <div style={box(360, 620, true)}>
    <Pic id={photo} w={360} h={478} />
    <div style={{...abs(28, 502), ...say(30, P.ink, 600)}}>{THINGS.find((x) => x.photo === photo)!.name}</div>
    <div style={{...abs(28, 546), ...say(26, P.soft, 400)}}>Paid, {date}</div>
  </div>
);
/** The day it was deleted. */
export const Ticket: React.FC<{state: string}> = ({state}) => (
  <div style={box(620, 640, true)}>
    <Pic id="g04" w={620} h={392} />
    <div style={{...abs(36, 414), ...say(27, P.soft, 400)}}>14 March 2021</div>
    <div style={{...abs(36, 414, 548), ...say(27, P.ink, 600), textAlign: 'right'}}>{state}</div>
    <div style={{...abs(36, 452), ...say(66, P.ink, 600)}}>Nobody can pay</div>
    <div style={{...abs(36, 554), ...say(32, P.ink, 400)}}>412 people wrote to us from Oslo.</div>
  </div>
);
/** Where the line lies in the review, in the review's own px: the white bar comes down exactly there. */
export const ASLEEP = {y: 162, h: 54, size: 28, pad: 34 + 2 * 0.6 * 28};
const DIFF = ['  if (!first.ok) return decline(order)', '  await sleep(2000)', '+ await render(order)'];
/** Somebody asked before. `reply`: the frame the answer comes on. */
export const Review: React.FC<{f: number; reply: number}> = ({f, reply}) => (
  <div style={box(760, 520)}>
    <div style={{...abs(34, 26), ...say(38, C.ink, 600)}}>Faster checkout</div>
    <div style={{...abs(34, 34, 692), ...say(27, C.soft, 400), textAlign: 'right'}}>12 June 2024</div>
    <div style={{...abs(0, 96, 760, 186), background: '#0A0A0B', boxShadow: 'inset 0 2px 0 #2E2E32, inset 0 -2px 0 #2E2E32'}}>
      {DIFF.map((l, i) => <div key={l} style={{...abs(0, 12 + i * 54, 760, 54), background: l[0] === '+' ? '#1E1E21' : undefined, ...code(28, l[0] === '+' ? C.ink : '#8A8883'), display: 'flex', alignItems: 'center', paddingLeft: 34, boxSizing: 'border-box'}}>{l}</div>)}
    </div>
    <Face who="Mira Holt" s={62} style={abs(34, 316)} />
    <div style={{...abs(118, 322), ...say(40, C.ink, 400)}}>Why do we sleep here?</div>
    {f >= reply && <Face who="Tomas Rey" s={62} style={abs(34, 412)} />}
    <div style={{...abs(118, 418), ...say(40, C.ink, 400)}}><Say f={f} at={reply}>No idea. Do not touch it.</Say></div>
  </div>
);
export const Seal: React.FC = () => <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={P.ink} /><path d="M10 33c6 0 6-5 11.500-5S27 33 33 33s6-5 11-5M10 24c6 0 6-5 11.500-5S27 24 33 24s6-5 11-5" stroke={PAPER} strokeWidth={3.400} fill="none" /></svg>;
export const Signed: React.FC = () => <svg width={260} height={90} viewBox="0 0 260 90"><path d="M12 74C22 40 34 8 44 14c12 8-20 34-26 34 14-4 30 2 40-4 10-6 2-14-4-6-8 12 6 18 18 6l8-10c0 10-2 18 6 12l14-14M150 20c-14-6-30 6-20 16 8 8 20 8 14 20-8 12-30 8-30 0M168 18l-10 44c0 8 10 4 14-4M154 34h34M186 58l8-20c0-4 10-6 16-2M214 58c-6-6 4-20 14-18l-6 18c0 6 12 0 24-14" fill="none" stroke={P.ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>;
export const Letter: React.FC<{mark?: number}> = ({mark = 2}) => {
  const L = ['When a customer pays with one of our cards, our', 'system answers twice. The first answer only says', 'that the card exists.'];
  const M = ['The second answer is the real one,', 'and it can take two seconds.'];
  return (
    <div style={{...box(820, 1060, true), borderRadius: 6}}>
      <div style={abs(64, 60)}><Seal /></div>
      <div style={{...abs(136, 64), ...say(36, P.ink, 600)}}>Bjørvik Bank</div>
      <div style={{...abs(64, 62, 692), ...say(23, P.soft, 400), textAlign: 'right', lineHeight: 1.35}}>Card payments<br />Oslo</div>
      <div style={{...abs(64, 164, 692), ...say(25, P.soft, 400), textAlign: 'right'}}>8 November 2019</div>
      <div style={{...abs(64, 164), ...say(25, P.soft, 400)}}>Attic, Ingrid Moe</div>
      <div style={{...abs(64, 236), ...say(30, P.ink, 500)}}>Dear Ingrid,</div>
      <div style={{...abs(64, 287), ...say(30, P.ink, 400), lineHeight: '44px'}}>Thank you for calling us this morning.</div>
      <div style={{...abs(64, 356), ...say(30, P.ink, 400), lineHeight: '44px'}}>{L.map((l) => <div key={l}>{l}</div>)}</div>
      {mark >= 0 && M.map((l, i) => {
        const k = Math.min(1, Math.max(0, mark - i));
        return <div key={l} style={abs(50, 508 + i * 66)}><div style={{position: 'relative', ...say(41, P.ink, 600), height: 60, display: 'flex', alignItems: 'center', padding: '0 30px 0 14px'}}>{k > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: `${k * 100}%`, ...bar(60, HIT)}} />}<span style={{position: 'relative'}}>{l}</span></div></div>;
      })}
      <div style={{...abs(64, 664), ...say(30, P.ink, 400), lineHeight: '44px'}}><div>Please wait for it before you confirm an order.</div><div>We will replace this system. There is no date yet.</div></div>
      <div style={{...abs(64, 794), ...say(30, P.ink, 400)}}>Kind regards,</div>
      <div style={abs(58, 836)}><Signed /></div>
      <div style={{...abs(64, 940), ...say(30, P.ink, 500)}}>Per Strand</div>
    </div>
  );
};
