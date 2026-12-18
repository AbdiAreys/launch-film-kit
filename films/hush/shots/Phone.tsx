import React from 'react';
import {useCurrentFrame} from 'remotion';
import {useWidths} from '../../../src/engine/measure';
import {ease, ramp} from '../../../src/engine/motion';
import {Ground, PANEL} from '../kit';
import {C, SAY, SAY_TRACK, UI, sayFont, uiFont} from '../theme';
import {T} from '../timing';

// No phone body: one lock-screen panel. Date, time, and one calm row. The held count rolls up one digit at a time,
// clipped to its own box; nothing else moves until the time hard-cuts to the delivery at 12:30.

const DATE = 'Tuesday 14 May';
const TIME_AM = '10:47';
const TIME_PM = '12:30';
const ROW_TEXT = 'held · next delivery 12:30';
const JUMP_TEXT = 'delivering 47';
const DIGITS = ['43', '44', '45', '46', '47'];

export const Phone: React.FC = () => {
  const f = useCurrentFrame();
  const {tick, jump} = T.phone.events;
  const widths = useWidths([
    {text: DATE, font: uiFont(30, 400)},
    {text: TIME_AM, font: sayFont(180), spacing: SAY_TRACK * 180},
    {text: TIME_PM, font: sayFont(180), spacing: SAY_TRACK * 180},
    ...DIGITS.map((d) => ({text: d, font: uiFont(34, 600)})),
    {text: ROW_TEXT, font: uiFont(34, 400)},
    {text: JUMP_TEXT, font: uiFont(34, 600)},
  ]);

  const jumped = f >= jump;
  let curIdx = 0;
  let prevIdx: number | null = null;
  let p = 1;
  for (let k = 0; k < tick.length; k++) {
    const t = tick[k];
    if (f >= t + 6) {
      curIdx = k + 1;
      prevIdx = null;
      p = 1;
    } else if (f >= t) {
      curIdx = k + 1;
      prevIdx = k;
      p = ramp(f, t, t + 6, ease.out);
      break;
    } else break;
  }

  const panel: React.CSSProperties = {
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
  };

  const dateW = widths?.[0] ?? 0;
  const timeW = widths ? (jumped ? widths[2] : widths[1]) : 0;
  const numW = widths ? Math.max(...widths.slice(3, 8)) : 0;
  const rowW = widths?.[8] ?? 0;
  const jumpW = widths?.[9] ?? 0;
  const BOX_H = 46;
  const rowLeft = (PANEL.w - (numW + 14 + rowW)) / 2;

  return (
    <Ground color={C.night} grain={0.04}>
      <div style={panel}>
        {widths ? (
          <>
            <div style={{position: 'absolute', left: (PANEL.w - dateW) / 2, top: 204, height: 38, lineHeight: '38px', fontFamily: UI, fontWeight: 400, fontSize: 30, color: C.quiet, whiteSpace: 'nowrap'}}>{DATE}</div>
            <div
              style={{
                position: 'absolute',
                left: (PANEL.w - timeW) / 2,
                top: 258,
                height: 200,
                lineHeight: '200px',
                fontFamily: SAY,
                fontWeight: 600,
                fontSize: 180,
                letterSpacing: `${SAY_TRACK}em`,
                color: C.bone,
                whiteSpace: 'pre',
              }}
            >
              {jumped ? TIME_PM : TIME_AM}
            </div>
            {jumped ? (
              <div
                style={{
                  position: 'absolute',
                  left: (PANEL.w - jumpW) / 2,
                  top: 532,
                  height: BOX_H,
                  lineHeight: `${BOX_H}px`,
                  fontFamily: UI,
                  fontWeight: 600,
                  fontSize: 34,
                  color: C.amber,
                  whiteSpace: 'nowrap',
                }}
              >
                {JUMP_TEXT}
              </div>
            ) : (
              <>
                <div style={{position: 'absolute', left: rowLeft, top: 532, width: numW, height: BOX_H, overflow: 'hidden'}}>
                  {prevIdx === null || p >= 1 ? (
                    <div style={{position: 'absolute', left: 0, top: 0, width: numW, height: BOX_H, lineHeight: `${BOX_H}px`, fontFamily: UI, fontWeight: 600, fontSize: 34, color: C.amber, whiteSpace: 'pre'}}>
                      {DIGITS[curIdx]}
                    </div>
                  ) : (
                    <>
                      <div
                        style={{
                          position: 'absolute',
                          left: 0,
                          top: 0,
                          width: numW,
                          height: BOX_H,
                          lineHeight: `${BOX_H}px`,
                          fontFamily: UI,
                          fontWeight: 600,
                          fontSize: 34,
                          color: C.amber,
                          whiteSpace: 'pre',
                          transform: `translateY(${-p * BOX_H}px)`,
                        }}
                      >
                        {DIGITS[prevIdx]}
                      </div>
                      <div
                        style={{
                          position: 'absolute',
                          left: 0,
                          top: 0,
                          width: numW,
                          height: BOX_H,
                          lineHeight: `${BOX_H}px`,
                          fontFamily: UI,
                          fontWeight: 600,
                          fontSize: 34,
                          color: C.amber,
                          whiteSpace: 'pre',
                          transform: `translateY(${(1 - p) * BOX_H}px)`,
                        }}
                      >
                        {DIGITS[curIdx]}
                      </div>
                    </>
                  )}
                </div>
                <div
                  style={{
                    position: 'absolute',
                    left: rowLeft + numW + 14,
                    top: 532,
                    height: BOX_H,
                    lineHeight: `${BOX_H}px`,
                    fontFamily: UI,
                    fontWeight: 400,
                    fontSize: 34,
                    color: C.bone,
                    whiteSpace: 'pre',
                  }}
                >
                  {ROW_TEXT}
                </div>
              </>
            )}
          </>
        ) : null}
      </div>
    </Ground>
  );
};
