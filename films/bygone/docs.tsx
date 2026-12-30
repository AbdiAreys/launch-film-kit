import React from 'react';
import {C, Face, MONO, Photo, THINGS, abs, bar, code, say} from './kit';

// Everything the team at Attic ever wrote. Drawn at one size and used small, large and cut off.
const PAPER = '#F4F3F0';
const P = {ink: '#161514', soft: '#77746E', hair: '#DAD8D2'};
const box = (w: number, h: number, paper?: boolean): React.CSSProperties => ({position: 'relative', width: w, height: h, borderRadius: paper ? 10 : 24, background: paper ? PAPER : '#131315', boxShadow: paper ? undefined : 'inset 0 0 0 2px #2E2E32', overflow: 'hidden'});
const Pic: React.FC<{id: string; w: number; h: number; style?: React.CSSProperties}> = ({id, w, h, style}) => { const t = THINGS.find((x) => x.photo === id)!; return <div style={{position: 'absolute', width: w, height: h, overflow: 'hidden', ...style}}><Photo name={id} w={w} h={h} fx={t.fx} fy={t.fy} zoom={t.zoom} /></div>; };
export const HIT = C.reason;

export type Doc =
  | {k: 'ticket'; t: number; no: string; date: string; who: string; title: string; lines: string[]; photo: string; state: string}
  | {k: 'chat'; t: number; room: string; date: string; says: [string, string][]}
  | {k: 'review'; t: number; no: string; date: string; title: string; diff: string[]; who: string; note: string}
  | {k: 'commit'; t: number; hash: string; date: string; who: string; title: string; file: string}
  | {k: 'receipt'; t: number; date: string; who: string; photo: string; no: string}
  | {k: 'letter'; t: number};

export const SIZE: Record<Doc['k'], [number, number]> = {ticket: [620, 640], chat: [680, 520], review: [760, 520], commit: [620, 250], receipt: [360, 620], letter: [820, 1060]};

export const Ticket: React.FC<{d: Extract<Doc, {k: 'ticket'}>}> = ({d}) => (
  <div style={box(620, 640, true)}>
    <Pic id={d.photo} w={620} h={330} />
    <div style={{...abs(36, 356), ...say(24, P.soft, 400)}}>Ticket {d.no}, {d.date}</div>
    <div style={{...abs(36, 394), ...say(42, P.ink, 600)}}>{d.title}</div>
    <div style={{...abs(36, 456), ...say(27, P.ink, 400), lineHeight: 1.36}}>{d.lines.map((l) => <div key={l}>{l}</div>)}</div>
    <div style={{...abs(36, 582), ...say(24, P.soft, 500)}}>{d.who}</div>
    <div style={{...abs(36, 582, 548), ...say(24, P.ink, 600), textAlign: 'right'}}>{d.state}</div>
  </div>
);
export const Chat: React.FC<{d: Extract<Doc, {k: 'chat'}>; h?: number}> = ({d, h = 520}) => (
  <div style={box(680, h)}>
    <div style={{...abs(34, 26), ...say(30, C.ink, 600)}}># {d.room}</div>
    <div style={{...abs(34, 30, 612), ...say(24, C.soft, 400), textAlign: 'right'}}>{d.date}</div>
    <div style={{...abs(0, 84, 680, 2), background: '#2E2E32'}} />
    {d.says.map(([who, what], i) => (
      <div key={i} style={abs(34, 110 + i * 102, 620, 92)}>
        <Face who={who} s={56} />
        <div style={{...abs(76, -4), ...say(23, C.soft, 500)}}>{who}</div>
        <div style={{...abs(76, 26), ...say(28, C.ink, 400)}}>{what}</div>
      </div>
    ))}
  </div>
);
/** As far as `n` letters, but no word that is not finished. */
const wholeWords = (t: string, n: number) => (n >= t.length || /\s/.test(t[Math.floor(n)]) ? t.slice(0, n) : t.slice(0, n).replace(/\S+$/, ''));
/** `typed`: how many letters of what is said about it are there. */
export const Review: React.FC<{d: Extract<Doc, {k: 'review'}>; hit?: number; typed?: number}> = ({d, hit, typed = 999}) => (
  <div style={box(760, 520)}>
    <div style={{...abs(34, 26), ...say(30, C.ink, 600)}}>{d.title}</div>
    <div style={{...abs(34, 68), ...say(23, C.soft, 400)}}>Review {d.no}, {d.date}</div>
    <div style={{...abs(0, 116, 760, 230), background: '#0A0A0B', boxShadow: 'inset 0 2px 0 #2E2E32, inset 0 -2px 0 #2E2E32'}}>
      {d.diff.map((l, i) => {
        const add = l[0] === '+';
        const cut = l[0] === '-';
        return <div key={i} style={{...abs(0, 14 + i * 41, 760, 41), background: hit === i ? C.ink : add ? '#1E1E21' : undefined, ...code(23, hit === i ? C.black : add ? C.ink : cut ? '#76736E' : '#8A8883'), textDecoration: cut ? 'line-through' : undefined, display: 'flex', alignItems: 'center', paddingLeft: 34, boxSizing: 'border-box'}}>{l}</div>;
      })}
    </div>
    <Face who={d.who} s={56} style={abs(34, 384)} />
    <div style={{...abs(108, 380), ...say(23, C.soft, 500)}}>{d.who}</div>
    <div style={{...abs(108, 410), ...say(29, C.ink, 400), lineHeight: 1.3, whiteSpace: 'pre'}}>{wholeWords(d.note, typed)}</div>
  </div>
);
export const Commit: React.FC<{d: Extract<Doc, {k: 'commit'}>}> = ({d}) => (
  <div style={box(620, 250)}>
    <div style={{...abs(34, 30), ...say(36, C.ink, 600)}}>{d.title}</div>
    <div style={{...abs(34, 88), ...code(23, C.soft)}}>{d.file}</div>
    <div style={{...abs(0, 148, 620, 2), background: '#2E2E32'}} />
    <Face who={d.who} s={52} style={abs(34, 174)} />
    <div style={{...abs(102, 186), ...say(25, C.ink, 500)}}>{d.who}<span style={{color: C.soft, fontWeight: 400}}>, {d.date}</span></div>
    <div style={{...abs(34, 188, 552), ...code(23, C.soft), textAlign: 'right'}}>{d.hash}</div>
  </div>
);
export const Receipt: React.FC<{d: Extract<Doc, {k: 'receipt'}>}> = ({d}) => {
  const t = THINGS.find((x) => x.photo === d.photo)!;
  const row = (y: number, a: string, b: string, w = 400) => <><div style={{...abs(28, y), ...say(23, P.soft, 400)}}>{a}</div><div style={{...abs(28, y, 304), ...say(23, P.ink, w === 400 ? 500 : 600), textAlign: 'right'}}>{b}</div></>;
  return (
    <div style={{...box(360, 620, true), borderRadius: 4}}>
      <div style={{...abs(28, 24), ...say(36, P.ink, 600)}}>Attic</div>
      <div style={{...abs(28, 34, 304), ...say(22, P.soft, 400), textAlign: 'right'}}>{d.date}</div>
      <Pic id={d.photo} w={304} h={264} style={{left: 28, top: 88, borderRadius: 6}} />
      <div style={{...abs(28, 374), ...say(27, P.ink, 600)}}>{t.name}</div>
      {row(428, 'Order', d.no)}{row(464, 'To', `${d.who}, Oslo`)}{row(500, 'Paid', t.price, 600)}
      <svg width={304} height={44} style={abs(28, 552)}>{Array.from({length: 46}, (_, i) => <rect key={i} x={i * 6.700} y={0} width={((i * 7 + d.no.charCodeAt(d.no.length - 1) * (i % 5)) % 4) + 1.500} height={44} fill={P.ink} />)}</svg>
    </div>
  );
};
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
export const Paper: React.FC<{d: Doc}> = ({d}) =>
  d.k === 'ticket' ? <Ticket d={d} /> : d.k === 'chat' ? <Chat d={d} /> : d.k === 'review' ? <Review d={d} /> : d.k === 'commit' ? <Commit d={d} /> : d.k === 'receipt' ? <Receipt d={d} /> : <Letter mark={0} />;

/** The newest first, back to the first day. */
export const DOCS: Doc[] = [
  {k: 'commit', t: 2026.9, hash: 'b81e0d4', date: '2 December', who: 'Dana Cole', title: 'Tidy up the payment code', file: 'payments/capture.ts'},
  {k: 'ticket', t: 2026.8, no: '9310', date: '20 October 2026', who: 'Lena, Bergen', title: 'The chair is perfect', lines: ['Could I get the same one', 'in brown?'], photo: 'g13', state: 'Closed'},
  {k: 'chat', t: 2026.6, room: 'payments', date: '4 August 2026', says: [['Mira Holt', 'does anybody know this file?'], ['Aisha Lund', 'the one from 2017?'], ['Mira Holt', 'yes'], ['Aisha Lund', 'nobody knows that file']]},
  {k: 'receipt', t: 2026.4, date: '30 May 2026', who: 'Nora', photo: 'g07', no: 'A 341 882'},
  {k: 'review', t: 2026.1, no: '6120', date: '3 February 2026', title: 'Move the payment code', diff: ['  src/pay/capture.ts', '- src/pay/index.ts', '+ payments/capture.ts', '+ payments/refund.ts', '+ payments/banks.ts'], who: 'Tomas Rey', note: 'Same code, new folder.\nI did not touch the wait.'},
  {k: 'ticket', t: 2025.8, no: '8804', date: '19 October 2025', who: 'Jakob, Tromsø', title: 'The clock is two minutes late', lines: ['It is from 1954, so I do not', 'mind. The website is too.'], photo: 'g16', state: 'Fixed'},
  {k: 'commit', t: 2025.5, hash: '77af302', date: '1 July 2025', who: 'Aisha Lund', title: 'Small shops have no VAT number', file: 'checkout/vat.ts'},
  {k: 'receipt', t: 2025.3, date: '11 April 2025', who: 'Eirik', photo: 'g12', no: 'A 298 114'},
  {k: 'chat', t: 2025.1, room: 'warehouse', date: '6 February 2025', says: [['Bjarne Lie', 'who sorted the list'], ['Mira Holt', 'me, by name'], ['Bjarne Lie', 'we walk past every shelf twice'], ['Mira Holt', 'sorry. putting it back']]},
  {k: 'review', t: 2024.45, no: '4471', date: '12 June 2024', title: 'Faster checkout', diff: ['  const first = await bank.capture(order)', '  if (!first.ok) return decline(order)', '  await sleep(2000)', '- render(order)', '+ await render(order)'], who: 'Tomas Rey', note: '“Why do we sleep here?”\n“No idea. Do not touch it.”'},
  {k: 'ticket', t: 2024.3, no: '7120', date: '22 April 2024', who: 'Selma, Oslo', title: 'The letter Ø is missing', lines: ['On the typewriter it is there.', 'On my receipt it is not.'], photo: 'g15', state: 'Fixed'},
  {k: 'commit', t: 2023.9, hash: '0d93be1', date: '24 November 2023', who: 'Mira Holt', title: '59 seconds, not 60', file: 'lib/cache.ts'},
  {k: 'receipt', t: 2023.5, date: '8 July 2023', who: 'Thea', photo: 'g05', no: 'A 201 733'},
  {k: 'chat', t: 2022.66, room: 'payments', date: '29 August 2022', says: [['Mira Holt', 'who wrote this wait??'], ['Tomas Rey', 'it was before my time'], ['Mira Holt', 'can it go'], ['Tomas Rey', 'last time that went badly']]},
  {k: 'ticket', t: 2022.4, no: '5311', date: '25 May 2022', who: 'Magnus, Oslo', title: 'I cannot hear the pictures', lines: ['I am blind. Please write what', 'is in them.'], photo: 'g04', state: 'Fixed'},
  {k: 'review', t: 2021.25, no: '2101', date: '14 March 2021', title: 'Put the wait back', diff: ['  if (!first.ok) return decline(order)', '+ await sleep(2000)', '  const second = await bank.status(id)', '  if (!second.ok) return decline(order)', '  return paid(order)'], who: 'Jonas Vik', note: 'It was not useless.\n1,204 orders failed. Sorry.'},
  {k: 'ticket', t: 2021.2, no: '2093', date: '14 March 2021', who: 'Support, Oslo', title: 'Nobody can pay', lines: ['412 people have written to us', 'since 9:12. All of them in Oslo.'], photo: 'g04', state: 'Fixed'},
  {k: 'commit', t: 2021.18, hash: 'e71ac30', date: '14 March 2021', who: 'Jonas Vik', title: 'Remove a useless wait', file: 'src/pay/capture.ts'},
  {k: 'receipt', t: 2020.9, date: '2 December 2020', who: 'Amir', photo: 'g10', no: 'A 088 120'},
  {k: 'chat', t: 2020.7, room: 'lamps', date: '9 September 2020', says: [['Ingrid Moe', 'somebody bought 400 lamps'], ['Tomas Rey', 'is that good'], ['Ingrid Moe', 'we have 12 lamps']]},
  {k: 'commit', t: 2020.3, hash: 'c4410aa', date: '20 April 2020', who: 'Ingrid Moe', title: 'The tax office rounds down', file: 'src/pay/vat.ts'},
  {k: 'commit', t: 2026.3, hash: '1ce20b7', date: '9 April 2026', who: 'Mira Holt', title: 'British plugs came back', file: 'shop/plugs.ts'},
  {k: 'ticket', t: 2026.2, no: '9002', date: '2 March 2026', who: 'Olav, Oslo', title: 'Coffee tastes of 1962', lines: ['That is not a complaint.', 'Thank you.'], photo: 'g06', state: 'Closed'},
  {k: 'commit', t: 2025.9, hash: 'aa04f1d', date: '12 November 2025', who: 'Mira Holt', title: 'Tell the bank who we are', file: 'payments/banks.ts'},
  {k: 'ticket', t: 2025.2, no: '8113', date: '3 March 2025', who: 'Ronja, Voss', title: 'It only shows snow', lines: ['Is the television broken or', 'is it just old?'], photo: 'g17', state: 'Closed'},
  {k: 'commit', t: 2024.7, hash: '5d1be90', date: '1 September 2024', who: 'Aisha Lund', title: 'The box weighs 200 grams', file: 'shipping/weight.ts'},
  {k: 'ticket', t: 2024.1, no: '6904', date: '7 February 2024', who: 'Bjarne, Oslo', title: 'Three chairs, not four', lines: ['I ordered a set. Who sells', 'three chairs?'], photo: 'g14', state: 'Fixed'},
  {k: 'review', t: 2023.7, no: '3910', date: '4 September 2023', title: 'Sharper photographs', diff: ['  photo.width = 1200', '- photo.quality = 60', '+ photo.quality = 82', '  photo.strip = true', '  save(photo)'], who: 'Aisha Lund', note: 'At 81 the wood looks grey.\nI tried every number.'},
  {k: 'ticket', t: 2023.2, no: '6200', date: '16 March 2023', who: 'Kari, Oslo', title: 'The radio speaks German', lines: ['All day. My mother likes it.', 'Can I keep it?'], photo: 'g11', state: 'Closed'},
  {k: 'chat', t: 2023.1, room: 'payments', date: '9 February 2023', says: [['Aisha Lund', 'why does nothing work at 3'], ['Ingrid Moe', 'the bank is asleep'], ['Aisha Lund', 'banks sleep?'], ['Ingrid Moe', 'this one does. one hour']]},
  {k: 'commit', t: 2022.9, hash: 'f09a7c3', date: '30 November 2022', who: 'Tomas Rey', title: 'Paid in two tabs, sent twice', file: 'checkout/tabs.ts'},
  {k: 'review', t: 2022.2, no: '2877', date: '10 March 2022', title: 'Old iPads lose the first tap', diff: ["- button.on('click', pay)", "+ button.on('touchend', pay)", '  button.focus()', '  if (tab.hidden) return', '  pay(order)'], who: 'Mira Holt', note: 'Eleven of them left.\nThey buy a lot of lamps.'},
  {k: 'ticket', t: 2021.6, no: '2990', date: '11 August 2021', who: 'Henrik, Moss', title: 'It rocks too well', lines: ['The cat is afraid of it. Do', 'you take it back?'], photo: 'g08', state: 'Closed'},
  {k: 'commit', t: 2021.5, hash: '3b7dd15', date: '2 July 2021', who: 'Ingrid Moe', title: 'The fourth try locks the card', file: 'src/pay/retry.ts'},
  {k: 'ticket', t: 2020.5, no: '1702', date: '3 June 2020', who: 'Aisha, Oslo', title: 'Is it really pink?', lines: ['On my screen it is brown. On', 'my table it is pink.'], photo: 'g03', state: 'Closed'},
  {k: 'review', t: 2020.2, no: '1204', date: '9 March 2020', title: 'Whole kroner', diff: ['- const sum = price * 1.25', '+ const vat = Math.floor(price * 0.25)', '+ const sum = price + vat', '  if (!sum) return', '  return sum'], who: 'Ingrid Moe', note: 'The tax office rounds down.\nThey sent us a letter.'},
  {k: 'review', t: 2019.86, no: '902', date: '8 November 2019', title: 'Wait for the second answer', diff: ['  const first = await bank.capture(order)', '  if (!first.ok) return decline(order)', '+ await sleep(2000)', '+ const second = await bank.status(id)', '+ if (!second.ok) return decline(order)'], who: 'Ingrid Moe', note: 'Called Bjørvik Bank.\nThey need two seconds to answer.'},
  {k: 'ticket', t: 2019.85, no: '1187', date: '6 November 2019', who: 'Ingunn, Oslo', title: 'Paid, but no order', lines: ['The money is gone and the', 'telephone never came.'], photo: 'g01', state: 'Fixed'},
];
export const byNo = (no: string) => DOCS.find((d) => ('no' in d && d.no === no) || ('hash' in d && d.hash === no))!;
void MONO;
