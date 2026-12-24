import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Close, Dive, Fit, Hung, onScreen, Pile, Press, Swap, Taut, Wall, boxAt, type WorldProps} from '../../src/engine/acts';
import {Cuts} from '../../src/engine/Cuts';
import {ease, ramp} from '../../src/engine/motion';
import {Line} from '../../src/engine/type';
import * as P from './product';
import {type ShotId, T, TIMING} from './timing';

// The order of the film: whole shots from src/engine/acts, given what product.tsx holds and the frames timing.ts holds. Each ends in a
// state the next one starts from (the comment at the top of each act says which). Change the order, leave one out, bring in another:
// npm run check asks for a component for every shot in timing.ts.

const len = (id: ShotId) => T[id].to - T[id].from;

const E1 = T.press.events;
/** What the key uncovers, and the stops coming down on it one after the other. */
const Uncovered: React.FC = () => {
  const f = useCurrentFrame();
  return <P.Before shown={E1.stop.reduce((n, at) => n + ramp(f, at - 5, at + 3, ease.linear), 0)} />;
};
const PressShot: React.FC = () => (
  <Press downs={[E1.down]} go={E1.go} Control={P.Control} box={P.CONTROL} corner={P.CORNER} to={boxAt(P.START[0], P.START[1], 34)} grounds={[P.C.asphalt, P.C.asphalt]} bands={[P.C.signal, P.C.paint]} under={<Uncovered />} fast={E1.stop.map((at) => [at - 6, at + 4] as const)}>
    <Line words={P.ASK[0].split(' ')} at={-20} style={P.say(230)} x={990} y={500} align="left" leave={{at: E1.go, how: 'mask'}} enter={{how: 'mask'}} />
    <Line words={P.ASK[1].split(' ')} at={E1.down + 8} stagger={3} style={P.say(230, {color: P.C.signal})} x={990} y={730} align="left" leave={{at: E1.go + 2, how: 'mask'}} enter={{how: 'mask'}} />
  </Press>
);

const E2 = T.dive.events;
const Screen: React.FC<WorldProps> = (p) => {
  const f = useCurrentFrame();
  return <P.World {...p} better={ramp(f, E2.better, E2.better + 22, ease.linear)} />;
};
const Around: React.FC<{row: (i: number) => number}> = ({row}) => {
  const f = useCurrentFrame();
  return <P.Rest row={row} better={ramp(f, E2.better, E2.better + 18, ease.inOut)} />;
};
const going = [[6, 0], ...E2.pass.map((at, i) => [at, P.PASSES[i + 1]])] as [number, number][];
const DiveShot: React.FC = () => (
  <Dive World={Screen} path={P.PATH} going={going} wide={P.WIDE} close={P.CLOSE} into={E2.into} back={E2.back} home={P.HOME} view={P.VIEW} Rest={Around} Head={P.Head} ground={P.C.asphalt} />
);

const E3 = T.taut.events;
const LINE_Y = 130;
const drawn = P.PATH_AFTER.map((p) => onScreen(p, P.VIEW, P.HOME));
const Leaving: React.FC<{gone: number}> = ({gone}) => (
  <>
    <div style={{position: 'absolute', left: P.HOME.x + gone * 1400, top: P.HOME.y, width: P.HOME.w, height: P.HOME.h, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${P.HOME.w / 2 - P.VIEW.x * P.VIEW.s}px, ${P.HOME.h / 2 - P.VIEW.y * P.VIEW.s}px) scale(${P.VIEW.s})`}}>
        <P.World k={1} s={P.VIEW.s} whole={1} better={1} routed={0} />
      </div>
    </div>
    <P.Rest row={() => 1} better={1} gone={gone} />
  </>
);
const TautShot: React.FC = () => (
  <Taut from={drawn} y={LINE_Y} ink={[P.C.signal, P.C.signal]} width={[22, 16]} tight={E3.tight} plucked={E3.pluck} hang={E3.hang} knock={E3.knock} Leaving={Leaving} ground={P.GROUNDS[0]} thing={P.THINGS[0]} box={P.PLACE}>
    <Says i={0} from={E3.hang} out={1e6} />
  </Taut>
);

const Says: React.FC<{i: number; from?: number; out?: number}> = ({i, from = -30, out = len('swap') - 10}) => (
  <>
    {P.PLACES.map((text, n) => <Line key={n} words={text.split(' ')} at={from + n * 5} stagger={2} style={P.say(150, {color: P.INKS[i]})} x={1040} y={520 + n * 150} align="left" enter={{how: 'mask'}} leave={{at: out, how: 'mask', frames: 9}} />)}
  </>
);
const SwapShot: React.FC = () => (
  <Swap things={P.THINGS} at={[-30, ...T.swap.events.next]} box={P.PLACE} grounds={P.GROUNDS} edge={P.C.signal} ways={['land', 'turn', 'push', 'land', 'turn']} behind={<Hung y={LINE_Y} box={P.PLACE} width={16} ink={P.C.signal} />} Says={Says} />
);

const E5 = T.pile.events;
const last = P.THINGS.length - 1;
const Pushed: React.FC = () => {
  const p = ramp(useCurrentFrame(), 0, 9, ease.leave);
  return p < 1 ? <Fit box={{...P.PLACE, y: P.PLACE.y + p * 1000}} of={P.PLACE.w}>{P.THINGS[last]}</Fit> : null;
};
const PileShot: React.FC = () => <Pile font={P.LETTERS} rows={P.PILE.map((r, i) => ({...r, at: E5.line[i] + (i ? 0 : 4), out: E5.line[i + 2]}))}><Pushed /></Pile>;

const E6 = T.wall.events;
/** The last thing alone on its ground: what the wall ends on and the close begins with. */
const Standing: React.FC = () => <AbsoluteFill style={{background: P.GROUNDS[last]}}><Fit box={P.PLACE} of={P.PLACE.w}>{P.THINGS[last]}</Fit></AbsoluteFill>;
const WallShot: React.FC = () => (
  <Wall
    ground={P.C.asphalt} rows={[3, 2, 3]} first={3} last={4} open={E6.open} close={E6.close} swells={E6.swell.map((at, i) => [at, [1, 7, 5, 0][i]] as const)}
    tiles={[
      {Shot: PressShot, at: 0}, {Shot: DiveShot, at: E2.back - 40}, {Shot: SwapShot, at: T.swap.events.next[0] - 6},
      {Shot: PileShot, at: len('pile')}, {Shot: Standing, at: 0, hold: true, look: [0.2, 0.5]},
      {Shot: TautShot, at: E3.pluck}, {Shot: DiveShot, at: E2.better - 6}, {Shot: SwapShot, at: T.swap.events.next[2] - 6, look: [0.2, 0.5]},
    ]}
  />
);

const E7 = T.close.events;
const CloseShot: React.FC = () => (
  <Close thing={P.THINGS[last]} from={P.PLACE} colour={P.GROUNDS[last]} mark={P.MARK} ground={P.C.asphalt} Trace={P.Trace} name={P.NAME} line={P.LINE} address={P.ADDRESS} styles={P.STYLES} turn={E7.turn} named={E7.name} lined={E7.line} addressed={E7.address} again={E7.again} />
);

const shots: Record<ShotId, React.FC> = {press: PressShot, dive: DiveShot, taut: TautShot, swap: SwapShot, pile: PileShot, wall: WallShot, close: CloseShot};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: P.C.asphalt}}>
    <Cuts timing={TIMING} shots={shots} />
    <P.Mix />
  </AbsoluteFill>
);
