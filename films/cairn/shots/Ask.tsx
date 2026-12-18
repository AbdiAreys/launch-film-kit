import React from 'react';
import {useCurrentFrame} from 'remotion';
import {useWidths} from '../../../src/engine/measure';
import {ease, grid, lerp, press, ramp} from '../../../src/engine/motion';
import {arrival} from '../../../src/engine/type';
import {Cursor, Ground, Word} from '../kit';
import {C, UI, W} from '../theme';
import {QUESTION, T} from '../timing';

// One question. The camera goes in with the first key, rides the caret, and is back out in time for the return key.

const E = T.ask.events;
const SIZE = 84;
const F = {x: 160, y: 300, w: 1600, h: 208}; // the field
const TX = F.x + 62;
const KEY = 128;
const COUNTS = [
  {n: '3', what: 'meetings', x: 250},
  {n: '41', what: 'messages', x: 730},
  {n: '2', what: 'documents', x: 1300},
];

export const Ask: React.FC = () => {
  const f = useCurrentFrame();
  const font = `500 ${SIZE}px ${UI}`;
  const prefixes = Array.from({length: QUESTION.length + 1}, (_, i) => ({text: QUESTION.slice(0, i), font, spacing: -0.02 * SIZE}));
  const widths = useWidths(prefixes);
  if (!widths) return <Ground color={C.slate} />;

  const typed = E.keys.filter((k) => grid(f) >= k).length;
  // the camera looks where the caret is over the next few frames, not where it was: no jerks between letters
  const caretAt = (g: number) => widths[E.keys.filter((k) => g >= k).length];
  let look = 0;
  for (let k = -7; k <= 9; k++) look += caretAt(f + k) / 17;

  const last = E.keys[E.keys.length - 1];
  const push = ramp(f, E.click + 4, E.keys[0] + 12, ease.inOut) - ramp(f, last - 10, last + 8, ease.inOut);
  const zoom = lerp(1, 2.35, push);
  const [cx, cy] = [lerp(W / 2, TX + look - 70, push), lerp(540, F.y + F.h / 2, push)];
  const focused = f >= E.click;
  const down = press(f, E.enter, 3);
  const caretOn = focused && (typed > 0 && typed < QUESTION.length ? true : Math.floor(f / 9) % 2 === 0 || f < E.keys[0]);
  const hand = ramp(f, 0, E.click - 1, ease.out);
  const away = ramp(f, E.click + 5, E.click + 15, ease.in);

  return (
    <Ground color={C.slate} grain={0.08}>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(960px, 540px) scale(${zoom}) translate(${-cx}px, ${-cy}px)`}}>
        <div style={{position: 'absolute', left: F.x, top: F.y, width: F.w, height: F.h, boxSizing: 'border-box', borderRadius: 6, background: C.slate2, border: `2px solid ${focused ? C.grey : C.slateLine}`}} />
        <div style={{position: 'absolute', left: TX, top: F.y, height: F.h, lineHeight: `${F.h}px`, font, fontFamily: UI, letterSpacing: '-0.02em', whiteSpace: 'pre', display: 'flex', alignItems: 'center', color: typed ? C.chalk : C.slateQuiet}}>
          {typed ? QUESTION.slice(0, typed) : 'Ask Cairn'}
        </div>
        {caretOn ? <div style={{position: 'absolute', left: TX + widths[typed] + (typed ? 4 : -7), top: F.y + 52, width: 5, height: F.h - 104, background: C.blaze}} /> : null}
        {/* the return key: a real key, with a side that disappears as it goes down */}
        <div style={{position: 'absolute', left: F.x + F.w - KEY - 40, top: F.y + (F.h - KEY) / 2 - 5, width: KEY, height: KEY}}>
          <div style={{position: 'absolute', inset: 0, top: 10, borderRadius: 6, background: '#0F1214'}} />
          <div style={{position: 'absolute', inset: 0, borderRadius: 6, background: typed === QUESTION.length ? C.chalk : C.slateLine, transform: `translateY(${down * 9}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={64} height={64} viewBox="0 0 64 64" fill="none" stroke={typed === QUESTION.length ? C.slate : C.slateQuiet} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M52 14V30C52 35 49 38 44 38H14M26 26L13 38L26 50" />
            </svg>
          </div>
        </div>
        {/* each count comes up from behind its own baseline as the search finds it, its label a beat behind */}
        {COUNTS.map((c, i) => {
          const p = arrival(f, E.found[i], {how: 'mask', frames: 8});
          if (!p.shown) return null;
          const label = arrival(f, E.found[i] + 3, {how: 'rise', frames: 9});
          return (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: c.x - 20, top: 830 - 250, width: 600, height: 250 * 1.08, overflow: 'hidden'}}>
                <Word size={250} x={20} y={250 + p.y * 250 * 1.08} color={C.chalk}>
                  {c.n}
                </Word>
              </div>
              {label.shown ? <div style={{position: 'absolute', left: c.x + 6, top: 872 + label.y * 46, opacity: label.opacity, fontFamily: UI, fontWeight: 500, fontSize: 46, color: C.slateQuiet, letterSpacing: '-0.015em'}}>{c.what}</div> : null}
            </React.Fragment>
          );
        })}
        {away < 1 ? <Cursor x={lerp(1240, 690, hand) + away * 900} y={lerp(980, 424, hand) + away * 800} size={96} press={press(f, E.click)} /> : null}
      </div>
    </Ground>
  );
};
