import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Close, Fit, Opens, Over, Pile, Press, rect, Swap, Taut, Wall} from '../../src/engine/acts';
import {Cuts} from '../../src/engine/Cuts';
import {ease, ramp} from '../../src/engine/motion';
import {Line} from '../../src/engine/type';
import * as P from './product';
import {type ShotId, T, TIMING} from './timing';

// The order of the film: whole shots from src/engine/acts, given what product.tsx holds and the frames timing.ts holds. Each ends in a
// state the next one starts from (the comment at the top of each act says which). Change the order, leave one out, bring in another:
// npm run check asks for a component for every shot in timing.ts.

const len = (id: ShotId) => T[id].to - T[id].from;

const E1 = T.pile.events;
const row = P.PILE.length - 1;
const taken = P.PILE[row];
// each line pushes in, and the oldest is pushed out when there are more than two
const rows = P.PILE.map((r, i) => ({...r, at: E1.line[i] + (i ? 0 : 3), out: E1.line[i + 2]}));
const PileShot: React.FC = () => <Pile font={P.LETTERS} rows={rows} take={{row, letter: P.TAKE.letter, at: E1.take, to: P.TAKE.to, frames: len('pile') - E1.take - 5}} />;

const E2 = T.opens.events;
const OpensShot: React.FC = () => (
  <Opens
    letter={{font: P.LETTERS, ch: taken.text[P.TAKE.letter], box: P.TAKE.to, weight: taken.weight?.[0] ?? 300}}
    ink={taken.ink} ground={taken.ground} after={P.GROUNDS[0]} to={rect(P.PLACE)} grow={E2.grow} real={E2.real} edge={{shape: 'roll', from: 'top'}} bands={[P.C.rust]}
    over={<Asked i={0} from={E2.real} />}
  >
    <Fit box={P.PLACE} of={P.PLACE.w}><Live i={0} back={len('opens')} /></Fit>
  </Opens>
);
/** The things go on moving across the cuts: each reads the frame it would have if it had never stopped. */
const Live: React.FC<{i: number; back?: number}> = ({i, back = 0}) => React.cloneElement(P.THINGS[i], {at: useCurrentFrame() - back + 200});

/** The word that asked for it. */
const Asked: React.FC<{i: number; from?: number; out?: number; ink?: string}> = ({i, from = -30, out, ink = P.INKS[i]}) =>
  P.WORDS[i] ? <Line words={[P.WORDS[i]]} at={from} style={P.say(300, {color: ink, weight: 250, tracking: -0.045})} x={150} y={620} align="left" enter={{how: 'mask'}} leave={out === undefined ? undefined : {at: out, how: 'mask'}} /> : null;

const E3 = T.swap.events;
const things = [...P.THINGS.map((_, i) => <Live key={i} i={i} />), <P.Control key="control" down={0} pressed={0} />];
/** Said beside the control from the moment it is there until it is pressed. */
const Sent: React.FC<{at: number; out?: number}> = ({at, out}) => <Line words={P.SENT[0].split(' ')} at={at} stagger={2} style={P.say(150, {color: P.C.night})} x={120} y={600} align="left" enter={{how: 'mask'}} leave={out === undefined ? undefined : {at: out, how: 'cut'}} />;
const Says: React.FC<{i: number}> = ({i}) => (i < P.THINGS.length ? <Asked i={i} from={i ? E3.next[i - 1] : -30} /> : <Sent at={E3.next[i - 1]} />);
const SwapShot: React.FC = () => <Swap things={things} at={[-30, ...E3.next]} box={P.PLACE} grounds={P.GROUNDS} edge={P.C.thread} ways={['turn', 'land', 'push', 'turn', 'land']} Says={Says} />;

const E4 = T.press.events;
/** What the key brought, and what else it can bring, each rolled out over the last. */
const Cloths: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <P.Whole />
      {E4.more.map((at, n) => f >= at - 1 && <Over key={at} p={ramp(f, at - 1, at + 15, ease.sway)} shape="roll" from={n % 2 ? 'right' : 'left'} bands={[P.C.thread]}><P.Whole i={P.MORE[n]} /></Over>)}
    </>
  );
};
const PressShot: React.FC = () => (
  <Press downs={[E4.down]} go={E4.go} Control={P.Control} box={P.PLACE} to={{x: 1920, y: 1010, w: 60, h: 60}} corner={P.CORNER} grounds={[P.C.linen, P.C.sea]} bands={[P.C.rust, P.C.dusk]} under={<Cloths />} fast={E4.more.map((at) => [at - 1, at + 16] as const)}>
    <Sent at={-30} out={E4.down + 4} />
    {E4.go + 6 < len('press') - 20 && <Band><Line words={P.SENT[1].split(' ')} at={E4.go + 8} stagger={2} style={P.say(210, {color: P.C.night})} x={960} y={612} enter={{how: 'mask'}} leave={{at: len('press') - 9, how: 'mask', frames: 8}} /></Band>}
  </Press>
);
/** A band of plain cloth for the words to stand on: the pattern is too rich to read over. */
const Band: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const p = ramp(f, E4.go + 2, E4.go + 14, ease.inOut) - ramp(f, len('press') - 8, len('press') - 1, ease.leave);
  return <div style={{position: 'absolute', inset: 0}}><div style={{position: 'absolute', left: 0, right: 0, top: 540 - 180 * p, height: 360 * p, background: P.C.linen}} />{children}</div>;
};

const E5 = T.taut.events;
const LINE_Y = 126;
const Leaving: React.FC<{gone: number}> = ({gone}) => {
  const at = useCurrentFrame() + len('press');
  return (
    <>
      {[0, 1].map((half) => (
        <div key={half} style={{position: 'absolute', left: 0, top: half ? 540 + gone * 560 : -gone * 560, width: 1920, height: 540, overflow: 'hidden'}}>
          <div style={{position: 'absolute', top: half ? -540 : 0}}><P.Whole at={at} /></div>
        </div>
      ))}
    </>
  );
};
const HANGS = 3;
const TautShot: React.FC = () => (
  <Taut from={P.LINE_IN_IT(len('press'))} y={LINE_Y} ink={[P.LINE_INK, P.C.thread]} width={[9, 15]} tight={E5.tight} plucked={E5.pluck} hang={E5.hang} knock={E5.knock} Leaving={Leaving} ground={P.C.night} thing={<Live i={HANGS} />} box={P.PLACE}>
    <Asked i={HANGS} from={E5.hang} ink={P.C.linen} />
  </Taut>
);

const E6 = T.wall.events;
const LAST = 4;
/** The last thing alone on its ground: what the wall ends on and the close begins with. */
const Standing: React.FC = () => <AbsoluteFill style={{background: P.C.rust}}><Fit box={P.PLACE} of={P.PLACE.w}><Live i={1} /></Fit></AbsoluteFill>;
const WallShot: React.FC = () => (
  <Wall
    ground={P.C.night} rows={[2, 3, 2]} first={2} last={LAST} open={E6.open} close={E6.close} swells={E6.swell.map((at, i) => [at, [0, 6, 3, 1][i]] as const)}
    tiles={[
      {Shot: PileShot, at: E1.line[1] - 4}, {Shot: SwapShot, at: E3.next[1] - 4, look: [0.9, 0.5]},
      {Shot: TautShot, at: len('taut')}, {Shot: PressShot, at: E4.down - 8, look: [0.8, 0.5]}, {Shot: Standing, at: 0, look: [0.85, 0.5]},
      {Shot: SwapShot, at: E3.next[2] - 4, look: [0.9, 0.5]}, {Shot: OpensShot, at: 0},
    ]}
  />
);

const E7 = T.close.events;
const CloseShot: React.FC = () => (
  <Close thing={<Live i={1} back={-len('wall')} />} from={P.PLACE} colour={P.C.rust} mark={P.MARK} ground={P.C.night} Trace={P.Trace} name={P.NAME} line={P.LINE} address={P.ADDRESS} styles={P.STYLES} turn={E7.turn} named={E7.name} lined={E7.line} addressed={E7.address} again={E7.again} />
);

const shots: Record<ShotId, React.FC> = {pile: PileShot, opens: OpensShot, swap: SwapShot, press: PressShot, taut: TautShot, wall: WallShot, close: CloseShot};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: P.C.night}}>
    <Cuts timing={TIMING} shots={shots} />
    <P.Mix />
  </AbsoluteFill>
);
