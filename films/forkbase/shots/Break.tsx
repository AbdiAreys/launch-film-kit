import React from 'react';
import {useCurrentFrame} from 'remotion';
import {useWidths} from '../../../src/engine/measure';
import {ease, grid, ramp} from '../../../src/engine/motion';
import {Cross, Cursor, Ground, Line, type Run, TERM, TagRow, Tick, blink} from '../kit';
import {C, monoFont} from '../theme';
import {BREAK_CMD1, BREAK_CMD2, BREAK_CMD3, BREAK_KEYS, T} from '../timing';

// The branch terminal: break the data, fail the tests, reset, run the fix, pass. Rows print and cut in on their frames;
// the stroke marks draw as two short lines each, never glyphs. When pass arrives the terminal rolls up by one whole line.

const E = T.break.events;
const CMDS = [BREAK_CMD1, BREAK_CMD2, BREAK_CMD3];
const KEYS = [BREAK_KEYS.cmd1, BREAK_KEYS.cmd2, BREAK_KEYS.cmd3];
const PREFIXES = CMDS.map((cmd) => Array.from({length: cmd.length + 1}, (_, i) => ({text: cmd.slice(0, i), font: monoFont(44)})));
const OFFSETS = [0, PREFIXES[0].length, PREFIXES[0].length + PREFIXES[1].length];
const ALL = [...PREFIXES[0], ...PREFIXES[1], ...PREFIXES[2], {text: '  ', font: monoFont(44)}];
const VIEW_TOP = 120;

export const Break: React.FC = () => {
  const f = useCurrentFrame();
  const widths = useWidths(ALL);
  if (!widths) return <Ground />;

  const now = grid(f);
  const typed = KEYS.map((keys) => keys.filter((k) => now >= k).length);
  const widthOf = (cmd: number, n: number) => widths[OFFSETS[cmd] + n];
  const gap = widths[ALL.length - 1];

  const scroll = f >= E.pass ? TERM.line : 0;
  const rowBase = (row: number) => TERM.top + row * TERM.line - scroll - VIEW_TOP;
  const typedRuns = (cmd: number): Run[] => {
    const n = typed[cmd];
    if (n === 0) return [];
    return [
      {t: CMDS[cmd].slice(0, Math.min(2, n)), c: C.mute},
      {t: CMDS[cmd].slice(2, n), c: C.ink},
    ];
  };
  const failP = ramp(f, E.fail, E.fail + 6, ease.out);
  const passP = ramp(f, E.pass, E.pass + 6, ease.out);

  let cursorRow = 0;
  let cursorX = TERM.left + widthOf(0, typed[0]);
  let typing = true;
  if (f < E.enter[0]) {
    cursorRow = 0;
    cursorX = TERM.left + widthOf(0, typed[0]);
    typing = typed[0] < CMDS[0].length;
  } else if (f < E.deleted) {
    cursorRow = 1;
    cursorX = TERM.left;
    typing = false;
  } else if (f < E.fail) {
    cursorRow = 2;
    cursorX = TERM.left;
    typing = false;
  } else if (f < KEYS[1][0]) {
    cursorRow = 3;
    cursorX = TERM.left;
    typing = false;
  } else if (f < E.enter[1]) {
    cursorRow = 3;
    cursorX = TERM.left + widthOf(1, typed[1]);
    typing = typed[1] < CMDS[1].length;
  } else if (f < E.reset) {
    cursorRow = 4;
    cursorX = TERM.left;
    typing = false;
  } else if (f < KEYS[2][0]) {
    cursorRow = 5;
    cursorX = TERM.left;
    typing = false;
  } else if (f < E.enter[2]) {
    cursorRow = 5;
    cursorX = TERM.left + widthOf(2, typed[2]);
    typing = typed[2] < CMDS[2].length;
  } else if (f < E.pass) {
    cursorRow = 6;
    cursorX = TERM.left;
    typing = false;
  } else {
    cursorRow = 7;
    cursorX = TERM.left;
    typing = false;
  }
  const cursorY = rowBase(cursorRow);

  return (
    <Ground>
      <TagRow tag="fix-billing" outline />
      <div style={{position: 'absolute', left: 0, top: VIEW_TOP, width: 1920, height: 1080 - VIEW_TOP, overflow: 'hidden'}}>
        <Line y={rowBase(0)} runs={typedRuns(0)} />
        {f >= E.deleted ? <Line y={rowBase(1)} runs={[{t: 'DELETE ', c: C.ink}, {t: '412,890', c: C.orange}]} /> : null}
        {f >= E.fail ? (
          <>
            <Cross x={TERM.left} y={rowBase(2) + 16} color={C.orange} p={failP} />
            <Line y={rowBase(2)} x={TERM.left + gap} runs={[{t: 'billing tests   38 failed', c: C.orange}]} />
          </>
        ) : null}
        {f >= KEYS[1][0] ? <Line y={rowBase(3)} runs={typedRuns(1)} /> : null}
        {f >= E.reset ? <Line y={rowBase(4)} runs={[{t: 'reset in ', c: C.ink}, {t: '0.1 s', c: C.orange}]} /> : null}
        {f >= KEYS[2][0] ? <Line y={rowBase(5)} runs={typedRuns(2)} /> : null}
        {f >= E.pass ? (
          <>
            <Tick x={TERM.left} y={rowBase(6) + 16} color={C.ink} p={passP} />
            <Line y={rowBase(6)} x={TERM.left + gap} runs={[{t: 'billing tests   412 passed', c: C.ink}]} />
          </>
        ) : null}
        <Cursor x={cursorX} y={cursorY} on={typing ? true : blink(f)} />
      </div>
    </Ground>
  );
};
