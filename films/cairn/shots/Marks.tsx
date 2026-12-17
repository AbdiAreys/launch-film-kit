import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {useWidths} from '../../../src/engine/measure';
import {clamp01, ease, knock, lerp, ramp} from '../../../src/engine/motion';
import {Contours, Ground, Word, fall} from '../kit';
import {Mark, stone} from '../mark';
import {C, H, SAY_TRACK, UI, W, sayFont} from '../theme';
import {T} from '../timing';

// The character act and the sign-off: one wobble, and the top stone becomes the dot on the i.

// ------------------------------------------------------------------------------------------------- settled

const BIG = 760; // the flat mark's size here and at the start of the sign-off: the cut between them is invisible
const AT = {x: W / 2 - BIG / 2, y: 60};
const TOP = stone('top');
const PUP = {w: 19, h: 12.4}; // the newcomer, in mark units
const pupFoot = {x: TOP.cx + 1.5, y: TOP.cy - TOP.h / 2 + 1.2};

const Pup: React.FC<{x: number; y: number; rot?: number; sx?: number; sy?: number}> = ({x, y, rot = 0, sx = 1, sy = 1}) => (
  <path
    d={TOP.d}
    fill={C.slate}
    transform={`translate(${x} ${y}) rotate(${rot}) scale(${(PUP.w / TOP.w) * sx} ${(PUP.h / TOP.h) * sy}) translate(${-TOP.cx} ${-(TOP.cy + TOP.h / 2)})`}
  />
);

export const Settled: React.FC = () => {
  const f = useCurrentFrame();
  const {hop, land, wobble, lock} = T.settled.events;
  const t = clamp01((f - hop) / (land - hop));
  const crouch = ramp(f, hop - 6, hop - 1, ease.out) * (f < hop ? 1 : 0);
  // it hops up from the ground beside the pile, over, and down
  const px = lerp(101, pupFoot.x, t);
  const py = f < hop ? 92.6 : lerp(92.6, pupFoot.y, t) - Math.sin(Math.PI * t) * 46 * (1 - 0.35 * t);
  const hit = knock(f, land, 2.4, 6);
  // the lean, through the mix's own wobble clicks: over, back, not quite, still
  const lean = interpolate(f, [land, wobble[0], wobble[1], wobble[2], lock], [0, 6.2, -4.4, 2.1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease.inOut});
  const rad = (a: number) => Math.sin((a * Math.PI) / 180);
  const mid = {rot: lean * 0.45, x: 0, y: hit * 0.5};
  const top = {rot: lean * 1.0, x: rad(lean * 0.45) * 24, y: hit * 0.8 + Math.abs(rad(lean)) * 0.6};
  const pup = {rot: f < land ? lerp(-28, 0, t) : lean * 1.7, x: px + (f < land ? 0 : top.x + rad(lean) * TOP.h), y: py + (f < land ? 0 : top.y + Math.abs(rad(lean)) * 1.5)};
  return (
    <Ground>
      <Mark size={BIG} style={{position: 'absolute', left: AT.x, top: AT.y}} move={{middle: mid, top}}>
        <Pup {...pup} sx={1 + 0.16 * crouch + (f >= land ? 0.12 * hit : 0)} sy={1 - 0.22 * crouch - (f >= land ? 0.16 * hit : 0) + (f >= hop && f < land ? 0.1 * Math.sin(Math.PI * t) : 0)} />
      </Mark>
      <Centred text="Room for one more." size={150} y={960} />
    </Ground>
  );
};

const Centred: React.FC<{text: string; size: number; y: number; color?: string; dy?: number}> = ({text, size, y, color, dy = 0}) => {
  const m = useWidths([{text, font: sayFont(size), spacing: SAY_TRACK * size}]);
  if (!m) return null;
  return (
    <Word size={size} x={W / 2 - m[0] / 2} y={y + dy} color={color}>
      {text}
    </Word>
  );
};

// ------------------------------------------------------------------------------------------------- sign-off

const NAME = 430; // type size of the name
const BASE = 590; // its baseline
const TAG = 'Decided once. Kept for good.';

export const Sign: React.FC = () => {
  const f = useCurrentFrame();
  const E = T.sign.events;
  const track = SAY_TRACK * NAME;
  const m = useWidths([
    {text: 'ca', font: sayFont(NAME), spacing: track},
    {text: 'ı', font: sayFont(NAME), spacing: track},
    {text: 'rn', font: sayFont(NAME), spacing: track},
    {text: TAG, font: sayFont(112), spacing: SAY_TRACK * 112},
  ]);
  if (!m) return <Ground />;
  const [ca, i, rn, tag] = m;
  const left = W / 2 - (ca + i + rn + track) / 2;
  const unit = BIG / 100;

  // everything but the painted stone lets go and drops out of the frame, the pup first
  const gone = (delay: number) => 1100 * clamp01((f - E.slip - delay) / 11) ** 2;
  const rise = (k: number) => (1 - ramp(f, E.word + k * 2, E.word + k * 2 + 12, ease.out)) * NAME * 1.05;

  // the painted stone crosses to the i: a lob, not a slide, and it lands like a stone
  const t = ramp(f, E.glide, E.dot, ease.in);
  const u = clamp01((f - E.glide) / (E.dot - E.glide));
  const from = {x: AT.x + TOP.cx * unit, y: AT.y + TOP.cy * unit, s: unit};
  const dotW = NAME * 0.2;
  const to = {x: left + ca + (i + track) / 2 + 2, y: BASE - NAME * 0.62, s: dotW / TOP.w};
  const hover = f < E.glide ? Math.sin((f / 18) * Math.PI) * -4 : 0;
  const hit = knock(f, E.dot, 2.6, 7);
  const x = lerp(from.x, to.x, lerp(u, t, 0.5));
  const y = lerp(from.y, to.y, t) - Math.sin(Math.PI * u) * 96 + hover;
  const s = lerp(from.s, to.s, ramp(f, E.glide, E.dot - 2, ease.inOut));
  const squash = f >= E.dot ? hit : 0;

  const line = fall(f, E.tag, 600, 8);
  return (
    <Ground>
      <Contours hills={[{x: to.x, y: to.y, r: 250, ax: 1.5}, {x: 260, y: 960, r: 130, h: 0.28}]} at={E.dot} step={2.2} draw={34} levels={18} seed={52} opacity={0.2} />
      <Mark size={BIG} style={{position: 'absolute', left: AT.x, top: AT.y}} move={{top: {hide: true}, middle: {y: gone(3) / unit, rot: gone(3) / 60}, base: {y: gone(5) / unit, rot: -gone(5) / 90}}}>
        {f < E.slip + 12 ? <Pup x={pupFoot.x + gone(0) / 90} y={pupFoot.y + gone(0) / unit} rot={gone(0) / 22} /> : null}
      </Mark>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: BASE + NAME * 0.03 + knock(f, E.dot, 2.6, 7) * 8, overflow: 'hidden'}}>
        {[
          {text: 'ca', x: left, k: 0},
          {text: 'ı', x: left + ca, k: 3},
          {text: 'rn', x: left + ca + i, k: 1},
        ].map((g) => (
          <Word key={g.text} size={NAME} x={g.x} y={BASE + rise(g.k) + squash * 8}>
            {g.text}
          </Word>
        ))}
      </div>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={TOP.d} fill={C.blaze} transform={`translate(${x} ${y + (TOP.h / 2) * s + squash * 8}) rotate(${lerp(0, -8, Math.sin(Math.PI * u))}) scale(${s * (1 + 0.14 * squash)} ${s * (1 - 0.2 * squash)}) translate(${-TOP.cx} ${-(TOP.cy + TOP.h / 2)})`} />
      </svg>
      {/* the line comes out from under the name, so it never crosses it */}
      <div style={{position: 'absolute', left: 0, top: BASE + 14, width: W, height: H - BASE - 14, overflow: 'hidden'}}>
        {line.shown ? (
          <Word size={112} x={W / 2 - tag / 2} y={788 - BASE - 14 + line.y} sx={line.sx} sy={line.sy}>
            {TAG}
          </Word>
        ) : null}
      </div>
      {f >= E.url ? <div style={{position: 'absolute', left: 0, right: 0, top: 884, textAlign: 'center', fontFamily: UI, fontWeight: 500, fontSize: 46, letterSpacing: '-0.01em', color: C.quiet}}>cairn.example</div> : null}
    </Ground>
  );
};
