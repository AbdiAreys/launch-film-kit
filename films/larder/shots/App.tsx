import React from 'react';
import {useCurrentFrame} from 'remotion';
import {useWidths} from '../../../src/engine/measure';
import {ease, ramp} from '../../../src/engine/motion';
import {Line, fontOf} from '../../../src/engine/type';
import {Ground, say, sayUi} from '../kit';
import {C, H, Photo, W} from '../theme';
import {APP_ITEMS, RECIPE_STEPS, T} from '../timing';

// Shot 2. One white app panel on oat: four kitchen items tick on the beat. The boxes snap on with a cut and their ticks
// draw; the list slides up out of the panel, the recipe card slides in, and its three steps rise one per beat.

const PX = (W - 760) / 2;
const PY = (H - 1000) / 2;
const PW = 760;
const PH = 1000;
const ROW_TOP = [176, 326, 476, 626];
const CARD_X = 20;
const CARD_Y = 20;
const CARD_W = PW - 40;
const CARD_H = PH - 40;

const TITLE_STYLE = sayUi(40, {weight: 700});
const ITEM_STYLE = sayUi(36, {weight: 500});
const RECIPE_STYLE = say(56, {color: C.ink});
const GREEN_STYLE = sayUi(34, {weight: 700, color: C.green});
const BUY_STYLE = sayUi(34, {weight: 700, color: C.tomato});
const TIME_STYLE = sayUi(34, {weight: 700, color: C.mute});
const STEP_STYLE = sayUi(32, {weight: 500});

const Checkbox: React.FC<{f: number; at: number}> = ({f, at}) => {
  const done = f >= at;
  const p1 = ramp(f, at + 1, at + 4, ease.out);
  const p2 = ramp(f, at + 3, at + 8, ease.out);
  return (
    <div style={{position: 'absolute', left: 680, top: 30, width: 36, height: 36, borderRadius: 4, boxSizing: 'border-box', border: `2.5px solid ${C.ink}`}}>
      {done ? (
        <>
          <div style={{position: 'absolute', left: -2.5, top: -2.5, width: 36, height: 36, borderRadius: 4, background: C.green}} />
          <svg width={36} height={36} viewBox="0 0 36 36" style={{position: 'absolute', left: -2.5, top: -2.5, overflow: 'visible'}}>
            {p1 > 0 ? <path d="M9 18.6 L15.6 25.2" fill="none" stroke={C.white} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p1} /> : null}
            {p2 > 0 ? <path d="M15.6 25.2 L27 11.4" fill="none" stroke={C.white} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p2} /> : null}
          </svg>
        </>
      ) : null}
    </div>
  );
};

export const App: React.FC = () => {
  const f = useCurrentFrame();
  const {check, match, step} = T.app.events;
  const slide = ramp(f, match, match + 14, ease.out);
  const land = ramp(f, match, match + 12, ease.out);
  const cardY = (1 - land) * 180;
  const buyWidths = useWidths([{text: '0 to buy', font: fontOf(BUY_STYLE), spacing: (BUY_STYLE.tracking ?? 0) * BUY_STYLE.size}]);
  const buyW = buyWidths?.[0] ?? 0;
  return (
    <Ground color={C.oat}>
      <div
        style={{
          position: 'absolute',
          left: PX,
          top: PY,
          width: PW,
          height: PH,
          boxSizing: 'border-box',
          borderRadius: 8,
          background: C.white,
          border: `1px solid ${C.edge}`,
          overflow: 'hidden',
        }}
      >
        {/* the list, which slides up and out of the panel when the recipe arrives */}
        <div style={{position: 'absolute', left: 0, top: 0, width: PW, height: PH, transform: `translateY(${-1080 * slide}px)`}}>
          <Line words={['In your kitchen']} at={[-999]} style={TITLE_STYLE} x={44} y={98} align="left" enter={{how: 'cut'}} />
          {APP_ITEMS.map((item, i) => (
            <div key={item.key} style={{position: 'absolute', left: 0, top: ROW_TOP[i], width: PW, height: 96}}>
              <Photo name={item.key} w={96} h={96} fx={0.5} fy={0.5} zoom={1.12} style={{left: 44, top: 0, borderRadius: 4}} />
              <Line words={[item.name]} at={[-999]} style={ITEM_STYLE} x={170} y={61} align="left" enter={{how: 'cut'}} />
              <Checkbox f={f} at={check[i]} />
            </div>
          ))}
        </div>

        {/* the recipe card, which slides up into the panel and settles */}
        {f >= match ? (
          <div
            style={{
              position: 'absolute',
              left: CARD_X,
              top: CARD_Y,
              width: CARD_W,
              height: CARD_H,
              boxSizing: 'border-box',
              borderRadius: 8,
              background: C.white,
              border: `1px solid ${C.edge}`,
              transform: `translateY(${cardY}px)`,
            }}
          >
            <Line words={['Lemon egg rice']} at={[-999]} style={RECIPE_STYLE} x={40} y={178} align="left" enter={{how: 'cut'}} />
            <Line words={['with spinach']} at={[-999]} style={RECIPE_STYLE} x={40} y={244} align="left" enter={{how: 'cut'}} />
            <Line words={['4 of 4 in your kitchen']} at={[-999]} style={GREEN_STYLE} x={40} y={339} align="left" enter={{how: 'cut'}} />
            <Line words={['0 to buy']} at={[-999]} style={BUY_STYLE} x={40} y={391} align="left" enter={{how: 'cut'}} />
            <Line words={['20 min']} at={[-999]} style={TIME_STYLE} x={40 + buyW + 28} y={391} align="left" enter={{how: 'cut'}} />
            <div style={{position: 'absolute', left: 40, top: 432, width: 640, height: 1, background: C.edge}} />
            {RECIPE_STEPS.map((text, i) => (
              <Line key={text} words={[text]} at={[step[i]]} style={STEP_STYLE} x={40} y={526 + i * 62} align="left" enter={{how: 'rise'}} />
            ))}
          </div>
        ) : null}
      </div>
    </Ground>
  );
};
