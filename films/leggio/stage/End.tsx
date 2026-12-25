import React from 'react';
import {ease, ramp} from '../../../src/engine/motion';
import {useWidths} from '../../../src/engine/measure';
import {Planted} from '../../../src/engine/Planted';
import {fontOf} from '../../../src/engine/type';
import {BAR, engraveBar, notesOf, signs, stave} from '../music/engrave';
import {GLYPH} from '../music/glyphs';
import {PARTS, VIOLINS} from '../music/parts';
import {LEAF} from '../plan';
import {C, NAME, say} from '../theme';
import {AT} from '../timing';
import {Print} from '../ui/Print';

// The last page of the first violins, drawn as wide as the frame: the camera comes down until the frame is this sheet. The name stands on
// the bottom line of the stave and is as tall as it (x-height for x-height), so the word goes on as music across the fold; the dot on its i
// is a note head, and it is inked with the last note of the piece.

const SP = 32;
const BASE = 500;
const NAME_X = 150;
const STAVE_X = 1044;
/** Measured on the font, in parts of its size: how tall an x is, and where the dot of the i is. */
const X_HEIGHT = 0.493;
const DOT = {x: 0.117, y: 0.644};
const NAME_STYLE = say((4 * SP) / X_HEIGHT);
const LYRIC = say(88);
const UNDER = [BASE + 178, BASE + 284];
/** The same sheet as on the stand, so it goes on above and below the frame. */
const OVER = ((1920 * LEAF.h) / (2 * LEAF.w) - 1080) / 2;

const violins = PARTS[VIOLINS];
const bars = notesOf(violins).slice(-2);
/** In spaces: the clef and one sharp, then the bar that moves, then a short one for the note that stays. */
const START = 4.7;
const [SECOND, CLOSE] = [START + BAR, START + BAR + 7];
const notes = bars.flatMap((bar, b) => engraveBar(violins, bar).map((ink) => ({ink, b})));
const key = signs(violins);

/** A note is there from its frame on; ink spreads a little as it goes down. */
const inked = (f: number, at: number): React.CSSProperties => {
  const k = ramp(f, at - 1, at + 5, ease.out);
  return {opacity: k > 0 ? 1 : 0, transformBox: 'fill-box', transformOrigin: 'center', transform: `scale(${0.72 + 0.28 * k})`};
};

export const End: React.FC<{f: number}> = ({f}) => {
  const sing = AT.name.sing;
  const last = sing[sing.length - 1];
  const at = [...sing.slice(0, notes.length - 1), last];
  const size = NAME_STYLE.size;
  const [before, i] = NAME.split(/(?=io$)/);
  const widths = useWidths([{text: before, font: fontOf(NAME_STYLE), spacing: (NAME_STYLE.tracking ?? 0) * size}]);
  return (
    <div style={{position: 'absolute', left: 0, top: OVER, width: 1920, height: 1080}}>
      <div style={{position: 'absolute', left: 900, top: -OVER, width: 120, height: 1080 + 2 * OVER, background: 'linear-gradient(90deg, rgba(20,27,45,0), rgba(20,27,45,0.07) 49%, rgba(20,27,45,0.16) 50%, rgba(20,27,45,0.05) 51%, rgba(20,27,45,0))'}} />
      <Print style={say(46, {color: C.quiet})} x={NAME_X + 10} y={132}>{violins.name}</Print>
      <Print style={NAME_STYLE} x={NAME_X} y={BASE}>{before + i.replace('i', '\u0131')}</Print>
      <Print style={say(46, {color: C.quiet})} x={NAME_X + 10} y={UNDER[0]}>For orchestra librarians</Print>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} fill={C.ink}>
        <g transform={`translate(${STAVE_X} ${BASE - 4 * SP}) scale(${SP})`}>
          <path d={key.fill} />
          <path d={stave(0, CLOSE, [SECOND, CLOSE - 0.75])} />
          <rect x={CLOSE - 0.4} y={-0.045} width={0.4} height={4.09} />
          {notes.map(({ink, b}, n) => (
            <g key={n} transform={`translate(${b ? SECOND : START} 0)`}>
              <g style={inked(f, at[n])}><path d={ink.fill} /><path d={ink.line} /></g>
            </g>
          ))}
        </g>
        {widths ? (
          <g transform={`translate(${NAME_X + widths[0] + DOT.x * size - (GLYPH.head.w / 2) * SP} ${BASE - DOT.y * size}) scale(${SP})`}>
            <path d={GLYPH.head.d} style={inked(f, last)} />
          </g>
        ) : null}
      </svg>
      <Planted f={f} text="Change one part." style={LYRIC} x={STAVE_X} y={UNDER[0]} at={sing.slice(0, 3)} />
      <Planted f={f} text="Every stand has it." style={LYRIC} x={STAVE_X} y={UNDER[1]} at={sing.slice(3)} />
    </div>
  );
};
