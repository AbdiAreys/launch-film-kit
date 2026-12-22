import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, lerp, ramp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {Line} from '../../../src/engine/type';
import {BIG, Card, Ground, W, float, pairOf, say, sideOf} from '../kit';
import {T} from '../timing';

// One thing a bar. The same card crosses to the other side, turns over on the way and is the next thing; every second time it pulls a new
// ground in behind it. Then it rests, and the line beside it is read. The card is a stand-in: put your
// six to ten things here, as parts of the real product, letters, lines and shapes that act (docs/parts.md), or <Capture /> of the
// real screen, and make each join a change from one thing INTO the next (docs/chains.md,
// docs/parts.md). Give each thing a shot of its own in timing.ts when it has its own moves.
const {step} = T.things.events;
const LENGTH = T.things.to - T.things.from;
const CROSS = 18;

export const Things: React.FC = () => (
  <Shutter when={step.map((s) => [s, s + CROSS] as const)}>
    <Scenes />
  </Shutter>
);

const Scenes: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.max(0, step.filter((s) => f >= s).length - 1);
  const p = ramp(f, step[i], step[i] + CROSS, ease.inOut);
  const [before, after] = [pairOf(i - 1), pairOf(i)];
  return (
    <Ground color={after[0]}>
      <Scene i={i} f={f} p={p} pair={after} />
      {/* the old ground is still there on the side the card has not passed yet */}
      {before !== after && p < 1 && (
        <AbsoluteFill style={{background: before[0], clipPath: `inset(0 0 0 ${p * W}px)`}}>
          <Scene i={i} f={f} p={p} pair={before} />
        </AbsoluteFill>
      )}
    </Ground>
  );
};

const Scene: React.FC<{i: number; f: number; p: number; pair: readonly [string, string]}> = ({i, f, p, pair: [, ink]}) => {
  const n = p < 0.5 ? i : i + 1; // the number on the side that faces us; before the first thing the frame is empty
  const text = {style: say(180, {color: ink}), stagger: 2, x: i % 2 ? 110 : 1010, align: 'left', enter: {how: 'mask'}, leave: {at: (step[i + 1] ?? LENGTH) - 8, how: 'mask', frames: 7}} as const;
  return (
    <>
      <Card x={lerp(sideOf(i - 1), sideOf(i), p)} y={float(T.things.from + f)} size={BIG} turn={p} color={ink}>
        {n > 0 && (
          <>
            <div style={{fontSize: 360, lineHeight: 1}}>{n}</div>
            <div style={{fontSize: 44, lineHeight: 1.2}}>the thing itself goes here</div>
          </>
        )}
      </Card>
      <Line words={['Say', 'it']} at={step[i] + 14} y={520} {...text} />
      <Line words={['like', 'this.']} at={step[i] + 18} y={710} {...text} />
    </>
  );
};
