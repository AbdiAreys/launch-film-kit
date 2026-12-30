// One: it takes a word, turns, and gives it back in another language.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, keyed, lerp, ramp} from '../../src/engine/motion';
import {Puppets, full, moved, rgb} from '../../src/engine/puppet';
import {HERO, type Place, type XY, heroBend, meshOf, put, tongue} from './bends';
import {C, H, SHADE, W, pic} from './theme';
import {E} from './timing';
import {type P, path, word} from './word';
import {pairs, turned} from '../../src/engine/letters';
import {Say} from './Say';
import {BARS, voice} from './voice';

const LETTERS = [
  {text: 'はい', em: 452, x: 1000, y: 716},
  {text: 'Oui', em: 455, x: 985, y: 726},
  {text: 'Sim', em: 392, x: 985, y: 706},
] as const;
const [HAI, OUI, SIM] = LETTERS.map((l) => word(l.text, l.em, l.x, l.y));

const PAIRS = pairs(OUI, SIM);

export const heroPlace: Place = {k: 1.5, x: -200, y: -27};

/** The state of the animal at frame f, also read by the call. */
export const heroPose = (f: number) => {
  const shut = keyed(f, [[E.shut - 4, 0], [E.shut + 3, 1, ease.inOut], [E.out - 3, 1], [E.out + 3, 0, ease.out], [E.call - 2, 0], [E.call + 7, 1, ease.inOut]]);
  const look: XY = [
    keyed(f, [[0, 24], [E.shut - 6, 20], [E.shut + 1, -6], [E.blue + 6, -26, ease.travel], [E.out - 2, 14, ease.travel], [E.land + 2, 26], [E.gold - 2, 24], [E.gold + 5, -24, ease.travel], [E.sim + 4, 22, ease.travel], [E.call, 24], [E.call + 12, 30, ease.travel]]),
    keyed(f, [[0, 14], [E.shut, 22], [E.blue + 5, -14, ease.travel], [E.out, 6, ease.travel], [E.land + 6, 10], [E.gold + 5, -16, ease.travel], [E.sim + 4, 12, ease.travel], [E.call + 12, 0]]),
  ];
  return {shut, look, gulp: ramp(f, E.shut - 1, E.shut + 17, ease.sway) || -1, breath: Math.sin(f / 7), nod: 2.2 * Math.sin(f / 13) + keyed(f, [[0, -2.5], [E.hit + 1, 1], [E.shut - 6, -3, ease.inOut], [E.shut + 4, 4, ease.inOut], [E.out - 1, 2.5], [E.out + 5, -4, ease.out], [E.gold, 0], [E.call, 0]])};
};

export const One: React.FC = () => {
  const f = useCurrentFrame();
  const at = heroPlace;
  const pose = heroPose(f);
  const bend = heroBend(pose);
  const M = put(at, bend([628, 392])); // inside the mouth
  const root = put(at, bend([636, 398]));

  // the tongue
  const rest = put(at, bend([726, 418]));
  const reach = keyed(f, [[-5, 0], [E.hit, 1, ease.out], [E.pull, 1], [E.shut - 1, 0, ease.in], [E.out + 1, 0], [E.land, 1, ease.out], [E.call - 11, 1], [E.call, 0, ease.in]]);
  const goal: XY = f < E.blue ? [1235, 560] : [1905, 560 + 10 * Math.sin(f / 9)];
  const tip: XY = [lerp(rest[0], goal[0], reach), lerp(rest[1], goal[1], reach)];
  const out = pose.shut < 0.93;
  const after = f < E.blue ? Math.max(0, f - E.hit) : Math.max(0, f - E.land);
  const T_ = tongue(root, tip, at.k, {sag: 26 * reach + 20 * Math.sin(f / 8), wave: (f < E.blue ? 18 : 60) * Math.exp(-after / 9) * reach, phase: -f * 1.1, thin: 1.1});

  // the skin: twice, from two places
  const second = f >= E.gold;
  const r1 = 2300 * ramp(f, E.blue, E.blue + 17, ease.sway);
  const r2 = 2700 * ramp(f, E.gold, E.gold + 17, ease.sway);
  const q: [number, number] = [HERO[0] * at.k, HERO[1] * at.k];
  const [cx, cy] = second ? [60, 1050] : [640 * at.k + at.x, 440 * at.k + at.y];
  const turn = {x: cx - at.x, y: cy - at.y, r: second ? r2 : r1, cell: 26, jag: 230, soft: 150};
  const field = {x: cx, y: cy, r: (second ? r2 : r1) - 160, cell: 46, jag: 200, soft: 170};
  const [A, B] = second ? [1, 2] : [0, 1];
  const skins = ['hero', 'hero-blue', 'hero-yellow'] as const;
  const grounds = [C.orange, C.yellow, C.blue]; const shades = [SHADE.orange, SHADE.yellow, SHADE.blue];
  const body = meshOf(HERO, bend, at); const under = meshOf(HERO, heroBend({...pose, lap: 6}), at);
  const [sx, sy] = [52, 128];

  // the words
  const suck = (p: P): P => {
    const far = Math.hypot(p[0] - tip[0], p[1] - 560) / 760;
    const s = E.pull - 1 + 3.5 * Math.min(1, far);
    const dent = Math.exp(-far * far * 14) * ramp(f, E.hit, E.hit + 3, ease.out) * (1 - ramp(f, s, s + 10, ease.in));
    const t = ramp(f, s, s + 8.5, (x) => x * x * (1.6 - 0.6 * x)); const ty = 1 - (1 - t) ** 2.4;
    return [lerp(p[0], M[0], t) + 34 * dent, lerp(p[1], M[1], ty)];
  };
  const bob = (x: number) => 6 * Math.sin(f / 7 + ((x - 985) / 935) * 3);
  const spit = (p: P): P => {
    const lead = (p[0] - 985) / 935;
    const s = E.out + 1.5 + 3.2 * (1 - lead) + 0.0016 * Math.abs(p[1] - 560) * 4;
    const t = ramp(f, s, s + 9, ease.out); const ty = ramp(f, s + 1, s + 12, ease.out);
    const wag = 16 * Math.exp(-Math.max(0, f - E.land) / 8) * Math.sin(f * 0.8 - lead * 5);
    return [lerp(M[0], p[0], t), lerp(M[1], p[1], ty) + wag * t + bob(p[0]) * t];
  };
  const turnAt = (x: number) => E.gold + 5.5 + 4.5 * ((x - 985) / 935);
  const swallow = (p: P): P => {
    const s = E.call - 13 + 4.5 * ((p[0] - 985) / 935); const t = ramp(f, s, s + 8.5, (x) => x * x * (1.6 - 0.6 * x));
    return [lerp(p[0], M[0], t), lerp(p[1], M[1], 1 - (1 - t) ** 2.4) + (1 - t) * bob(p[0])];
  };
  // the voice under the word: spoken bar by bar, eaten with the word, and the same again in the next language
  const again = (i: number) => { const s = f - turnAt(985 + (920 * i) / BARS) - 5; return 1 - 0.94 * Math.exp(-((s / (s < 0 ? 2.6 : 4.6)) ** 2)); };
  const spoken = (i: number) => (f < E.shut + 1 ? ramp(f, -9 + 0.5 * i, -3 + 0.5 * i, ease.out) : ramp(f, E.land - 1 + 0.6 * i, E.land + 6 + 0.6 * i, ease.out) * again(i)) * (0.92 + 0.08 * Math.sin(f / 2.6 + i * 1.9));
  const bars = voice(990, 900, 38.4, 210, spoken);
  const first = f < E.shut + 1; const secondWord = f >= E.out + 1;
  const d1 = first ? [...HAI, ...bars].map((l) => path(l.pts, suck)).join('') : '';
  const d2 = secondWord && f < E.sim - 2 ? [...OUI, ...bars].map((l) => path(l.pts, spit)).join('') : '';
  const done = f >= E.gold + 21;
  const three = !secondWord || f < E.sim - 2 ? [] : done ? [...SIM, ...bars].map((l) => path(l.pts, swallow)) : [...PAIRS.map((p) => turned(p, (q0) => ramp(f, turnAt(q0[0]), turnAt(q0[0]) + 9, ease.travel), 22, bob)), ...bars.map((l) => path(l.pts, ([x, y]) => [x, y + bob(x)]))];
  const parts = [d1, d2, ...three].filter(Boolean);
  const goldInk = field.r > 1000 && second;
  const inkX = 60 + Math.sqrt(Math.max(0, (field.r - 40) ** 2 - 490 ** 2));
  const ink = first ? C.cream : C.crimson;
  return (
    <AbsoluteFill>
      <Puppets layers={[
        {mesh: full(), flat: rgb(grounds[A]), flatTo: rgb(grounds[B]), turn: field, q: [W, H]},
        out && {mesh: moved(T_, sx, sy), tex: pic('tongue'), flat: rgb(shades[A]), flatTo: rgb(shades[B]), turn: {...field, x: field.x - 900}, q: [1000, 60]},
        {mesh: moved(under, sx, sy), tex: pic('hero'), flat: rgb(shades[A]), flatTo: rgb(shades[B]), turn, q},
      ]} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <g transform="translate(26 62)" fill={second && f >= E.gold + 9 ? SHADE.blue : first ? SHADE.orange : SHADE.yellow}>{parts.map((d, i) => <path key={i} d={d} fillRule={d === d2 || d === d1 ? 'nonzero' : 'evenodd'} />)}</g>
      </svg>
      <Say f={f} />
      <Puppets layers={[
        {mesh: body, tex: pic(skins[A]), to: pic(skins[B]), turn, q},
        out && {mesh: T_, tex: pic('tongue'), fade: [root[0] + 6, root[0] + 120]},
      ]} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="gold"><path d={`M-200 -200H${inkX - 60}L${inkX + 40} 560L${inkX} 1300H-200Z`} /></clipPath></defs>
        {parts.map((d, i) => <path key={i} d={d} fill={ink} fillRule={d === d2 || d === d1 ? 'nonzero' : 'evenodd'} />)}
        {goldInk && <g clipPath="url(#gold)">{parts.map((d, i) => <path key={i} d={d} fill={C.lemon} fillRule="evenodd" />)}</g>}
      </svg>
    </AbsoluteFill>
  );
};
