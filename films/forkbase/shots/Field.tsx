import React from 'react';
import {useCurrentFrame} from 'remotion';
import {useWidths} from '../../../src/engine/measure';
import {grid} from '../../../src/engine/motion';
import {Cursor, Ground, Line, type Run, TERM, TagRow, blink} from '../kit';
import {C, monoFont} from '../theme';
import {FORK_CMD, FORK_KEYS_LIST, T} from '../timing';

// The branch command, typed on a laptop. The shell answers with three printed rows, cut in on their frames: branched
// 48 GB, in 0.9 s, copied 0 bytes. Only the numbers matter, so only they are orange.

const E = T.fork.events;
const OUTPUT: Run[][] = [
  [{t: 'branched   ', c: C.ink}, {t: '48 GB', c: C.orange}],
  [{t: 'in         ', c: C.ink}, {t: '0.9 s', c: C.orange}],
  [{t: 'copied     ', c: C.ink}, {t: '0 bytes', c: C.orange}],
];
const PREFIXES = Array.from({length: FORK_CMD.length + 1}, (_, i) => ({text: FORK_CMD.slice(0, i), font: monoFont(44)}));

export const Fork: React.FC = () => {
  const f = useCurrentFrame();
  const widths = useWidths(PREFIXES);
  if (!widths) return <Ground />;

  const now = grid(f);
  const typed = FORK_KEYS_LIST.filter((k) => now >= k).length;
  const head = FORK_CMD.slice(0, Math.min(2, typed));
  const tail = FORK_CMD.slice(2, typed);
  const runs: Run[] = typed === 0 ? [] : [{t: head, c: C.mute}, {t: tail, c: C.ink}];

  let cursorX = TERM.left + widths[typed];
  let cursorY = TERM.top;
  if (f >= E.enter) {
    const printed = E.out.filter((at) => f >= at).length;
    cursorX = TERM.left;
    cursorY = TERM.top + (printed + 1) * TERM.line;
  }
  const cursorOn = f < E.enter ? true : blink(f);

  return (
    <Ground>
      <TagRow mute="you · laptop" />
      <Line y={TERM.top} runs={runs} />
      {OUTPUT.map((runs, i) => (f >= E.out[i] ? <Line key={i} y={TERM.top + (i + 1) * TERM.line} runs={runs} /> : null))}
      <Cursor x={cursorX} y={cursorY} on={cursorOn} />
    </Ground>
  );
};
