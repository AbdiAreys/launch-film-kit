import React from 'react';
import {useCurrentFrame} from 'remotion';
import {useWidths} from '../../../src/engine/measure';
import {Line as TypeLine} from '../../../src/engine/type';
import {Cursor, Ground, Line, TERM, TagRow, blink, say} from '../kit';
import {C, W, monoFont} from '../theme';
import {T, WRONG_CMD} from '../timing';

// A production terminal, already typed. Enter prints the deleted row count in orange and the timing in mute; each output
// row cuts in on its frame. Then the hard cut to the orange flash: WRONG / TERMINAL., two words cut in on their frames.

const E = T.wrong.events;
const WORD = 'WRONG';
const WORD2 = 'TERMINAL.';
const BIG = 300;

export const Wrong: React.FC = () => {
  const f = useCurrentFrame();
  const m = useWidths([
    {text: WRONG_CMD, font: monoFont(44)},
    {text: 'DELETE 412,890', font: monoFont(44)},
    {text: '(0.4 s)', font: monoFont(44)},
  ]);
  if (!m) return <Ground />;

  if (f >= E.flash) {
    return (
      <Ground color={C.orange}>
        <TypeLine words={[WORD]} at={[E.word[0]]} style={say(BIG)} x={W / 2} y={500} enter={{how: 'cut'}} />
        <TypeLine words={[WORD2]} at={[E.word[1]]} style={say(BIG)} x={W / 2} y={810} enter={{how: 'cut'}} />
      </Ground>
    );
  }

  let cursorX = TERM.left + m[0];
  let cursorY = TERM.top;
  if (f >= E.enter && f < E.out[0]) {
    cursorX = TERM.left;
    cursorY = TERM.top + TERM.line;
  } else if (f >= E.out[0] && f < E.out[1]) {
    cursorX = TERM.left + m[1];
    cursorY = TERM.top + TERM.line;
  } else if (f >= E.out[1]) {
    cursorX = TERM.left + m[2];
    cursorY = TERM.top + 2 * TERM.line;
  }
  const cursorOn = f >= E.out[1] ? blink(f) : true;
  return (
    <Ground>
      <TagRow tag="PROD" mute="billing-prod · psql" />
      <Line y={TERM.top} runs={[{t: '> ', c: C.mute}, {t: WRONG_CMD.slice(2), c: C.ink}]} />
      {f >= E.out[0] ? <Line y={TERM.top + TERM.line} runs={[{t: 'DELETE ', c: C.ink}, {t: '412,890', c: C.orange}]} /> : null}
      {f >= E.out[1] ? <Line y={TERM.top + 2 * TERM.line} runs={[{t: '(0.4 s)', c: C.mute}]} /> : null}
      <Cursor x={cursorX} y={cursorY} on={cursorOn} />
    </Ground>
  );
};
