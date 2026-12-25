import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {worldAt} from '../../src/engine/place';
import {Planted} from '../../src/engine/Planted';
import {Shutter} from '../../src/engine/Shutter';
import {cam, FAST} from './camera';
import {Floor, Glow, Ground, tide} from './Floor';
import {FOOT, SHARP, SILL, WALL} from './room';
import {C, Mix, NAME, Photo, say} from './theme';
import {on, T, TIMING} from './timing';
import {Window} from './Window';

/** What the film says. Each line stands on the edge that the scene has at that moment: the sea, the storm, the skirting, the top of the wall. */
const SIZE = 270;
/** Where a line starts: on the panels, left of the window. */
const LEFT = -960;
const Words: React.FC<{f: number}> = ({f}) => {
  const {sea, storm, moon, far} = T;
  const first = {f, text: 'Fall asleep to the sea.', x: LEFT, y: SILL + 4 + tide(f), at: on(sea, sea.events.say), leave: on(sea, sea.events.hush)};
  const wet = f >= first.at && f < first.leave + 24;
  return (
    <>
      <Planted {...first} style={say(SIZE)} />
      {wet && (
        <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: `0 ${SILL + 8 + tide(f)}px`, transform: 'scaleY(-.8)', opacity: 0.26, filter: 'blur(9px)'}}>
          <Planted {...first} style={say(SIZE)} />
        </div>
      )}
      <Planted f={f} text="Or to a storm." style={say(SIZE)} x={-300} y={SILL + 4} at={on(storm, storm.events.say)} leave={on(storm, storm.events.hush)} />
      <Planted f={f} text="Or to nothing at all." style={say(SIZE)} x={LEFT} y={FOOT + 26} at={on(moon, moon.events.say)} leave={on(moon, moon.events.hush)} />
      <Planted f={f} text={NAME} style={say(900)} x={WALL.x + 10} y={WALL.y + 6} at={on(far, far.events.name)} />
      <Planted f={f} text="Fall asleep somewhere far." style={say(340)} x={1400} y={WALL.y + 6} at={on(far, far.events.line)} />
    </>
  );
};

/** The whole film is this one room. */
const Scene: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.black, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: worldAt(cam(f))}}>
        <Ground f={f} />
        <Photo name="wall" w={WALL.w} h={WALL.h} style={{left: WALL.x, top: WALL.y}} />
        <Photo name="window" w={SHARP.w} h={SHARP.h} style={{left: SHARP.x, top: SHARP.y}} />
        <Glow f={f} />
        <Window f={f} />
        <Floor f={f} />
        <Words f={f} />
      </div>
    </AbsoluteFill>
  );
};

const World: React.FC = () => (
  <AbsoluteFill>
    <Shutter when={FAST} samples={32} open={0.45}><Scene /></Shutter>
  </AbsoluteFill>
);

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.black}}>
    <Cuts timing={TIMING} shots={{}} world={World} />
    <Mix />
  </AbsoluteFill>
);
