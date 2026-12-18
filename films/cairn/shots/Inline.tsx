import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Grain} from '../../../src/engine/Grain';
import {ease, lerp, pop, ramp} from '../../../src/engine/motion';
import {Line} from '../../../src/engine/type';
import {say} from '../kit';
import {Mark} from '../mark';
import {C, DOC, H, MONO, UI, W} from '../theme';
import {T} from '../timing';

// The same question turns up in a document and in a chat. The answer turns up in both.

const E = T.inline.events;
const HALF = W / 2;

const Person: React.FC<{name: string; color: string; size?: number}> = ({name, color, size = 60}) => (
  <div style={{width: size, height: size, flex: 'none', borderRadius: 4, background: color, color: C.slate, fontSize: size * 0.5, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{name[0]}</div>
);

const Reply: React.FC<{dark?: boolean; width: number}> = ({dark, width}) => (
  <div style={{width, boxSizing: 'border-box', borderRadius: 6, background: dark ? C.slate2 : C.card, border: `2px solid ${dark ? C.slateLine : C.line}`, padding: '26px 30px 28px', color: dark ? C.chalk : C.slate, boxShadow: dark ? 'none' : '0 18px 50px rgba(28,32,35,0.16)'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 30, fontWeight: 600}}>
      <div style={{width: 48, height: 48, borderRadius: 4, background: C.lichen, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Mark size={40} />
      </div>
      Cairn
    </div>
    <div style={{marginTop: 18, fontSize: 42, lineHeight: '54px', fontWeight: 500, letterSpacing: '-0.015em'}}>You dropped it on 14 October. Refunds ran four times higher.</div>
    {/* the receipts are the promise, so they are as big as the answer */}
    <div style={{marginTop: 18, paddingTop: 16, borderTop: `2px solid ${dark ? C.slateLine : C.line}`, fontSize: 38, lineHeight: '54px', color: dark ? C.slateQuiet : C.quiet, whiteSpace: 'nowrap'}}>
      Pricing sync <span style={{fontFamily: MONO, fontSize: 36}}>14:32</span>
      <br />
      Refunds by plan <span style={{fontFamily: MONO, fontSize: 36, wordSpacing: '-0.3em'}}>row 4</span>
    </div>
  </div>
);

export const Inline: React.FC = () => {
  const f = useCurrentFrame();
  const asked = pop(f, E.asked);
  const doc = pop(f, E.doc);
  const chat = pop(f, E.chat);
  const drift = lerp(0, -26, ramp(f, 0, 72, ease.linear));
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', fontFamily: UI}}>
      {/* a document */}
      <div style={{position: 'absolute', left: 0, top: 0, width: HALF, height: H, background: '#F6F0E1', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 92, top: 84 + drift, width: 780, fontFamily: DOC, color: C.slate}}>
          <div style={{fontSize: 62, fontWeight: 600, letterSpacing: '-0.02em'}}>Pricing for next year</div>
          <div style={{marginTop: 26, fontSize: 36, lineHeight: '56px'}}>
            One price, per person, per month. <span style={{background: f >= E.asked ? 'rgba(138,144,140,0.38)' : 'none'}}>No yearly option for now.</span> Larger teams talk to us.
          </div>
        </div>
        {f >= E.asked ? (
          <div style={{position: 'absolute', left: 92, top: 356 + drift, width: 776, boxSizing: 'border-box', borderRadius: 6, background: C.card, border: `2px solid ${C.line}`, padding: '22px 28px', display: 'flex', gap: 20, alignItems: 'center', transform: `scale(${0.94 + 0.06 * asked})`, transformOrigin: '0 0', boxShadow: '0 12px 36px rgba(28,32,35,0.10)'}}>
            <Person name="Tom" color={C.grey} />
            <div style={{fontSize: 38, color: C.slate, fontWeight: 500, letterSpacing: '-0.015em', whiteSpace: 'nowrap'}}>Should we bring back annual?</div>
          </div>
        ) : null}
        {f >= E.doc ? (
          <div style={{position: 'absolute', left: 92, top: 486 + drift, transform: `scale(${0.92 + 0.08 * doc})`, transformOrigin: '0 0'}}>
            <Reply width={776} />
          </div>
        ) : null}
      </div>
      {/* a chat */}
      <div style={{position: 'absolute', left: HALF, top: 0, width: HALF, height: H, background: C.slate, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 92, top: 84 + drift, width: 800, color: C.chalk}}>
          {[
            {who: 'June', c: '#B9A58B', t: 'Customer wants to pay yearly again'},
            {who: 'Tom', c: C.grey, t: 'did we ever actually decide on that?'},
          ].map((m, i) => (
            <div key={i} style={{display: 'flex', gap: 24, marginBottom: 40}}>
              <Person name={m.who} color={m.c} size={84} />
              <div>
                <div style={{fontSize: 30, fontWeight: 600}}>{m.who}</div>
                <div style={{fontSize: 40, lineHeight: '52px', letterSpacing: '-0.015em', whiteSpace: 'nowrap'}}>{m.t}</div>
              </div>
            </div>
          ))}
        </div>
        {f >= E.chat ? (
          <div style={{position: 'absolute', left: 92, top: 372 + drift, transform: `scale(${0.92 + 0.08 * chat})`, transformOrigin: '0 0'}}>
            <Reply width={776} dark />
          </div>
        ) : null}
      </div>
      {/* one line across both, slate on the page and chalk on the dark */}
      {[0, 1].map((k) => (
        <div key={k} style={{position: 'absolute', left: k * HALF, top: 0, width: HALF, height: H, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: -k * HALF, top: 0, width: W, height: H}}>
            <Line words={[['Answers where', 'you’re arguing.'][k]]} at={[-999]} style={say(112, {color: k ? C.chalk : C.slate})} x={k * HALF + HALF / 2} y={990} enter={{how: 'cut'}} />
          </div>
        </div>
      ))}
      <Grain opacity={0.05} />
    </div>
  );
};
