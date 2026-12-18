import React from 'react';
import {useCurrentFrame} from 'remotion';
import {useWidths} from '../../../src/engine/measure';
import {ease, ramp} from '../../../src/engine/motion';
import {Line} from '../../../src/engine/type';
import {Ground, PANEL, say, ui} from '../kit';
import {C, uiFont} from '../theme';
import {T} from '../timing';

// The same panel, now the 12:30 digest. One line rises into place per beat; Noise arrives with its count and the
// count is struck through over six frames.

const HEADER = '12:30 · your batch';
const ROWS = [
  {text: 'People  6', group: true, y: 281},
  {text: 'Mom · call me when you can', group: false, y: 336},
  {text: 'Sam · dinner Friday?', group: false, y: 384},
  {text: 'Work  11', group: true, y: 481},
  {text: 'Standup moved to 2 pm', group: false, y: 536},
];
const NOISE_Y = 633;
const STRIKE_TOP = 619;

export const Digest: React.FC = () => {
  const f = useCurrentFrame();
  const {land, strike} = T.digest.events;
  const widths = useWidths([
    {text: 'Noise  ', font: uiFont(36, 600)},
    {text: '30', font: uiFont(36, 600)},
  ]);
  const strikeP = ramp(f, strike, strike + 6, ease.out);

  return (
    <Ground color={C.night} grain={0.04}>
      <div
        style={{
          position: 'absolute',
          left: PANEL.x,
          top: PANEL.y,
          width: PANEL.w,
          height: PANEL.h,
          boxSizing: 'border-box',
          background: C.screen,
          border: `2px solid ${C.edge}`,
          borderRadius: 8,
          overflow: 'hidden',
        }}
      >
        {widths ? (
          <>
            <Line words={[HEADER]} at={[0]} style={say(48)} x={56} y={135} align="left" enter={{how: 'cut'}} />
            {ROWS.map((r, i) => (
              <Line
                key={i}
                words={[r.text]}
                at={[land[i]]}
                style={ui(r.group ? 36 : 30, r.group ? 600 : 400, {color: r.group ? C.bone : C.quiet})}
                x={r.group ? 56 : 84}
                y={r.y}
                align="left"
                enter={{how: 'rise'}}
              />
            ))}
            <Line words={['Noise']} at={[land[5]]} style={ui(36, 600)} x={56} y={NOISE_Y} align="left" enter={{how: 'rise'}} />
            <Line words={['30']} at={[land[5]]} style={ui(36, 600, {color: C.quiet})} x={56 + widths[0]} y={NOISE_Y} align="left" enter={{how: 'rise'}} />
            {strikeP > 0 ? (
              <div
                style={{
                  position: 'absolute',
                  left: 56 + widths[0],
                  top: STRIKE_TOP,
                  width: widths[1] * strikeP,
                  height: 2,
                  background: C.quiet,
                }}
              />
            ) : null}
          </>
        ) : null}
      </div>
    </Ground>
  );
};
