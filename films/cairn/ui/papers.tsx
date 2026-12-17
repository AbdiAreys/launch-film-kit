import React from 'react';
import {C, DOC, MONO, UI} from '../theme';
import {CALLS, SHEET, TRANSCRIPT} from './story';

// The nine pages that land on the table, 1000 x 1300 each. Blender prints them on paper, so they carry no effects.
// Numbers 2, 5 and 8 are the ones that matter; the other six are the ordinary paperwork of any team.

const P = 88;
const ink = C.slate;
const Page: React.FC<{children: React.ReactNode; bg?: string; font?: string}> = ({children, bg = '#FCFBF7', font = UI}) => (
  <div style={{position: 'absolute', inset: 0, background: bg, color: ink, fontFamily: font, padding: P, boxSizing: 'border-box', overflow: 'hidden'}}>{children}</div>
);
const Title: React.FC<{children: React.ReactNode; size?: number; font?: string}> = ({children, size = 64, font}) => (
  <div style={{fontSize: size, lineHeight: 1.08, fontWeight: 600, letterSpacing: '-0.025em', fontFamily: font}}>{children}</div>
);
const Meta: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{fontSize: 28, color: C.quiet, marginTop: 14}}>{children}</div>;

const Standup: React.FC = () => (
  <Page>
    <Title>Standup, Tuesday</Title>
    <div style={{marginTop: 52, fontSize: 36, lineHeight: '58px'}}>
      {['Import still times out over 2 GB', 'New onboarding copy is in review', 'Tom out Thursday and Friday', 'Who owns the status page?', 'Move the demo to 3 pm', 'Invoices: waiting on finance', 'Ask June about the March numbers'].map((t) => (
        <div key={t} style={{display: 'flex', gap: 22, marginBottom: 24}}>
          <span style={{width: 30, height: 30, marginTop: 14, border: `3px solid ${C.grey}`, borderRadius: 4, flex: 'none'}} />
          {t}
        </div>
      ))}
    </div>
  </Page>
);

export const TranscriptPaper: React.FC = () => (
  <Page>
    <Title>{TRANSCRIPT.title}</Title>
    <Meta>{TRANSCRIPT.meta}</Meta>
    <div style={{marginTop: 50}}>
      {TRANSCRIPT.lines.map((l, i) => (
        <div key={i} style={{display: 'flex', gap: 30, marginBottom: 34}}>
          <span style={{fontFamily: MONO, fontSize: 28, color: C.quiet, width: 96, paddingTop: 5, flex: 'none'}}>{l.t}</span>
          <div style={{fontSize: 36, lineHeight: '46px'}}>
            <div style={{fontWeight: 600, fontSize: 30, lineHeight: '38px'}}>{l.who}</div>
            {l.text}
          </div>
        </div>
      ))}
    </div>
  </Page>
);

const Budget: React.FC = () => (
  <Page bg="#F4F3EC">
    <Title size={54}>Hiring plan, second half</Title>
    <div style={{marginTop: 60, fontSize: 32}}>
      {[['Support lead', 'open'], ['Backend, two roles', 'open'], ['Designer', 'signed'], ['Finance, half time', 'paused'], ['Data', 'paused'], ['Field marketing', 'open'], ['Office manager', 'signed']].map(([a, b]) => (
        <div key={a} style={{display: 'flex', justifyContent: 'space-between', borderTop: `2px solid ${C.line}`, padding: '28px 0'}}>
          <span>{a}</span>
          <span style={{color: C.quiet}}>{b}</span>
        </div>
      ))}
    </div>
  </Page>
);

const Plan: React.FC = () => (
  <Page font={UI}>
    <Title size={54}>Migration, roughly</Title>
    <svg width={824} height={980} style={{marginTop: 40}}>
      <g fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
        <path d="M30 70C120 62 220 66 330 64C334 110 332 160 328 196C230 202 130 198 34 202C28 160 30 110 30 70Z" />
        <path d="M480 300C580 294 690 298 796 296C800 340 798 392 792 428C690 434 590 430 486 434C478 390 480 340 480 300Z" />
        <path d="M60 560C170 552 280 558 372 554C378 600 374 652 370 690C270 696 160 690 66 694C58 650 60 600 60 560Z" />
        <path d="M340 136C440 150 560 190 626 276M604 258L628 280L640 250" />
        <path d="M480 384C380 420 270 470 220 536M214 504L216 542L252 530" />
        <path d="M380 630C520 640 640 720 690 830M662 812L694 838L704 800" strokeDasharray="14 18" />
      </g>
      {[['Read replica', 76, 146], ['Dual write', 560, 376], ['Cut over', 130, 638], ['and then?', 610, 910]].map(([t, x, y]) => (
        <text key={t as string} x={x as number} y={y as number} fontSize={38} fontFamily={UI} fill={ink}>{t}</text>
      ))}
    </svg>
  </Page>
);

export const SheetPaper: React.FC = () => (
  <Page bg="#FFFFFF">
    <Title>{SHEET.title}</Title>
    <Meta>August and September</Meta>
    <table style={{marginTop: 56, width: '100%', borderCollapse: 'collapse', fontSize: 31, fontVariantNumeric: 'tabular-nums'}}>
      <tbody>
        {[SHEET.head, ...SHEET.rows].map((r, i) => (
          <tr key={i} style={{borderBottom: `2px solid ${i === 0 ? ink : C.line}`, color: i === 0 ? C.quiet : ink, fontWeight: i === SHEET.rows.length ? 600 : 400}}>
            {r.map((c, j) => (
              <td key={j} style={{padding: '31px 0', textAlign: j ? 'right' : 'left', whiteSpace: 'nowrap'}}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </Page>
);

const Letter: React.FC = () => (
  <Page font={DOC} bg="#FBF8F0">
    <div style={{fontSize: 34, lineHeight: '54px'}}>
      <p style={{margin: '10px 0 40px'}}>Hello all,</p>
      <p style={{margin: '0 0 34px'}}>Thank you for the time on Monday. I have written down what I think we agreed, and I would be glad to be corrected on any of it.</p>
      <p style={{margin: '0 0 34px'}}>The short version is that the new contract starts in January, the old one runs out quietly, and nobody has to move a thing until spring.</p>
      <p style={{margin: '0 0 34px'}}>There was one point about notice periods that I did not catch. I believe Tom did.</p>
      <p style={{margin: '0 0 34px'}}>Warmly,</p>
      <p style={{margin: 0}}>A. Lindqvist</p>
    </div>
  </Page>
);

const Chart: React.FC = () => (
  <Page>
    <Title size={54}>Signups by week</Title>
    <svg width={824} height={900} style={{marginTop: 70}}>
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={0} x2={824} y1={40 + i * 170} y2={40 + i * 170} stroke={C.line} strokeWidth={2} />)}
      {[210, 260, 240, 330, 300, 410, 470, 440, 560, 610].map((v, i) => <rect key={i} x={i * 84} y={720 - v} width={56} height={v} fill={C.grey} />)}
      <text x={0} y={790} fontSize={28} fontFamily={UI} fill={C.quiet}>July</text>
      <text x={824} y={790} textAnchor="end" fontSize={28} fontFamily={UI} fill={C.quiet}>September</text>
    </svg>
  </Page>
);

export const CallsPaper: React.FC = () => (
  <Page font={DOC} bg="#FCFAF3">
    <Title size={68} font={DOC}>{CALLS.title}</Title>
    <div style={{marginTop: 50, fontSize: 41, lineHeight: '62px'}}>
      {CALLS.body.map((t) => <p key={t} style={{margin: '0 0 40px'}}>{t}</p>)}
    </div>
  </Page>
);

const Checklist: React.FC = () => (
  <Page bg="#F6F5EF">
    <Title size={54}>Release 4.2</Title>
    <div style={{marginTop: 56, fontSize: 34}}>
      {['Changelog', 'Screenshots', 'Docs: importing', 'Docs: permissions', 'Tell the beta group', 'Turn off the old flag', 'Cake'].map((t, i) => (
        <div key={t} style={{display: 'flex', alignItems: 'center', gap: 26, padding: '22px 0', color: i < 4 ? C.quiet : ink, textDecoration: i < 4 ? 'line-through' : 'none'}}>
          <span style={{width: 34, height: 34, borderRadius: 4, background: i < 4 ? C.grey : 'none', border: `3px solid ${C.grey}`, boxSizing: 'border-box'}} />
          {t}
        </div>
      ))}
    </div>
  </Page>
);

export const PAPERS: React.FC[] = [Standup, TranscriptPaper, Budget, Plan, SheetPaper, Letter, Chart, CallsPaper, Checklist];
