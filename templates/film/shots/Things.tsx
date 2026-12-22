import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {ease, ramp} from '../../../src/engine/motion';
import {Reveal} from '../../../src/engine/Reveal';
import {Shutter} from '../../../src/engine/Shutter';
import {Line} from '../../../src/engine/type';
import {Ground, say} from '../kit';
import {H, PAIRS, SAY, W} from '../theme';
import {G, T} from '../timing';
import {Ask} from './Ask';

// One thing a bar, each in a place and a colour of its own, each coming in behind an edge that belongs to the one before. The turning
// cards are stand-ins: put your six to ten things here, as photographs, the real product or textured renders
// (<Photo name="..." w={W} h={H} />, <Capture />, <Shot3D name="..." i={f} />), and make each join a change from one
// thing INTO the next (docs/chains.md, docs/parts.md). Give each thing a shot of its own in timing.ts when it has its own moves.
const EDGES = [{from: 'left', shape: 'slant'}, {from: 'bottom', shape: 'chevron'}, {from: 'right', shape: 'roll'}, {from: 'top', shape: 'slant'}] as const;
const {step} = T.things.events;
const lettering: React.CSSProperties = {fontFamily: SAY, fontWeight: 800, letterSpacing: '-0.04em'};

export const Things: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Shutter when={step.map((s) => [s, s + 22] as const)}>
      <Ground>
        {/* what the last shot ended on is still there when the first thing comes in over it */}
        {f < step[0] + 22 && (
          <Freeze frame={T.ask.to - T.ask.from - 1}>
            <Ask />
          </Freeze>
        )}
        {step.map((s, i) => f >= s && f < (step[i + 1] ?? 1e6) + 20 && (
          <Reveal key={s} p={ramp(f, s, s + 20, ease.sway)} {...EDGES[i % EDGES.length]} slope={0.25} bands={[PAIRS[(i + 5) % PAIRS.length][0], PAIRS[(i + 4) % PAIRS.length][0]]} gap={170}>
            <Thing i={i} f={f - s} />
          </Reveal>
        ))}
      </Ground>
    </Shutter>
  );
};

const Thing: React.FC<{i: number; f: number}> = ({i, f}) => {
  const [ground, ink] = PAIRS[(i + 3) % PAIRS.length];
  const side = i % 2 ? 1 : -1;
  const turn = side * (1 - ramp(f, 2, 24, ease.arrive));
  const again = ramp(f, G.beat * 2 - 4, G.beat * 2 + 12, ease.inOut); // half a bar later the thing does something
  return (
    <AbsoluteFill style={{background: ground}}>
      <div style={{position: 'absolute', left: W / 2 - 430 + side * 330, top: H / 2 - 380, width: 860, height: 760, transform: `translate(${turn * 700}px, ${Math.sin(f / 9) * 10}px) rotate(${turn * 40 + side * again * 180 + Math.sin(f / 11) * 2}deg) scale(${1 - 0.24 * Math.sin(Math.PI * again)})`}}>
        <div style={{width: '100%', height: '100%', transform: again > 0.5 ? 'rotate(180deg)' : undefined, background: ink, color: ground, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...lettering}}>
          <div style={{fontSize: 420, lineHeight: 0.95}}>{i + 1}</div>
          <div style={{fontSize: 58}}>{again > 0.5 ? 'and here it does something' : 'a real thing goes here'}</div>
        </div>
      </div>
      <Line words={['Say', 'it']} at={6} stagger={2} style={say(170, {color: ink, weight: 700})} x={side < 0 ? 1120 : 110} align="left" y={H / 2 - 10} />
      <Line words={['like', 'this.']} at={10} stagger={2} style={say(170, {color: ink, weight: 700})} x={side < 0 ? 1120 : 110} align="left" y={H / 2 + 160} />
    </AbsoluteFill>
  );
};
