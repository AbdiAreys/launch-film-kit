import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Close, Dive, Fit, FRAME, onScreen, Opens, Pile, Seen, Swap, Taut, Wall, type WorldProps} from '../../src/engine/acts';
import {Cuts} from '../../src/engine/Cuts';
import {ease, ramp} from '../../src/engine/motion';
import {Line} from '../../src/engine/type';
import * as P from './product';
import {type ShotId, T, TIMING} from './timing';

// The order of the film: whole shots from src/engine/acts, given what product.tsx holds and the frames timing.ts holds. Each ends in a
// state the next one starts from (the comment at the top of each act says which). Change the order, leave one out, bring in another:
// npm run check asks for a component for every shot in timing.ts.

const len = (id: ShotId) => T[id].to - T[id].from;

const E1 = T.swap.events;
const landed = [E1.land, ...E1.next];
/** How far round a thing has come when it lies still. */
const REST = 0.16;
/** A thing spins as it lands and comes to rest: it was thrown, not placed. */
const Spun: React.FC<{i: number}> = ({i}) => {
  const f = useCurrentFrame() - landed[i];
  return <P.Thing i={i} turned={f < 0 ? f * 0.02 : REST * (1 - Math.exp(-f / 7))} />;
};
const SwapShot: React.FC = () => <Swap things={Array.from({length: P.COUNT}, (_, i) => <Spun key={i} i={i} />)} at={landed} box={P.PLACE} corner={P.ROUND} grounds={P.GROUNDS} edge={P.C.linen} ways={['land', 'push', 'land', 'turn', 'land']} />;

const E2 = T.pile.events;
const last = P.COUNT - 1;
const Pushed: React.FC = () => {
  const p = ramp(useCurrentFrame(), 0, 9, ease.leave);
  if (p >= 1) return null;
  return (
    <>
      <AbsoluteFill style={{clipPath: `inset(${p * 101}% 0 0 0)`}}>{P.GROUNDS[last]}</AbsoluteFill>
      <Fit box={{...P.PLACE, y: P.PLACE.y + p * 1000}} of={P.PLACE.w}><P.Thing i={last} turned={REST} /></Fit>
    </>
  );
};
const PileShot: React.FC = () => <Pile font={P.LETTERS} rows={P.PILE.map((r, i) => ({...r, at: E2.line[i] + (i ? 0 : 6)}))} take={{row: P.TAKE.row, letter: P.TAKE.letter, at: E2.take, to: P.TAKE.to, frames: len('pile') - E2.take - 5}}><Pushed /></Pile>;

const E3 = T.opens.events;
const taken = P.PILE[P.TAKE.row];
const OpensShot: React.FC = () => (
  <Opens
    letter={{font: P.LETTERS, ch: taken.text[P.TAKE.letter], box: P.TAKE.to, weight: taken.weight?.[0] ?? 300}}
    ink={taken.ink} ground={taken.ground} to={P.OUTLINE} grow={E3.grow} real={E3.real} fill={E3.real + 8} edge={{shape: 'slant', from: 'left', slope: 0.3}} bands={[P.C.ochre, P.C.cobalt]}
  >
    <P.Before />
  </Opens>
);

const E4 = T.dive.events;
const Laid: React.FC<WorldProps> = (p) => {
  const f = useCurrentFrame();
  return <P.World {...p} laid={ramp(f, E4.lay, E4.lay + 26, ease.linear)} spun={ramp(f, E4.turn, E4.turn + 30, ease.linear)} />;
};
/** A cloth laid over the end of the table, for the words. */
const Beside: React.FC<{up?: number; still?: boolean}> = ({up = 1, still}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 1080 - 236 * up, height: 236, background: P.C.linen}}>
    {P.MADE.map((text, i) => <Line key={i} words={text.split(' ')} at={still ? -30 : E4.lay + 12 + i * 8} stagger={3} style={P.say(150, {color: P.C.ink})} x={i ? 1830 : 90} y={168} align={i ? 'right' : 'left'} enter={{how: 'mask'}} />)}
  </div>
);
const Arrives: React.FC = () => <Beside up={ramp(useCurrentFrame(), E4.lay + 6, E4.lay + 20, ease.arrive)} />;
const DiveShot: React.FC = () => (
  <Dive World={Laid} path={P.PATH} going={[[4, 0], [E4.back + 4, 1]]} wide={P.WIDE} close={P.CLOSE} ahead={0.02} into={E4.into} back={E4.back} home={FRAME} view={P.VIEW} Rest={Arrives} ground={P.C.cloth} fast={[[E4.turn, E4.turn + 31]]} />
);

const E5 = T.taut.events;
const LINE_Y = 106;
const drawn = P.PATH.map((p) => onScreen(p, P.VIEW));
const Leaving: React.FC<{gone: number}> = ({gone}) => (
  <>
    <AbsoluteFill style={{top: gone * 1100, overflow: 'hidden'}}>
      <Seen view={P.VIEW}><P.World k={1} s={P.VIEW.s} whole={1} laid={2} bare /></Seen>
    </AbsoluteFill>
    <Beside up={1 - 1.3 * gone} still />
  </>
);
/** The line, broken where it has to be to stand beside what hangs there. */
const said = P.LINE.split(' ').reduce<string[]>((all, w) => (all.length && `${all[all.length - 1]} ${w}`.length <= 9 ? [...all.slice(0, -1), `${all[all.length - 1]} ${w}`] : [...all, w]), []);
const TautShot: React.FC = () => (
  <Taut from={drawn} y={LINE_Y} ink={[P.C.cobalt, P.C.cobalt]} width={[19.4, 16]} tight={E5.tight} plucked={E5.pluck} hang={E5.hang} knock={E5.knock} Leaving={Leaving} ground={P.C.rose} thing={<P.Hanging />} box={P.HANGING}>
    {said.map((words, i) => <Line key={i} words={words.split(' ')} at={E5.hang + 4 * i} stagger={2} style={P.say(196, {color: P.C.cobalt})} x={110} y={650 + 184 * (i - (said.length - 1) / 2)} align="left" enter={{how: 'mask'}} />)}
  </Taut>
);

const E6 = T.wall.events;
/** The last thing alone on its ground: what the wall ends on and the close begins with. */
const KEEP = 1;
const Standing: React.FC = () => <AbsoluteFill style={{background: P.C.cobalt}}><Fit box={P.PLACE} of={P.PLACE.w}><P.Thing i={KEEP} turned={REST} /></Fit></AbsoluteFill>;
const WallShot: React.FC = () => (
  <Wall
    ground={P.C.linen} rows={[3, 3, 2]} first={7} last={4} open={E6.open} close={E6.close} swells={E6.swell.map((at, i) => [at, [0, 5, 6, 2][i]] as const)}
    tiles={[
      {Shot: DiveShot, at: E4.back - 30}, {Shot: SwapShot, at: E1.next[2] - 6}, {Shot: PileShot, at: E2.line[1]},
      {Shot: SwapShot, at: E1.next[1] - 6}, {Shot: Standing, at: 0}, {Shot: OpensShot, at: 4},
      {Shot: DiveShot, at: E4.lay - 4}, {Shot: TautShot, at: len('taut'), look: [0.85, 0.4]},
    ]}
  />
);

const E7 = T.close.events;
const CloseShot: React.FC = () => (
  <Close thing={<P.Thing i={KEEP} turned={REST} />} from={P.PLACE} colour={P.C.cobalt} mark={P.MARK} ground={P.C.linen} Trace={P.Trace} name={P.NAME} line={P.LINE} address={P.ADDRESS} styles={P.STYLES} turn={E7.turn} named={E7.name} lined={E7.line} addressed={E7.address} again={E7.again} />
);

const shots: Record<ShotId, React.FC> = {swap: SwapShot, pile: PileShot, opens: OpensShot, dive: DiveShot, taut: TautShot, wall: WallShot, close: CloseShot};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: P.C.linen}}>
    <Cuts timing={TIMING} shots={shots} />
    <P.Mix />
  </AbsoluteFill>
);
