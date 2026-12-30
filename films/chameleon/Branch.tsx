// The word that is never translated: it sits on a branch, turns twice, and does not let go. Then the branch is the name.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ease, keyed, lerp, ramp, clamp01} from '../../src/engine/motion';
import {zoomed} from '../../src/engine/shapes';
import edges from './branch.json';
import {HAI, TALK, callTongue, tiles} from './Call';
import {fontOf} from './font';
import {Puppets, full, moved, rgb, strip} from '../../src/engine/puppet';
import {nameTile} from './Joined';
import {heroPose} from './One';
import {HERO, type Place, type XY, animalBend, heroBend, meshOf, tongueHalf} from './bends';
import {C, H, SHADE, W, pic} from './theme';
import {E} from './timing';
import {pairs, turned} from '../../src/engine/letters';
import {voice} from './voice';
import {type P, path, width, word} from './word';

const SIT: Place = {k: 1.45, x: -14, y: 150};
const END: Place = {k: 1.36, x: 139, y: 34};
const EM = 205; const LINE = 262; const EDGE = 822;
const right = (t: string) => word(t, EM, EDGE - width(t, EM), LINE + 8);
const [KONO, CETTE, ESSA] = ['この', 'cette', 'essa'].map(right);
const INK = [C.cream, C.crimson, C.lemon];
const STEPS = [{at: E.step + 1, p: pairs(HAI, KONO)}, {at: E.cette, p: pairs(KONO, CETTE)}, {at: E.essa, p: pairs(CETTE, ESSA)}];

const at241 = (a: number[], s: number) => { const x = clamp01(s) * (a.length - 1); const i = Math.min(a.length - 2, Math.floor(x)); return lerp(a[i], a[i + 1], x - i); };
const limb = (s: number, p: Place): {x: number; top: number; bottom: number} => ({x: (2 + s * 1339) * p.k + p.x, top: at241(edges.top, s) * p.k + p.y, bottom: at241(edges.bottom, s) * p.k + p.y});

// the name: six pieces of the branch, and the rolled tail between the first and the second
const NAME = (() => { const em = 331; return [...word('T', em, 40, 912), ...word('ngues', em, 692, 912)]; })();
const CUTS = NAME.map((l, i) => (i ? (i === 1 ? 520 : (NAME[i - 1].x + NAME[i - 1].w + l.x) / 2) : -20)).concat(1940);
const PIECES = NAME.map((_, i) => {
  const [a, b] = [CUTS[i], CUTS[i + 1]]; const n = 30;
  const x = (k: number) => a + ((b - a) * k) / n; const s = (v: number) => (v / SIT.k - SIT.x / SIT.k - 2) / 1339;
  const top = Array.from({length: n + 1}, (_, k): P => [x(k), limb(s(x(k)), SIT).top]); const bottom = Array.from({length: n + 1}, (_, k): P => [x(n - k), limb(s(x(n - k)), SIT).bottom]);
  return {pts: [[...top, ...bottom]]};
});
const SPLIT = pairs(PIECES, NAME);

export const Branch: React.FC<{f: number}> = ({f}) => {
  // it walks in, two steps
  const w = 0.5 * ramp(f, E.step, E.step + 13, ease.travel) + 0.5 * ramp(f, E.step + 9, E.step + 23, ease.travel);
  const up = ramp(f, E.name + 1, E.name + 17, ease.travel);
  const k = lerp(zoomed(2.02, SIT.k, w), END.k, up);
  const snout: XY = [lerp(lerp(818 * TALK.k + TALK.x, 1152 * SIT.k + SIT.x, w), 1152 * END.k + END.x, up), lerp(lerp(317 * TALK.k + TALK.y, 237 * SIT.k + SIT.y, w), 237 * END.k + END.y, up)];
  const at: Place = {k, x: snout[0] - 1152 * k, y: snout[1] - 237 * k};
  const hk = k / 1.81; const heroAt: Place = {k: hk, x: snout[0] - 818 * hk, y: snout[1] - 317 * hk};
  const whole = f >= E.step + 3;

  const rock = (a: number) => (f < a ? 0 : Math.sin(((f - a) / 11) * Math.PI) * Math.exp(-(f - a) / 12));
  const look: XY = [
    keyed(f, [[E.step, 10], [E.cette - 4, 14], [E.cette + 3, -15, ease.travel], [E.essa - 3, -12], [E.essa + 4, 15, ease.travel], [E.name - 2, 12], [E.name + 7, -14, ease.travel], [E.voice, -13], [E.voice + 12, 14, ease.travel], [E.joins, 13], [E.joins + 10, -4, ease.travel]]),
    keyed(f, [[E.step, 0], [E.cette, -4], [E.cette + 4, -14, ease.travel], [E.essa + 4, -12, ease.travel], [E.name + 8, 13, ease.travel], [E.voice + 12, -6, ease.travel], [E.joins + 10, -14, ease.travel]]),
  ];
  const bend = animalBend({
    look, breath: Math.sin(f / 7), nod: 1.6 * Math.sin(f / 12) + 5 * rock(E.cette - 1) - 5 * rock(E.essa - 1) - 4 * rock(E.voice) + 4 * rock(E.joins),
    step: 0.5 * Math.sin(((f - E.step) / 11) * Math.PI) * (1 - ramp(f, E.step + 18, E.step + 26, ease.inOut)) + 0.55 * rock(E.cette - 1) - 0.55 * rock(E.essa - 1) + 0.5 * rock(E.name + 3),
    lift: 0.9 * rock(E.name + 5), curl: 26 * Math.sin(f / 11) * (1 - up) + lerp(0, 38 * Math.sin((f - E.name) / 10) * Math.exp(-Math.max(0, f - E.name - 16) / 30), up), coil: -28 * up,
  });
  const body = whole ? meshOf(HERO, bend, at, 170, 96) : meshOf(HERO, heroBend({...heroPose(f), shut: 1}), heroAt);

  // the skin
  const n = f >= E.name + 6 ? 2 : f >= E.essa - 2 ? 1 : 0;
  const start = [E.cette - 2, E.essa - 2, E.name + 6][n];
  // everything changes with the language, the ground too. The branch does not, and neither does its word
  const grounds = [C.orange, C.yellow, C.blue, C.pink]; const shades = [SHADE.orange, SHADE.yellow, SHADE.blue, SHADE.pink];
  const names = ['animal', 'animal-blue', 'animal-yellow', 'animal'] as const;
  const from: XY = n === 1 ? [260, 620] : n === 2 ? [650, 480] : [1130, 250];
  const turn = {x: from[0] * SIT.k, y: from[1] * SIT.k, r: 2150 * ramp(f, start, start + 17, ease.sway), cell: 20, jag: 210, soft: 150};
  const field = {x: from[0] * SIT.k + SIT.x, y: from[1] * SIT.k + SIT.y, r: turn.r * 1.2 - 90, cell: 46, jag: 200, soft: 170};
  const q: [number, number] = [HERO[0] * SIT.k, HERO[1] * SIT.k];

  // the tongue lies down and is a branch
  const m = ramp(f, E.step, E.step + 13, ease.travel);
  const wag = callTongue(Math.min(f, E.step + 8));
  const half = tongueHalf(2200, 1.12, 1.25);
  const lay = (s: number) => { const l = limb(s, SIT); const a = wag(s); const r = (1 - m) * m * 120 * Math.sin(s * 5 - f * 0.5); return {c: [lerp(a[0], l.x, m), lerp(a[1], (l.top + l.bottom) / 2, m) + r] as XY, h: lerp(half(s), (l.bottom - l.top) / 2, m)}; };
  const bark = strip((s) => lay(s).c, (s) => lay(s).h, (s) => s, 240, m);
  const [sx, sy] = [46, 96];
  const floor = moved(bark, sx, sy); for (let i = 0; i < 14; i += 2) floor.pos[i] = -60; // its shadow goes on past the frame
  const crust = {x: 0, y: 100, r: 2500 * ramp(f, E.step + 1, E.step + 15, ease.sway), cell: 34, jag: 260, soft: 170};
  const broken = f >= E.name;

  const name = broken ? SPLIT.map((p, i) => { const s = E.name + 1.1 * i; return turned(p, (pt) => ramp(f, s + (i % 2 ? 1 : 0) * clamp01((pt[0] - CUTS[i]) / 500), s + 13, ease.travel), i % 2 ? 26 : -20); }) : [];
  const [near, far] = [name.slice(1, 2).join(''), name.filter((_, i) => i !== 1).join('')];
  const plank = strip((s) => [lerp(-20, 1940, s), lerp(930, 820, up)], () => lerp(195, 205, up), (s) => s, 40);
  const paint = {x: 340, y: 100, r: 3000 * ramp(f, E.name + 8, E.name + 24, ease.sway), cell: 30, jag: 260, soft: 170};

  const wood = (d: string) => <Puppets style={{clipPath: `path(evenodd, '${d}')`}} layers={[{mesh: plank, tex: pic('bark')}, {mesh: plank, flat: rgb(C.cream, 0), flatTo: rgb(C.cream), turn: paint, q: [1960, 200]}]} />;

  const gone = ramp(f, E.name - 3, E.name + 9, ease.leave);
  const st = STEPS[f >= E.essa ? 2 : f >= E.cette ? 1 : 0];
  const lead = (p: P) => clamp01((EDGE - p[0]) / 700);
  const say = st.p.map((p) => turned(p, (pt) => ramp(f, st.at + 4 * lead(pt), st.at + 4 * lead(pt) + 8, ease.travel), 30, (x) => (f < E.cette ? 6 * Math.sin(f / 8 + ((x - 80) / 492) * 2.5) * (1 - ramp(f, E.step, E.step + 7, ease.inOut)) : 0)));
  const chip = ramp(f, E.step + 4, E.step + 16, ease.arrive);
  const typed = 'branch'.slice(0, Math.max(0, Math.floor((f - E.step - 8) / 1.3)));
  const [b1] = tiles(f); const cut = f < E.step + 15 ? {clipPath: `inset(${b1.y}px ${W - b1.x - b1.w}px ${H - b1.y - b1.h}px ${b1.x}px round ${b1.r}px)`} : {};
  const lineA = 'same voice'; const lineB = 'joins your call';
  const a1 = Math.floor((f - E.voice) * 1.2); const a0 = Math.max(0, Math.floor((f - E.joins + 4) * 2.4)); const b0 = Math.max(0, Math.floor((f - E.joins - 7) * 1.3));
  // the same print of the voice as under the three words
  const bars = f < E.voice ? '' : voice(78, 250, 22, 140, (i) => ramp(f, E.voice + 0.5 * i, E.voice + 6 + 0.5 * i, ease.out) * (0.86 + 0.14 * Math.sin(f / 2.6 + i * 1.9))).slice(0, Math.max(0, Math.floor((f - E.voice) * 2.4))).map((l) => path(l.pts)).join('');
  const tile = nameTile(f);
  return (
    <AbsoluteFill style={f < E.joins ? cut : {clipPath: tile.clip, background: C.pink}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: f < E.joins ? undefined : tile.picture}}>
      <Puppets layers={[
        f < E.joins && {mesh: full(), flat: rgb(grounds[n]), flatTo: rgb(grounds[n + 1]), turn: field},
        !broken && {mesh: floor, tex: pic('bark'), flat: rgb(shades[n]), flatTo: rgb(shades[n + 1]), turn: {...field, y: field.y - 730}, q: [1900, 200]},
        {mesh: moved(body, sx, sy), tex: pic(whole ? 'animal' : 'hero'), flat: rgb(shades[n]), flatTo: rgb(shades[n + 1]), turn, q},
      ]} />
      {broken && <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><path d={name.join('')} transform="translate(22 46)" fill={`color-mix(in srgb, ${SHADE.pink} ${100 * ramp(f, E.name + 11, E.name + 18)}%, ${SHADE.blue})`} /></svg>}
      {!broken && <Puppets layers={[{mesh: bark, tex: pic('tongue'), to: pic('bark'), turn: crust, q: [1900, 200]}]} />}
      {broken && wood(far)}
      {f < E.name + 10 && <div style={{position: 'absolute', inset: 0, transform: `translateY(${-420 * gone}px)`}}>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>{say.map((d, i) => { const k = f >= E.essa ? 2 : f >= E.cette ? 1 : 0; const s = st.at + 4 * (1 - i / say.length) + (k === 2 ? 5 : 2); return <path key={i} d={d} fill={`color-mix(in srgb, ${INK[k]} ${100 * ramp(f, s, s + 7)}%, ${INK[Math.max(0, k - 1)]})`} fillRule="evenodd" />; })}</svg>
        <div style={{position: 'absolute', left: 866, top: 20, width: lerp(0, 994, chip), height: 280, borderRadius: 56, background: C.cream, overflow: 'hidden', fontFamily: fontOf, color: C.ink, whiteSpace: 'pre'}}>
          <div style={{position: 'absolute', left: 52, top: 22, fontSize: 36, lineHeight: 1, color: C.pink}}>never translated</div>
          <div style={{position: 'absolute', left: 44, top: LINE - 20 - EM * 1.0 + 14, fontSize: EM, lineHeight: 1}}>{typed}{f < E.cette - 3 && <span style={{display: 'inline-block', width: 14, height: 168, background: C.pink, marginLeft: 8, position: 'relative', top: 10}} />}</div>
        </div>
      </div>}
      <Puppets layers={[whole ? {mesh: body, tex: pic(names[n]), to: pic(names[n + 1]), turn, q} : {mesh: body, tex: pic('hero')}]} />
      {broken && wood(near)}
      {bars && <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><path d={bars} fill={C.cream} /></svg>}
    </div>
      {f >= E.voice && <div style={{position: 'absolute', left: 76, top: 84, fontFamily: fontOf, fontSize: 58, lineHeight: 1, color: C.cream, whiteSpace: 'pre'}}>
        {f < E.joins ? <><span style={{opacity: 0}}>{lineA.slice(0, a0)}</span>{lineA.slice(a0, a1)}</> : lineB.slice(0, b0)}
      </div>}
    </AbsoluteFill>
  );
};
