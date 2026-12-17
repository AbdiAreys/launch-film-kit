import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Grain} from '../../../src/engine/Grain';
import {ease, ramp} from '../../../src/engine/motion';
import {Paint} from '../../../src/engine/Paint';
import {C, DOC, MONO, UI, W} from '../theme';
import {T} from '../timing';
import {CALLS, CHAT, SHEET, TRANSCRIPT} from '../ui/story';

// Four of the team's own pages, one a beat. The page changes; the line that matters, and the paint on it, do not move.

const MID = 560; // the centre of the line that matters, on every page
const BEAT = 18;

const Stroke: React.FC<{i: number; x: number; w: number; h?: number}> = ({i, x, w, h = 124}) => {
  const f = useCurrentFrame();
  const at = T.pages.events.mark[i];
  return (
    <div style={{position: 'absolute', left: x, top: MID - h / 2, width: w, height: h, transform: `rotate(${[-0.5, 0.4, -0.3, 0.5][i]}deg)`}}>
      <Paint w={w} h={h} p={ramp(f, at - 1, at + 6, ease.out)} color={C.blaze} seed={i + 2} ragged={0.8} bristles={26} sag={i % 2 ? 5 : -5} />
    </div>
  );
};

const Transcript: React.FC = () => {
  const key = TRANSCRIPT.lines.findIndex((l) => l.key);
  return (
    <AbsoluteFill style={{background: '#FDFDFB', fontFamily: UI, color: C.slate}}>
      <Stroke i={0} x={352} w={1400} />
      {TRANSCRIPT.lines.map((l, i) => (
        <div key={i} style={{position: 'absolute', left: 130, top: MID - 94 + (i - key) * 226, width: 1700}}>
          <div style={{position: 'absolute', left: 0, top: 58, fontFamily: MONO, fontSize: 46, color: C.quiet}}>{l.t}</div>
          <div style={{position: 'absolute', left: 270, top: -8, fontSize: 38, fontWeight: 600}}>{l.who}</div>
          <div style={{position: 'absolute', left: 270, top: 48, fontSize: 70, lineHeight: '92px', letterSpacing: '-0.022em', whiteSpace: 'nowrap'}}>{l.text}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

const Notes: React.FC = () => (
  <AbsoluteFill style={{background: '#F6F0E1', fontFamily: DOC, color: C.slate}}>
    <Stroke i={1} x={176} w={1480} />
    <div style={{position: 'absolute', left: 240, top: MID - 470, width: 1440, fontSize: 68, lineHeight: '104px', letterSpacing: '-0.012em'}}>
      <div style={{position: 'absolute', top: -82, color: C.quiet}}>{CALLS.body[0]}</div>
      <div style={{position: 'absolute', top: 168, width: 1440}}>{CALLS.body[1]}</div>
      <div style={{position: 'absolute', top: 418, whiteSpace: 'nowrap'}}>{CALLS.body[2]}</div>
      <div style={{position: 'absolute', top: 602}}>{CALLS.body[3]}</div>
    </div>
  </AbsoluteFill>
);

const Sheet: React.FC = () => {
  const cols = [120, 1010, 1330, 1640];
  const ROW = 132;
  return (
    <AbsoluteFill style={{background: '#FFFFFF', fontFamily: UI, color: C.slate, fontVariantNumeric: 'tabular-nums'}}>
      {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4].map((k) => <div key={k} style={{position: 'absolute', left: 0, right: 0, top: MID + (k + 0.5) * ROW, height: 2, background: C.line}} />)}
      {[900, 1254, 1574].map((x) => <div key={x} style={{position: 'absolute', top: 0, bottom: 0, left: x, width: 2, background: C.line}} />)}
      <Stroke i={2} x={50} w={1850} h={128} />
      {[SHEET.head, ...SHEET.rows].map((r, i) => {
        const y = MID + (i - 1 - SHEET.key) * ROW;
        return r.map((c, j) => (
          <div
            key={`${i}-${j}`}
            style={{
              position: 'absolute',
              top: y - 44,
              ...(j ? {right: W - cols[j] - 210} : {left: cols[0]}),
              fontSize: 62,
              lineHeight: '88px',
              letterSpacing: '-0.02em',
              fontWeight: i - 1 === SHEET.key ? 500 : 400,
              color: i === 0 ? C.quiet : C.slate,
              whiteSpace: 'nowrap',
            }}
          >
            {c}
          </div>
        ));
      })}
    </AbsoluteFill>
  );
};

const Chat: React.FC = () => {
  const key = CHAT.messages.findIndex((m) => m.key);
  return (
    <AbsoluteFill style={{background: C.slate, fontFamily: UI, color: C.chalk}}>
      <Stroke i={3} x={240} w={1290} />
      {/* the day, so the date on the decision card has a source */}
      <div style={{position: 'absolute', right: 110, top: 96, fontSize: 46, fontWeight: 500, color: C.slateQuiet}}>{CHAT.day}</div>
      {CHAT.messages.map((m, i) => (
        <div key={i} style={{position: 'absolute', left: 130, top: MID - 112 + (i - key) * 252, width: 1700}}>
          <div style={{position: 'absolute', left: 0, top: 4, width: 112, height: 112, borderRadius: 6, background: [C.grey, '#B9A58B', '#7C8F9A'][['Tom', 'June', 'Priya'].indexOf(m.who)], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 600, color: C.slate}}>
            {m.who[0]}
          </div>
          <div style={{position: 'absolute', left: 160, top: -8, fontSize: 40, fontWeight: 600, whiteSpace: 'nowrap'}}>
            {m.who}
            <span style={{fontFamily: MONO, fontWeight: 400, fontSize: 34, color: C.slateQuiet, marginLeft: 20}}>{m.t}</span>
          </div>
          <div style={{position: 'absolute', left: 160, top: 66, fontSize: 70, lineHeight: '92px', letterSpacing: '-0.022em', whiteSpace: 'nowrap', color: m.key ? C.slate : C.chalk}}>
            {m.key ? <KeyText text={m.text} /> : m.text}
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

/** On the dark page the line is chalk until the paint reaches it, then slate on the paint. */
const KeyText: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame();
  const at = T.pages.events.mark[3];
  const p = ramp(f, at - 1, at + 6, ease.out);
  return (
    <span style={{position: 'relative', color: C.chalk}}>
      <span style={{clipPath: `inset(-20% 0 -20% ${p * 100}%)`, display: 'inline-block'}}>{text}</span>
      <span style={{position: 'absolute', left: 0, top: 0, color: C.slate, clipPath: `inset(-20% ${(1 - p) * 100}% -20% 0)`}}>{text}</span>
    </span>
  );
};

const PAGES = [Transcript, Notes, Sheet, Chat];

export const Pages: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(3, Math.floor(f / BEAT + 1e-6));
  const Page = PAGES[i];
  const t = (f - i * BEAT) / BEAT;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1.02 + 0.035 * t})`, transformOrigin: `50% ${MID}px`}}>
        <Page />
      </div>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
