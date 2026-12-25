import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, ramp} from '../../src/engine/motion';
import {Planted} from '../../src/engine/Planted';
import {Shutter} from '../../src/engine/Shutter';
import {Plates} from './music/Plates';
import {OPENED, VIOLINS} from './music/parts';
import {BOARD, camera, change, FAST, gap, ROW, rowAt, STAGE_Y} from './plan';
import {Floor, PencilDown} from './stage/Floor';
import {Score, Sheets} from './stage/Sheets';
import {C, H, say, W} from './theme';
import {AT, T} from './timing';
import {Header} from './ui/Header';
import {Row} from './ui/Row';

/** The parts in a list, then in the order of a score. The words stand on the edge of a strip and in the room between two. */
const List: React.FC<{f: number}> = ({f}) => {
  const {cut, one, score} = AT;
  const seen = camera(f);
  const [top, bottom] = [seen.y - H / 2 / seen.z - 20, seen.y + H / 2 / seen.z + 20];
  const tied = ramp(f, score.bars, score.bars + 10, ease.inOut);
  const word = ramp(f, cut.sorry, cut.sorry + 18, ease.sway);
  const room = gap(f);
  return (
    <>
      <Header f={f} />
      {[...OPENED].reverse().map((part) => {
        const {y, lift} = rowAt(f, part);
        return (
          <React.Fragment key={part}>
            {part === VIOLINS && room > 1 ? <Planted f={f} text="Thirty-five players don’t know yet." style={say(78)} x={57} y={ROW + room - 1} at={one.line} leave={one.leave} /> : null}
            {y > bottom || y + ROW + 20 < top ? null : <Row part={part} y={y} lift={lift} tied={tied} word={part === VIOLINS ? word : 0} {...change(f, part)} />}
          </React.Fragment>
        );
      })}
      {f < one.fold ? <Planted f={f} text="The conductor cut eight bars." style={say(26)} x={1398} y={ROW - 3} at={cut.line} leave={cut.leave} /> : null}
    </>
  );
};

const Stage: React.FC<{f: number}> = ({f}) => (
  <>
    <Floor />
    <Planted f={f} text="Now they all do." style={say(118)} x={110} y={STAGE_Y + 4 * BOARD} at={AT.stage.line} />
    <Score />
    <PencilDown />
    <Sheets f={f} tied={1} />
  </>
);

const Place: React.FC = () => {
  const f = useCurrentFrame();
  const c = camera(f);
  return (
    <AbsoluteFill style={{background: C.table, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 1, transformOrigin: '0 0', transform: `translate(${W / 2}px, ${H / 2}px) scale(${c.z}) rotate(${c.roll}deg) translate(${-c.x}px, ${-c.y}px)`}}>
        {f < T.stage.from ? <List f={f} /> : <Stage f={f} />}
      </div>
    </AbsoluteFill>
  );
};

/** The whole film: one place, one camera, one open shutter. */
export const World: React.FC = () => (
  <AbsoluteFill style={{background: C.table}}>
    <Plates />
    <Shutter when={FAST}><Place /></Shutter>
  </AbsoluteFill>
);
