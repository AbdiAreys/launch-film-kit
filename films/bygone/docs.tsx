import React from 'react';
import {C, Face, Photo, THINGS, abs, bar, code, say} from './kit';
import {SIZE, type Mail, type Paper} from './past';

// What the team at Attic wrote and got, as few words on each as it needs. Each is whole: the row stops nowhere, but the eye may.
const PAPER = '#F4F3F0';
const P = {ink: '#161514', soft: '#77746E'};
const box = (w: number, h: number, paper?: boolean): React.CSSProperties => ({position: 'relative', width: w, height: h, borderRadius: paper ? 10 : 24, background: paper ? PAPER : '#151517', boxShadow: paper ? undefined : 'inset 0 0 0 2px #2E2E32', overflow: 'hidden'});
const Pic: React.FC<{id: string; w: number; h: number}> = ({id, w, h}) => { const t = THINGS.find((x) => x.photo === id)!; return <div style={{...abs(0, 0, w, h), overflow: 'hidden'}}><Photo name={id} w={w} h={h} fx={t.fx} fy={t.fy} zoom={w > h * 1.3 ? Math.min(1.1, t.zoom ?? 1) : t.zoom} /></div>; };

/** What somebody bought. */
const Order: React.FC<{photo: string; date: string}> = ({photo, date}) => (
  <div style={box(...SIZE.order, true)}>
    <Pic id={photo} w={360} h={478} />
    <div style={{...abs(28, 502), ...say(30, P.ink, 600)}}>{THINGS.find((x) => x.photo === photo)!.name}</div>
    <div style={{...abs(28, 546), ...say(26, P.soft, 400)}}>Paid, {date}</div>
  </div>
);
/** A day on which something went wrong. */
const Ticket: React.FC<{photo: string; date: string; head: string; text: string; state: string}> = ({photo, date, head, text, state}) => (
  <div style={box(...SIZE.ticket, true)}>
    <Pic id={photo} w={620} h={392} />
    <div style={{...abs(36, 414), ...say(27, P.soft, 400)}}>{date}</div>
    <div style={{...abs(36, 414, 548), ...say(27, P.ink, 600), textAlign: 'right'}}>{state}</div>
    <div style={{...abs(36, 452), ...say(66, P.ink, 600)}}>{head}</div>
    <div style={{...abs(36, 554), ...say(32, P.ink, 400)}}>{text}</div>
  </div>
);
/** Somebody asked about a line, and somebody knew. */
const Review: React.FC<{p: Paper}> = ({p}) => {
  const [asks, knows] = p.who!;
  const talk = (who: string, text: string, y: number) => <><Face who={who} s={56} style={abs(34, y)} /><div style={{...abs(108, y + 8, 398), ...say(34, C.ink, 400), whiteSpace: 'normal'}}>{text}</div></>;
  return (
    <div style={box(...SIZE.review)}>
      <div style={{...abs(34, 34), ...say(40, C.ink, 600)}}>{p.head}</div>
      <div style={{...abs(34, 92), ...say(26, C.soft, 400)}}>{p.date}</div>
      <div style={{...abs(0, 152, 540, 92), background: '#0A0A0B', boxShadow: 'inset 0 2px 0 #2E2E32, inset 0 -2px 0 #2E2E32', ...code(27, C.ink), display: 'flex', alignItems: 'center', paddingLeft: 34, boxSizing: 'border-box'}}>{p.code}</div>
      {talk(asks, p.asks!, 288)}
      {talk(knows, p.says!, 388)}
    </div>
  );
};
const Seal: React.FC = () => <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={P.ink} /><path d="M10 33c6 0 6-5 11.500-5S27 33 33 33s6-5 11-5M10 24c6 0 6-5 11.500-5S27 24 33 24s6-5 11-5" stroke={PAPER} strokeWidth={3.400} fill="none" /></svg>;
const Signed: React.FC = () => <svg width={260} height={90} viewBox="0 0 260 90"><path d="M12 74C22 40 34 8 44 14c12 8-20 34-26 34 14-4 30 2 40-4 10-6 2-14-4-6-8 12 6 18 18 6l8-10c0 10-2 18 6 12l14-14M150 20c-14-6-30 6-20 16 8 8 20 8 14 20-8 12-30 8-30 0M168 18l-10 44c0 8 10 4 14-4M154 34h34M186 58l8-20c0-4 10-6 16-2M214 58c-6-6 4-20 14-18l-6 18c0 6 12 0 24-14" fill="none" stroke={P.ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>;
/** Any letter: who wrote, when, and to whom. */
const Sheet: React.FC<{from: string; where: React.ReactNode; date: string; to?: string; seal?: boolean; children: React.ReactNode}> = ({from, where, date, to = 'Attic', seal, children}) => (
  <div style={{...box(...SIZE.letter, true), borderRadius: 6}}>
    {seal && <div style={abs(64, 60)}><Seal /></div>}
    <div style={{...abs(seal ? 136 : 64, 64), ...say(36, P.ink, 600)}}>{from}</div>
    <div style={{...abs(64, 62, 692), ...say(23, P.soft, 400), textAlign: 'right', lineHeight: 1.35}}>{where}</div>
    <div style={{...abs(64, 164, 692), ...say(25, P.soft, 400), textAlign: 'right'}}>{date}</div>
    <div style={{...abs(64, 164), ...say(25, P.soft, 400)}}>{to}</div>
    {children}
  </div>
);
const text = (y: number, lines: React.ReactNode[], weight = 400) => <div style={{...abs(64, y), ...say(30, P.ink, weight), lineHeight: '44px'}}>{lines.map((l, i) => <div key={i} style={{height: 44}}>{l}</div>)}</div>;
const Post: React.FC<{mail: Mail; date: string}> = ({mail, date}) => (
  <Sheet from={mail.from} where={mail.where} date={date}>
    {text(292, ['Dear Attic,'], 500)}
    {text(372, mail.lines)}
    {text(700, ['Kind regards,'])}
    {text(788, [mail.name], 500)}
  </Sheet>
);
/** The letter of the bank. `mark`: how many of its two sentences are marked. */
export const Letter: React.FC<{mark?: number}> = ({mark = 2}) => (
  <Sheet seal from="Bjørvik Bank" where={<>Card payments<br />Oslo</>} date="8 November 2019" to="Attic, Ingrid Moe">
    {text(229, ['Dear Ingrid,'], 500)}
    {text(287, ['Thank you for calling us this morning.'])}
    {text(356, ['When a customer pays with one of our cards, our', 'system answers twice. The first answer only says', 'that the card exists.'])}
    {['The second answer is the real one,', 'and it can take two seconds.'].map((l, i) => {
      const k = Math.min(1, Math.max(0, mark - i));
      return <div key={l} style={abs(50, 508 + i * 66)}><div style={{position: 'relative', ...say(41, P.ink, 600), height: 60, display: 'flex', alignItems: 'center', padding: '0 30px 0 14px'}}>{k > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: `${k * 100}%`, ...bar(60, C.reason)}} />}<span style={{position: 'relative'}}>{l}</span></div></div>;
    })}
    {text(664, ['Please wait for it before you confirm an order.', 'We will replace this system. There is no date yet.'])}
    {text(787, ['Kind regards,'])}
    <div style={abs(58, 836)}><Signed /></div>
    {text(933, ['Per Strand'], 500)}
  </Sheet>
);
/** Any paper of the row, in its written size. */
export const Sheets: React.FC<{p: Paper; mark?: number}> = ({p, mark}) =>
  p.id === 'born' ? <Letter mark={mark} /> : p.id === 'gone' ? <Ticket photo="g04" date="14 March 2021" state="Open" head="Nobody can pay" text="412 people wrote to us from Oslo." />
    : p.kind === 'order' ? <Order photo={p.photo!} date={p.date} /> : p.kind === 'ticket' ? <Ticket photo={p.photo!} date={p.date} state="Fixed" head={p.head!} text={p.text!} /> : p.kind === 'review' ? <Review p={p} /> : <Post mail={p.mail!} date={p.date} />;
