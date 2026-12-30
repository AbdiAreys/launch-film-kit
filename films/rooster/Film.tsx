import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bird, type P2, type Pose, type Rig} from './Bird';
import {act, cry, face, held, voice, where} from './acting';
import {BLACK, C, SUN, WHITE} from './theme';
import {E, G} from './timing';
import {Swap, drawn, ink, line, shout, widthOf} from './type';
import {assets} from '../../src/engine/assets';
import {Shutter} from '../../src/engine/Shutter';
import {ease, lerp, pluck, press, ramp, swell} from '../../src/engine/motion';
import {outline, zoomed} from '../../src/engine/shapes';
import type {Point} from '../../src/engine/stretch';

const [W, H] = [1920, 1080];
const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'hidden', ...style}}>{children}</svg>;
const tall = (t: string) => { const b = [...t].filter((c) => c !== ' ').map((c) => ink('big', c)); return [Math.min(...b.map((v) => v[2])), Math.max(...b.map((v) => v[3]))]; };

// ---------- one bird, three languages ----------
export const SAYS = [
  {at: E.crow1, hold: E.turn1 - E.crow1, text: 'コケコッコー', ground: C.sky, fill: C.cream, step: 2.4, top: 70, foot: 900, last: 0.75},
  {at: E.crow2, hold: E.turn2 - E.crow2, text: 'COCORICO', ground: C.green, fill: C.yellow, step: 1.7, top: 40, foot: 1000, last: 1.1},
  {at: E.crow3, hold: E.swallow - E.crow3, text: 'COCK-A-DOODLE-DOO', ground: C.yellow, fill: C.red, step: 0.9, top: 26, foot: 1050, last: 1.1},
];
export const BIRD = {x: -250, y: -120, size: 1500};
export const sunPose = (f: number): Pose => act(f, SAYS.map((s, i) => [s.at, s.hold, 0.8 + 0.2 * i]), {blinks: [E.turn1 - 14, E.turn2 - 16, E.swallow - 14]});

export const wordAt = (f: number, k: number, mouth: P2) => {
  const s = SAYS[k];
  const n = [...s.text].length;
  const far = W - 26 - mouth[0];
  const near = [236, 236, 262][k];
  const here = (i: number) => {
    const at = s.at - 2 + i * s.step;
    const on = ramp(f, at, at + 6, ease.out);
    const run = swell(f - s.at, i * (12 / n) + 5, 2.4); // the voice runs through it once
    const long = i === n - 1 ? s.last * ramp(f, at + 2, s.at + 20, ease.inOut) : 0;
    return on * (1 + 0.5 * run + long);
  };
  const cone = {from: mouth, face: 1 as const, up: Math.atan((mouth[1] - s.top) / far), down: Math.atan((s.foot - mouth[1]) / far), near, far};
  return shout(s.text, cone, here, (d) => 9 * (1 - ramp(f, s.at + 6, s.at + 20, ease.inOut)) * Math.sin(d / 120 - f * 0.55) * (d / far));
};
/** The new ground opens out of the beak, and goes on opening until it is all round the bird. */
const sweep = (c: P2, p: number, mid = -0.12) => {
  const h = Math.PI * p;
  const pts = Array.from({length: 41}, (_, i): Point => { const a = mid - h + (2 * h * i) / 40; return [c[0] + 2600 * Math.cos(a), c[1] + 2600 * Math.sin(a)]; });
  return outline([[c[0], c[1]], ...pts]);
};

// ---------- the comb is the voice ----------
// It takes the last word back in and grows, until its comb carries the words. The comb is the same bird's, so it is the same voice.
export const BIG = {x: -247, y: 60, size: 2300};
const FULL = {at: [0.5, 0.212] as P2, zoom: 3, gain: 0.9}; // the part of the comb that has no gaps, once it is this tall
const flood = (f: number) => ramp(f, E.flood, E.shrink - 1, ease.in);
export const stand = (f: number) => {
  const p = ramp(f, E.swallow, E.swallow + 12, ease.inOut);
  const size = zoomed(BIRD.size, BIG.size, p);
  const hold: P2 = [0.53, 0.4];
  const [x, y] = [0, 1].map((i) => { const [a, b] = [i ? BIRD.y : BIRD.x, i ? BIG.y : BIG.x]; return lerp(a + hold[i] * BIRD.size, b + hold[i] * BIG.size, p) - hold[i] * size; });
  const q = flood(f); const z = lerp(1, FULL.zoom, q);
  const c: P2 = [x + FULL.at[0] * size, y + FULL.at[1] * size];
  return {x: lerp(c[0], W / 2, q) - FULL.at[0] * size * z, y: lerp(c[1], H / 2, q) - FULL.at[1] * size * z, size: size * z, z, c, to: [lerp(c[0], W / 2, q), lerp(c[1], H / 2, q)] as P2};
};
export const combGain = (f: number) => Array.from({length: 8}, (_, i) => {
  const on = ramp(f, E.same - 3 + i, E.same + 6 + i, ease.inOut);
  return lerp(-0.1, 0.3, voice(E.same + 1.05 * held(f - E.same, 13), i * 1.4)) * on * (1 - 0.6 * flood(f)) + 0.05 * pluck(f, E.same + 6 + 3 * i, 4) + FULL.gain * flood(f);
});
export const bigPose = (f: number): Pose => {
  const p = sunPose(f); const on = ramp(f, E.swallow + 3, E.swallow + 12, ease.inOut);
  const g = combGain(f); const t = E.same + held(f - E.same, 13);
  return {...p, comb: p.comb.map((v, i) => lerp(v, g[i], on)), jaw: lerp(p.jaw, 0.45 + 0.3 * Math.sin(t * 0.62), on), nod: p.nod + on * 0.02 * Math.sin(t * 0.31), lean: p.lean + on * 0.05 * Math.sin(t * 0.3)};
};
const BASE = (x: number) => lerp(SUN.comb[0][1], SUN.comb[1][1], (x - SUN.comb[0][0]) / (SUN.comb[1][0] - SUN.comb[0][0]));
const TIPS: P2[] = [[0.37, 0.206], [0.422, 0.128], [0.483, 0.14], [0.543, 0.145], [0.603, 0.183], [0.65, 0.219], [0.69, 0.244]];
/** How high the comb stands at x of the frame, with every spike as tall as its own voice; on both sides of it the words have the room. */
const skyline = (f: number) => {
  const at = stand(f); const pose = bigPose(f);
  const tips = TIPS.map(([x, y], i) => where(SUN, pose, [x, BASE(x) - (BASE(x) - y) * (1 + pose.comb[i])], at.x, at.y, at.size));
  const side = lerp(1, 0.2, flood(f)) * 790;
  const all: P2[] = [[tips[0][0] - 210, side], ...tips, [tips[6][0] + 250, side]];
  return (x: number) => { const j = all.findIndex((t) => x < t[0]); return j === 0 ? all[0][1] : j < 0 ? all[all.length - 1][1] : lerp(all[j - 1][1], all[j][1], smooth((x - all[j - 1][0]) / (all[j][0] - all[j - 1][0]))); };
};
const smooth = (u: number) => u * u * (3 - 2 * u);
/** SAME VOICE stands on the comb and has what room it leaves. */
export const sameAt = (f: number) => {
  const crest = skyline(f);
  const text = [...'SAME VOICE'];
  const [lo, hi] = tall('SAMEVOICE');
  const wide = text.map((ch, i) => (ch === ' ' ? 0.3 : (0.62 + 0.38 * (ink('big', ch)[1] - ink('big', ch)[0])) * (1 + 0.45 * swell(f - E.same - 8, 1.2 * i, 3.2))));
  const sum = wide.reduce((v, w) => v + w, 0);
  let at = 50;
  return text.map((ch, i) => {
    const on = ramp(f, E.same + 1.2 * i, E.same + 8 + 1.2 * i, ease.out);
    const a = at; const b = (at += (wide[i] / sum) * (W - 100));
    if (ch === ' ' || on <= 0) return '';
    const [gl, gr] = ink('big', ch);
    return drawn('big', ch, (x, y) => {
      const px = lerp(a + 9, b - 9, (x - gl) / (gr - gl));
      const foot = Math.max(36, crest(px) - 16);
      return [px, lerp(36 + (foot - 36) * on, 36, (y - lo) / (hi - lo))];
    });
  });
};
/** The word goes back down the beak it came out of: every point runs along its own line to the mouth. */
const pulled = (d: string, mouth: P2, by: number) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => { const r = Number(x) - mouth[0]; const k = r > 0 ? Math.max(0, r - by) / r : 0; return `${(mouth[0] + r * k).toFixed(1)} ${(mouth[1] + (Number(y) - mouth[1]) * k).toFixed(1)}`; });

const Crow: React.FC = () => {
  const f = useCurrentFrame();
  const at = stand(f);
  const pose = f < E.swallow ? sunPose(f) : bigPose(f);
  const mouth = where(SUN, pose, [SUN.hinge[0] + 0.02, SUN.hinge[1] - 0.02], at.x, at.y, at.size);
  const k = f < E.crow2 - 4 ? 0 : f < E.crow3 - 4 ? 1 : 2;
  const p = k === 0 ? 1 : ramp(f, SAYS[k].at - 3, SAYS[k].at + 8, ease.inOut);
  const pink = ramp(f, E.swallow + 2, E.swallow + 13, ease.inOut);
  const back = ramp(f, E.swallow, E.swallow + 9, ease.in) * 1750;
  return (
    <AbsoluteFill style={{background: pink >= 1 ? C.pink : SAYS[Math.max(0, k - (p < 1 ? 1 : 0))].ground}}>
      <Svg>
        {p < 1 && wordAt(f, k - 1, mouth).map((l) => <path key={l.i} d={l.d} fill={SAYS[k - 1].fill} />)}
        {p < 1 && <path d={sweep(mouth, p)} fill={SAYS[k].ground} />}
        {pink > 0 && pink < 1 && <path d={sweep(mouth, pink)} fill={C.pink} />}
        {f < E.swallow + 9 && wordAt(f, k, mouth).map((l) => <path key={l.i} d={back > 0 ? pulled(l.d, mouth, back) : l.d} fill={SAYS[k].fill} />)}
        {f >= E.same && sameAt(f).map((d, i) => <path key={i} d={d} fill={C.wine} />)}
      </Svg>
      <Bird rig={SUN} pose={pose} x={at.x} y={at.y} size={at.size} style={{filter: 'drop-shadow(54px 40px 0 rgba(20,10,40,.2))'}} />
      <AbsoluteFill style={{transformOrigin: '0 0', transform: at.z > 1 ? `translate(${at.to[0] - at.c[0] * at.z}px, ${at.to[1] - at.c[1] * at.z}px) scale(${at.z})` : undefined}}><Button f={f} x={78} y={924} /></AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- the product: one button ----------
const TONGUE: (readonly [number, string])[] = [[-10, '日本語'], [E.turn1, 'Français'], [E.turn2, 'English']];
const Mark: React.FC<{x: number; y: number; s: number; f: number; live: number}> = ({x, y, s, f, live}) => (
  <>{[0.5, 0.86, 1, 0.8, 0.52].map((h, i) => { const t = s * h * (1 + live * (0.7 * voice(f, i) - 0.35)); const w = s * 0.17; const cx = x + i * s * 0.215; return <path key={i} fill={C.red} d={`M${cx} ${y + s / 2}C${cx} ${y + s / 2 - t * 0.7} ${cx + w * 0.3} ${y + s / 2 - t} ${cx + w * 0.55} ${y + s / 2 - t}S${cx + w} ${y + s / 2 - t * 0.7} ${cx + w} ${y + s / 2}Z`} />; })}</>
);
const Button: React.FC<{f: number; x: number; y: number; says?: typeof TONGUE; mark?: boolean}> = ({f, x, y, says = TONGUE, mark = true}) => {
  const hit = Math.max(press(f, E.turn1), press(f, E.turn2));
  const h = 96;
  const w = says.reduce((v, [at, t], i) => (i === 0 ? widthOf('small', t) : lerp(v, widthOf('small', t), ramp(f, at, at + 9, ease.inOut))), 0) * 44;
  const all = 246 + w + 76;
  return (
    <Svg style={{filter: 'drop-shadow(0 10px 18px rgba(0,0,0,.35))'}}>
      <g transform={`translate(${x + all / 2} ${y + h / 2}) scale(${1 - 0.05 * hit}) translate(${-all / 2} ${-h / 2})`}>
        <rect width={all} height={h} rx={h / 2} fill="#FFFFFF" />
        {mark && <Mark x={34} y={h / 2} s={50} f={f} live={1} />}
        <path d={line('small', 'I hear', 108, 63, 44)} fill="#77706A" />
        <clipPath id="row"><rect x={230} y={12} width={w + 40} height={h - 24} /></clipPath>
        <g clipPath="url(#row)"><Swap face="small" says={says} f={f} x={240} y={63} size={44} fill={C.ink} take={7} spread={3} /></g>
        <path d={`M${all - 56} ${h / 2 - 6}l10 11l10 -11`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Svg>
  );
};

// ---------- the call ----------
export const [TY, TH] = [92, 846];
type Seat = {rig: Rig; ground: string; size: readonly [number, number]; eye: readonly [number, number, number]; // small and large; where its eye is: across a narrow tile, across a wide one, from the top
  at: number; who: string; says: string; hear: string; fill: string; seed: number};
export const SEATS: Seat[] = [
  {rig: SUN, ground: C.yellow, size: [806, 1308], eye: [0.5, 0.48, 395], at: E.osaka, who: 'Kenji, Osaka', says: 'もっと赤く!', hear: 'More red!', fill: C.red, seed: 1},
  {rig: BLACK, ground: C.pink, size: [851, 1380], eye: [0.5, 0.5, 250], at: E.paulo, who: 'Rafa, São Paulo', says: 'Mais alto!', hear: 'Louder!', fill: C.wine, seed: 2.4},
  {rig: WHITE, ground: C.cobalt, size: [980, 1600], eye: [0.62, 0.6, 424], at: E.lyon, who: 'Claire, Lyon', says: 'Plus grand !', hear: 'Bigger!', fill: C.yellow, seed: 4},
];
export const LAST = {x: 480, y: -50, size: 1800};
/** The one who speaks has the room; the others lean in at the side until it is their turn. The last one goes on until it has the whole frame. */
export const seat = (f: number, i: number) => {
  const [a, b] = [E.paulo, E.lyon].map((at) => ramp(f, at - 5, at + 7, ease.inOut));
  const wide = [1 - a, a - b, b];
  const widths = wide.map((v) => lerp(400, 1006, v));
  const s = SEATS[i];
  const [left, w] = [37 + widths.slice(0, i).reduce((v, q) => v + q + 20, 0), widths[i]];
  const size = zoomed(s.size[0], s.size[1], wide[i]);
  const eye: P2 = [left + w * lerp(s.eye[0], s.eye[1], wide[i]), s.eye[2] + lerp(60, 0, wide[i])];
  const [x, y] = [eye[0] - s.rig.eye[0] * size, eye[1] - s.rig.eye[1] * size];
  const open = i === 2 ? ramp(f, E.open, E.open + 11, ease.inOut) : 0;
  return {open, wide: wide[i], left: lerp(left, 0, open), top: lerp(TY, 0, open), w: lerp(w, W, open), h: lerp(TH, H, open), x: lerp(x, LAST.x, open), y: lerp(y, LAST.y, open), size: zoomed(size, LAST.size, open)};
};
/** Each holds its line until the next one has the room, and the last one until it gets the whole frame. */
const holds = (i: number) => (i === 2 ? E.open - 3 - E.lyon : 24);
export const seatPose = (f: number, s: Seat, i: number) => face(act(f, [[s.at, holds(i)], [i === 2 ? E.name : E.all + i, i === 2 ? G.total : 20, 1.1]], {seed: s.seed, size: 0.7, blinks: [s.at - 14, s.at + 33, i === 2 ? E.tag + 36 : -9]}), s.rig);

const Call: React.FC = () => {
  const f = useCurrentFrame();
  const open = ramp(f, E.open, E.open + 11, ease.inOut);
  return (
    <AbsoluteFill style={{background: C.night}}>
      {open < 1 && <>
        <Svg>
          <path d={line('small', 'Design review', 60, 1022, 34)} fill="#9A948C" />
          <g transform="translate(1716 1008)"><rect x={0} y={-40} width={146} height={80} rx={40} fill={C.red} /><path d={line('small', 'Leave', 28, 12, 34)} fill="#fff" /></g>
        </Svg>
        {[0, 1].map((i) => <Tile key={i} s={SEATS[i]} i={i} f={f} />)}
        <Button f={f} x={705} y={960} says={[[-10, 'English']]} mark={f >= E.shrink + 10} />
      </>}
      <Tile s={SEATS[2]} i={2} f={f} />
      {f >= E.tag && <Tag f={f} />}
      {f < E.shrink + 11 && <Shrink f={f} />}
    </AbsoluteFill>
  );
};
const Tile: React.FC<{s: Seat; i: number; f: number}> = ({s, i, f}) => {
  const {open, wide, left: x, top: y, w, h, x: bx, y: by, size} = seat(f, i);
  const r = lerp(30, 0, open);
  const ledge = lerp(lerp(146, 250, wide), -60, open); // the bird stands behind the foot of its tile, where what it says is
  const [out0, out1] = s.rig.face === 1 ? [0, 24] : [24, 0]; // the comb and the beak do not keep to the tile
  const pose = seatPose(f, s, i);
  const loud = cry(f, s.at, holds(i));
  const fit = Math.min(176, (w - 50) / Math.max(widthOf('big', s.says), widthOf('big', s.hear)));
  return (
    <>
      <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, background: s.ground}} />
      {loud > 0.02 && open === 0 && <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, boxSizing: 'border-box', border: `${11 * loud}px solid ${C.cream}`}} />}
      {i === 2 && f >= E.name - 2 && <Name f={f} />}
      <AbsoluteFill style={{clipPath: `path('M${x} -10H${x + w}V${y + 60}H${x + w + out1}V${y + h - ledge}H${x - out0}V${y + 60}H${x}Z')`}}>
        <Bird rig={s.rig} pose={pose} x={bx} y={by} size={size} box={open === 0 ? [Math.floor(x) - 40, 0, Math.ceil(w) + 84, TY + TH - 140] : undefined} style={{filter: 'drop-shadow(30px 24px 0 rgba(20,10,40,.22))'}} />
      </AbsoluteFill>
      <Svg>
        <Swap face="big" says={[[s.at, s.says], [s.at + E.half, s.hear], [i === 2 ? E.open - 6 : 1e5, '']]} f={f} x={x + w / 2} y={y + h - 74} size={fit} fill={s.fill} centre />
        <Swap face="small" says={[[-10, s.who], [i === 2 ? E.open - 4 : 1e5, '']]} f={f} x={x + 30} y={y + h - 28} size={30} fill={s.fill} />
      </Svg>
    </>
  );
};
/** The whole comb gets as small as the mark in the button. */
const Shrink: React.FC<{f: number}> = ({f}) => {
  const p = ramp(f, E.shrink, E.shrink + 10, ease.inOut);
  const size = zoomed(BIG.size * FULL.zoom, 128, p);
  const [x, y] = [lerp(W / 2, 765, p) - FULL.at[0] * size, lerp(H / 2, 1008, p) - FULL.at[1] * size];
  const was = bigPose(E.shrink - 1);
  const pose: Pose = {...was, comb: was.comb.map((v, i) => lerp(v, 0.6 + 0.4 * voice(f, i), p)), time: f, blink: 0};
  const at = ([u, v]: P2) => `${x + u * size}px ${y + v * size}px`;
  return <AbsoluteFill style={{clipPath: `polygon(${[[0.2, -2], [0.9, -2], [0.9, 0.325], [0.7, 0.325], [0.35, 0.36], [0.2, 0.36]].map((q) => at(q as unknown as P2)).join(',')})`}}><Bird rig={SUN} pose={pose} x={x} y={y} size={size} /></AbsoluteFill>;
};

export const nameAt = (f: number) => {
  const g = seat(f, 2);
  const mouth = where(WHITE, seatPose(f, SEATS[2], 2), [WHITE.hinge[0] - 0.02, WHITE.hinge[1]], g.x, g.y, g.size);
  const far = mouth[0] - g.left - 40;
  const cone = {from: mouth, face: -1 as const, up: Math.atan((mouth[1] - 44) / far), down: Math.atan((1030 - mouth[1]) / far), near: 285, far};
  return shout('TONGUES', cone, (i) => {
    const at = E.name + (6 - i) * 1.6; const run = swell(f - E.name - 6, (6 - i) * 1.6, 3);
    return ramp(f, at - 2, at + 7, ease.out) * (1 + 0.4 * run);
  }, (d) => 7 * (1 - ramp(f, E.name + 8, E.name + 24, ease.inOut)) * Math.sin(d / 130 - f * 0.4) * (d / far));
};
const Name: React.FC<{f: number}> = ({f}) => <Svg>{nameAt(f).map((l) => <path key={l.i} d={l.d} fill={C.yellow} />)}</Svg>;
const Tag: React.FC<{f: number}> = ({f}) => {
  const t = (i: number) => ramp(f, E.tag + 3 * i, E.tag + 9 + 3 * i, ease.out);
  return <Svg>{['Live translation', 'for your calls.'].map((v, i) => <path key={i} d={line('big', v, 640, 912 + i * 78, 62, {part: (u) => [0, Math.min(1, Math.max(0, t(i) * 1.6 - u * 0.6))] as const})} fill={C.cream} />)}</Svg>;
};

const {Mix} = assets('rooster');
const BLUR = [[E.crow1 - 11, E.crow1 + 10], [E.turn1, E.crow2 + 10], [E.turn2, E.crow3 + 14], [E.swallow, E.same + 14], [E.flood - 1, E.osaka + 10], [E.paulo - 6, E.paulo + 9], [E.lyon - 6, E.lyon + 9], [E.all - 3, E.name + 11]] as const;
const Whole: React.FC = () => { const f = useCurrentFrame(); return f < E.shrink ? <Crow /> : <Call />; };
export const Film: React.FC = () => <><Shutter samples={10} when={BLUR}><Whole /></Shutter><Mix /></>;
