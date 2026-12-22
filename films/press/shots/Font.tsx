import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Shutter} from '../../../src/engine/Shutter';
import {ease, lerp, pluck, ramp, swell} from '../../../src/engine/motion';
import {Reveal} from '../../../src/engine/Reveal';
import {along, morph, outline} from '../../../src/engine/shapes';
import {type Point, type StretchFont, letterPath, letterPoints, share} from '../../../src/engine/stretch';
import letters from '../letters.json';
import ridge from '../ridge.json';
import {C, H, W} from '../theme';
import {T} from '../timing';

const E = T.font.events;
const FONT = letters as StretchFont;

type Look = {share: number; weight?: number; ink: string; ground?: string; rise?: number};
type Box = {ch: string; x: number; w: number; look: Look};
/** A line of letters that always fills its width: when one of them takes more room, the others give it up. */
const lay = (text: string, looks: (i: number) => Look, x: number, w: number): Box[] => {
  const all = [...text].map((ch, i) => ({ch, look: looks(i)}));
  const parts = share(all.map((l) => l.look.share), x, w);
  return all.map((l, i) => ({...l, x: parts[i].at, w: parts[i].size}));
};

const Line: React.FC<{boxes: Box[]; y: number; h: number; pad: number; gap: number; of?: number}> = ({boxes, y, h, pad, gap, of = 1570}) => (
  <>
    {boxes.map((b, i) => b.look.ground && b.w > 0.3 && <rect key={`g${i}`} x={b.x} y={y} width={W - b.x + 2} height={h + 2} fill={b.look.ground} />)}
    {boxes.map((b, i) => {
      const [g, p] = [Math.min(gap, b.w * 0.16), Math.min(pad, h * 0.16)];
      const tall = (h - 2 * p) * (b.look.rise ?? 1);
      if (b.ch === ' ' || b.w - 2 * g < 1.5 || tall < 3) return null;
      return <path key={i} d={letterPath(FONT, b.ch, {x: b.x + g, y: y + h - p - tall, w: b.w - 2 * g, h: tall}, b.look.weight ?? 700, of)} fill={b.look.ink} />;
    })}
  </>
);

/** Ground and letter. */
const PAIRS = [['#FF8FC6', '#C4122F'], ['#FFC414', '#1A2BD8'], ['#12B886', '#FFF3DF'], ['#FF5A1F', '#3B0A2A'], ['#2B55FF', '#A9F5DC'], ['#FFF3DF', '#FF3158'], ['#7A3FF0', '#D6FF3D']];
const BRIGHT = ['#FFE14A', '#FF4F9A', '#5DF2C0', '#FF6A1F', '#6FC7FF', '#FFF3DF'];

/** Every line of the shot is in one pile that fills the picture: a line gets in by pushing, and is pushed out flat. */
const Pile: React.FC = () => {
  const f = useCurrentFrame();
  const move = (a: number, b: number) => ramp(f, a, b, ease.inOut);
  const window_ = move(E.through - 6, E.through + 9); // the A takes the picture over

  const first = 'I made a font.';
  const nth = (i: number) => [...first.slice(0, i)].filter((c) => c !== ' ').length;
  const wide = ramp(f, -1, 4, ease.inOut);
  const said = lay(first, (i) => {
    const p = E.pluck + 3 * nth(i);
    const here = i === 0 ? 1 : ramp(f, p - 2, p + 2, ease.inOut);
    if (first[i] === ' ') return {share: 0.42 * here, ink: ''};
    const k = pluck(f, p, 3.4);
    return {share: here * ((first[i] === '.' ? 0.42 : first[i] === 'I' ? 0.5 : first[i] === 'm' ? 1.4 : 1) + 2.1 * k), weight: 560 + 340 * k, ink: BRIGHT[nth(i) % BRIGHT.length]};
  }, lerp(W / 2 - 4, 44, wide), lerp(8, W - 88, wide));

  const taffy = lay('TAFFY', (i) => {
    const p = E.name + 3 * i;
    const here = i === 0 ? 1 : ramp(f, p - 3, p + 2, ease.inOut);
    // and then it is pulled: the wide place runs along the word and back
    const k = 1.7 * pluck(f, p, 3) + 2.4 * swell(f, E.name + 13 + 2 * i, 2.6);
    return {share: here * (1 + k), weight: Math.min(900, 460 + 260 * k), ground: PAIRS[i][0], ink: PAIRS[i][1]};
  }, 0, W);

  const make = lay('Make it', (i) => {
    const run = swell((f - E.tall) % 24, 3 + 2.6 * i, 3.4);
    return {share: ([1.5, 1, 1, 1, 0.4, 0.45, 0.8][i]) * (1 + 0.7 * run), weight: 520 + 380 * run, ink: '#15130F'};
  }, 36, W - 72);

  // it gets taller by getting narrower
  const slim = lerp(W - 72, 900, move(E.tall + 1, E.taller + 6));
  const tall = lay('tall.', (i) => {
    const k = swell(f, E.taller + 1.5 + 3 * i, 3);
    return {share: [1, 1.15, 0.5, 0.5, 0.42][i] * (1 + 0.45 * k), weight: lerp(860, 520, move(E.tall + 2, E.taller + 4)) + 240 * k, ink: '#A9F5DC', rise: lerp(0.25, 1, ramp(f, E.tall - 2 + 1.6 * i, E.tall + 8 + 1.6 * i, ease.arrive))};
  }, (W - slim) / 2, slim);

  const loud = lay('loud.', (i) => {
    const k = E.drum.reduce((s, at, n) => s + ([0, 1, 2, 3, 1, 2, 3][n] === i ? pluck(f, at, 3.2) : 0), 0);
    const ring = 0.22 * Math.exp(-Math.max(0, f - E.loud) / 6) * Math.sin((f - E.loud) * 1.9 + i * 2);
    return {share: ([0.46, 1, 1, 1, 0.42][i]) * (1 + 1.5 * k + ring), weight: 780 + 120 * Math.min(1, k), ink: '#FFF3DF'};
  }, 28, W - 56);

  const beat = (2 * Math.PI) / 24;
  const dance = (r: number) =>
    lay('DANCE', (c) => {
      const w = Math.sin((f - E.dance) * beat * (r % 2 ? -1 : 1) + c * 1.35 + r * 1.9);
      const [ground, ink] = PAIRS[(c + r * 3) % PAIRS.length];
      const mine = r === 1 && c === 1;
      return {share: (mine ? 1.25 + 0.4 * w : (1 + 0.64 * w) * (1 - window_)), weight: mine ? lerp(700 + 200 * w, 900, window_) : 560 + 340 * w, ground, ink};
    }, 0, W);

  const gone = 1 - window_;
  const rows: {h: number; ground: string; boxes: Box[]; pad: number; gap: number; of?: number}[] = [
    {h: 1 - 0.72 * move(E.name - 4, E.name + 5) - 0.28 * move(E.tall - 6, E.tall + 3), ground: C.night, boxes: said, pad: 70, gap: 9},
    {h: move(E.name - 4, E.name + 5) - move(E.tall - 6, E.tall + 4), ground: PAIRS[0][0], boxes: taffy, pad: 44, gap: 26, of: 1350},
    {h: (0.5 * move(E.tall - 6, E.tall + 3) - 0.24 * move(E.taller - 3, E.taller + 6) + 0.12 * move(E.loud - 5, E.loud + 2)) * gone, ground: '#FFD21F', boxes: make, pad: 40, gap: 9},
    {h: move(E.tall - 5, E.tall + 5) - move(E.loud - 5, E.loud + 1), ground: '#2436F0', boxes: tall, pad: 46, gap: 20},
    {h: move(E.loud - 5, E.loud + 1) - move(E.dance - 4, E.dance + 3), ground: '#FF3B1F', boxes: loud, pad: 40, gap: 12},
    ...[0, 1, 2, 3].map((r) => ({
      h: move(E.dance - 4 + r, E.dance + 3 + r) * (0.36 + 0.17 * Math.sin((f - E.dance) * beat + r * 1.7)) * (r === 1 ? 1 : gone),
      ground: PAIRS[(r * 3) % PAIRS.length][0], boxes: dance(r), pad: 20, gap: 18, of: 1350,
    })),
  ];
  const heights = share(rows.map((r) => r.h), 0, H);
  const placed = rows.map((r, i) => ({...r, y: heights[i].at, h: heights[i].size}));

  const a = placed[6];
  const tile = a.boxes[1];
  const [pad, gap] = [Math.min(20, a.h * 0.16), Math.min(18, tile.w * 0.16)];
  const [ax, ay, aw, ah] = [tile.x + gap, a.y + pad, tile.w - 2 * gap, a.h - 2 * pad].map((v, i) => lerp(v, PEAK[i], window_));
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {placed.map((r, i) => r.h > 0.4 && (
          <g key={i}>
            <rect x={0} y={r.y} width={W} height={H - r.y + 2} fill={r.ground} />
            <Line boxes={i === 6 ? r.boxes.map((b, c) => (c === 1 ? {...b, look: {...b.look, ink: 'none'}} : b)) : r.boxes} y={r.y} h={r.h} pad={r.pad} gap={r.gap} of={r.of} />
          </g>
        ))}
        {ah > 3 && aw > 1.5 && <Peak f={f} a={letterPoints(FONT, 'A', {x: ax, y: ay, w: aw, h: ah}, tile.look.weight ?? 900, 1350)} />}
      </svg>
      <Real f={f} />
    </AbsoluteFill>
  );
};

/** The photograph, where the climb takes it over. */
const SCALE = 1.12;
const seen = ([x, y]: number[]): Point => [960 + (x - 960) * SCALE, 540 + (y - 632) * SCALE];
/** Where the big A stands: its top is the summit. */
const PEAK = [204, 40, 1620, 1040];
const N = ridge.left.length;
/** The edge between the lit face and the one in the shade, summit to foot. */
const SPUR = along(([[1008, 192], [1040, 222], [1072, 268], [1086, 320], [1112, 385], [1140, 440], [1092, 500], [1058, 570], [1042, 640], [1026, 715], [1024, 790], [1000, 860], [1010, 930], [960, 1160]] as Point[]).map(seen), N);
const LEFT = (ridge.left as Point[]).map(seen);
const RIGHT = (ridge.right as Point[]).map(seen);

/** The A, and what it turns into: from the top down its sides break into ridges, its holes close, and one side of it falls
 * into shade. */
const Peak: React.FC<{f: number; a: Point[]}> = ({f, a}) => {
  const [l0, l1, g0, g1, r1, r0, t1, t0, ...hole] = a;
  const crown: Point = [(t0[0] + t1[0]) / 2, t0[1]];
  const turn = (u: number) => ramp(f, E.peak - 5 + u * 6, E.peak + 5 + u * 6, ease.inOut);
  const [left, right] = [morph(along([crown, t0, l0], N), LEFT, turn), morph(along([crown, t1, r0], N), RIGHT, turn)];
  const shut = ramp(f, E.peak - 6, E.peak + 5, ease.inOut);
  const mid = hole.reduce((s, p) => [s[0] + p[0] / hole.length, s[1] + p[1] / hole.length], [0, 0]);
  const closing = hole.map(([x, y]): Point => [lerp(x, mid[0], shut), lerp(y, mid[1], shut)]);
  const sink = (p: Point): Point => [p[0], lerp(p[1], l1[1] + 2, shut)];
  const shade = ramp(f, E.peak - 1, E.peak + 10, ease.inOut);
  const spur = right.map((p, k): Point => [lerp(p[0], SPUR[k][0], shade), lerp(p[1], SPUR[k][1], shade)]);
  return (
    <>
      <path d={outline([...left, ...[...right].reverse()]) + (shut < 1 ? outline(closing) + outline([l1, sink(g0), sink(g1), r1]) : '')} fillRule="evenodd" fill="#F4F8FF" />
      {shade > 0 && <path d={outline([...right, ...[...spur].reverse()])} fill="#7E9BEB" />}
    </>
  );
};

/** The picture made real: it comes down both sides of the mountain at the slope of the letter, behind the colours of the dance. */
const Real: React.FC<{f: number}> = ({f}) => {
  const p = ramp(f, E.peak + 3, E.push, (t) => t ** 1.15);
  return (
    <Reveal p={p} shape="chevron" slope={1.078} bands={['#FF4F9A', '#FFD21F']}>
      <Img src={staticFile('press/photos/peak.jpg')} style={{position: 'absolute', left: 960 - 960 * SCALE, top: 540 - 632 * SCALE, width: W * SCALE, maxWidth: 'none'}} />
    </Reveal>
  );
};

/** A launch film for a font. The letters are the product, so there is nothing else in it: whatever is asked of them, they
 * do with their own width and weight. */
export const Font: React.FC = () => (
  <Shutter when={[[0, T.font.to - T.font.from]]}>
    <Pile />
  </Shutter>
);
