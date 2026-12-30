// The call you already have. One switch, and the tongue goes through all of it.
import React from 'react';
import {Mic, PhoneOff, Video} from 'lucide-react';
import {clamp01, ease, keyed, lerp, ramp} from '../../src/engine/motion';
import {fontOf} from './font';
import {Puppets, type Mesh, full, moved, rgb, strip} from '../../src/engine/puppet';
import {HERO, LYON, type Place, type XY, heroBend, lyonBend, meshOf, put, tongueHalf} from './bends';
import {heroPlace, heroPose} from './One';
import {C, H, SHADE, W, pic} from './theme';
import {E} from './timing';
import {type P, path, word} from './word';

const GAP = 18;
const WIDE = (W - 4 * GAP) / 3;
type Box = {x: number; y: number; w: number; h: number; r: number};
/** The three tiles. The first is the frame itself, made smaller; the others come in behind its edge, and leave the same way. */
export const tiles = (f: number): Box[] => {
  const t = ramp(f, E.call, E.call + 15, ease.travel) * (1 - ramp(f, E.step, E.step + 15, ease.travel));
  const g = GAP * t; const right = lerp(W, GAP + WIDE, t);
  const one = {x: g, y: g, w: right - g, h: H - 2 * g, r: 44 * t};
  return [one, {x: right + GAP, y: g, w: WIDE, h: H - 2 * g, r: 44}, {x: right + 2 * GAP + WIDE, y: g, w: WIDE, h: H - 2 * g, r: 44}];
};
const round = ({x, y, w, h, r}: Box) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
const clip = (b: Box[]) => ({clipPath: `path('${b.map(round).join('')}')`});
const rect = (b: Box): Mesh => ({pos: new Float32Array([b.x, b.y, b.x + b.w, b.y, b.x, b.y + b.h, b.x + b.w, b.y + b.h]), uv: full().uv, idx: full().idx});

/** Where the talker is, from the whole frame into its tile. */
export const TALK: Place = {k: 1.12, x: -300, y: 214};
const talker = (f: number): Place => { const t = ramp(f, E.call, E.call + 15, ease.travel); return {k: lerp(heroPlace.k, TALK.k, t), x: lerp(heroPlace.x, TALK.x, t), y: lerp(heroPlace.y, TALK.y, t)}; };
const WAY: XY[] = [[412, 650], [530, 688], [650, 640], [745, 420], [850, 262], [1060, 208], [1390, 236], [1640, 206], [1878, 222]];
const smoothWay = (() => {
  const out: XY[] = [];
  for (let i = 0; i < WAY.length - 1; i++) for (let j = 0; j < 14; j++) {
    const t = j / 14; const [a, b, c, d] = [WAY[Math.max(0, i - 1)], WAY[i], WAY[i + 1], WAY[Math.min(WAY.length - 1, i + 2)]];
    const q = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
    out.push([q(0), q(1)]);
  }
  out.push(WAY[WAY.length - 1]);
  return out;
})();
const lengths = smoothWay.reduce<number[]>((s, p, i) => [...s, i ? s[i - 1] + Math.hypot(p[0] - smoothWay[i - 1][0], p[1] - smoothWay[i - 1][1]) : 0], []);
const LONG = lengths[lengths.length - 1];
const wayAt = (d: number): XY => { let i = 1; while (i < lengths.length - 1 && lengths[i] < d) i++; const u = (d - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1); return [lerp(smoothWay[i - 1][0], smoothWay[i][0], u), lerp(smoothWay[i - 1][1], smoothWay[i][1], u)]; };
export const callTongue = (f: number) => {
  const reach = keyed(f, [[E.reach, 0.07], [E.reach + 11, 1, ease.out]]);
  const wag = (d: number) => (9 + 46 * Math.exp(-Math.max(0, f - E.reach - 8) / 7)) * Math.sin(d / 210 - f * 0.42) * clamp01(d / 700);
  return (s: number): XY => { const d = s * reach * LONG; const p = wayAt(d); return [p[0], p[1] + wag(d)]; };
};
export const callReach = (f: number) => keyed(f, [[E.reach, 0.07], [E.reach + 11, 1, ease.out]]) * LONG;

export const HAI = word('はい', 246, 80, 306);
const OUI = word('Oui', 246, 712, 310);
const SIM = word('Sim', 212, 1343, 296);
/** Out of (cx, cy), the far end first. */
const spread = (f: number, at: number, cx: number, cy: number, x0: number, w: number) => (p: P): P => {
  const lead = (p[0] - x0) / w; const s = at + 4 * (1 - lead);
  const [t, ty] = [ramp(f, s, s + 9, ease.out), ramp(f, s + 1.5, s + 12, ease.out)];
  return [lerp(cx, p[0], t), lerp(cy, p[1], ty) + 6 * Math.sin(f / 8 + lead * 2.5) * t];
};

const Arrow: React.FC<{f: number}> = ({f}) => {
  const [x, y] = [keyed(f, [[E.call + 4, 1500], [E.press - 3, 1126, ease.travel], [E.press + 12, 1126], [E.press + 30, 1190, ease.travel]]), keyed(f, [[E.call + 4, 1200], [E.press - 3, 968, ease.travel], [E.press + 12, 968], [E.press + 30, 1210, ease.travel]])];
  const down = keyed(f, [[E.press - 3, 0], [E.press, 1, ease.out], [E.press + 3, 1], [E.press + 9, 0, ease.out]]);
  return <svg width={76} height={92} viewBox="0 0 38 46" style={{position: 'absolute', left: x, top: y, transform: `scale(${1 - 0.14 * down})`, transformOrigin: '10% 10%', overflow: 'visible'}}><path d="M3 2V36L12 28L18 42L25 39L19 25.5H31Z" fill={C.ink} stroke="#fff" strokeWidth={3} strokeLinejoin="round" /></svg>;
};

const Bar: React.FC<{f: number}> = ({f}) => {
  const up = ramp(f, E.call + 5, E.call + 20, ease.arrive) * (1 - ramp(f, E.step, E.step + 9, ease.leave));
  const on = ramp(f, E.press, E.press + 7, ease.inOut);
  const press = keyed(f, [[E.press - 2, 0], [E.press, 1, ease.out], [E.press + 8, 0, ease.out]]);
  const side = {width: 92, height: 92, borderRadius: 46, background: '#2A2730', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff'} as const;
  return (
    <div style={{position: 'absolute', left: W / 2 - 440, top: lerp(1130, 898, up), width: 880, height: 128, borderRadius: 64, background: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px', boxSizing: 'border-box'}}>
      <div style={{display: 'flex', gap: 14}}><div style={side}><Mic size={42} /></div><div style={side}><Video size={44} /></div></div>
      <div style={{height: 100, width: 474, borderRadius: 50, background: `color-mix(in srgb, ${C.pink} ${on * 100}%, #2A2730)`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px 0 34px', boxSizing: 'border-box', color: '#fff', fontFamily: fontOf, fontSize: 46, transform: `scale(${1 - 0.05 * press})`}}>
        <span style={{position: 'relative', top: -3}}>Tongues</span>
        <span style={{position: 'relative', width: 132, height: 72, borderRadius: 36, background: `color-mix(in srgb, #fff ${on * 100}%, #56515F)`}}>
          <span style={{position: 'absolute', top: 7, left: lerp(7, 67, on), width: 58 + 16 * Math.sin(Math.PI * on), marginLeft: -8 * Math.sin(Math.PI * on), height: 58, borderRadius: 29, background: `color-mix(in srgb, ${C.pink} ${on * 100}%, #fff)`}} />
        </span>
      </div>
      <div style={{...side, width: 130, background: '#E5202B'}}><PhoneOff size={44} /></div>
    </div>
  );
};

/** The bar of the call lies on everything, also on the tile that grows. */
export const Controls: React.FC<{f: number}> = ({f}) => <><Bar f={f} /><Arrow f={f} /></>;

export const Call: React.FC<{f: number}> = ({f}) => {
  const B = tiles(f); const [b1, b2, b3] = B; const push = b2.x - (2 * GAP + WIDE);
  const t = ramp(f, E.call, E.call + 15, ease.travel);
  const at = talker(f);
  const base = heroPose(f);
  const talk = keyed(f, [[E.call + 7, 1], [E.call + 15, 0.15, ease.out], [E.press - 6, 0.55, ease.inOut], [E.reach - 1, 0.5], [E.reach + 3, 0, ease.out], [E.step - 5, 0.12], [E.step + 1, 1, ease.inOut]]);
  const gaze: XY = f < E.call + 12 ? base.look : [
    keyed(f, [[E.call + 12, 30], [E.press - 8, 30], [E.press, 4, ease.travel], [E.reach + 7, 28, ease.travel], [E.si + 12, 26], [E.si + 19, -20, ease.travel], [E.step, 10, ease.travel]]),
    keyed(f, [[E.call + 12, 0], [E.press - 8, -10], [E.press, 24, ease.travel], [E.reach + 7, -24, ease.travel], [E.si + 12, -22], [E.si + 19, 4, ease.travel], [E.step, 0, ease.travel]])];
  const now = {...base, look: gaze, shut: f < E.call + 7 ? base.shut : talk, nod: base.nod * 0.8}; const bend = heroBend(now);
  const one = meshOf(HERO, bend, at); const under = meshOf(HERO, heroBend({...now, lap: 6}), at);
  const back = {x: 640 * at.k, y: 440 * at.k, r: 2300 * ramp(f, E.call - 1, E.call + 15, ease.sway), cell: 26, jag: 230, soft: 150};
  const q: [number, number] = [HERO[0] * at.k, HERO[1] * at.k];

  // the two who listen: before the switch each eye looks for help somewhere else
  const lost = 1 - ramp(f, E.reach + 2, E.reach + 9, ease.travel);
  const lPlace: Place = {k: 0.78, x: 600 + push, y: 236};
  const lyon = meshOf(LYON, lyonBend({
    right: [lerp(-14, 26 * Math.sin(f / 5.5), lost), lerp(-30, 22 * Math.cos(f / 7), lost)], left: [lerp(8, -12 * Math.sin(f / 6.2 + 1), lost), lerp(-14, 12 * Math.cos(f / 5), lost)],
    tilt: lerp(1.5 * Math.sin(f / 10), -7 * ramp(f, E.call + 8, E.call + 22, ease.travel), lost) + 5 * Math.exp(-(((f - E.oui - 3) / 4) ** 2)), breath: Math.sin(f / 8), chin: Math.max(0, Math.sin(f / 9)) * (1 - lost)}), lPlace, 100, 130);
  const sPlace: Place = {k: 1.12, x: 2220 + push, y: 222, flip: true};
  const sao = meshOf(HERO, heroBend({
    shut: keyed(f, [[E.press, 1], [E.si, 1], [E.si + 6, 0.35, ease.out], [E.si + 16, 0.9, ease.inOut], [E.si + 24, 0.55, ease.inOut], [E.si + 34, 1, ease.inOut]]),
    look: [lerp(10, 24 * Math.cos(f / 6), lost), lerp(-28, 20 * Math.sin(f / 4.6), lost)], nod: lerp(3 * Math.sin(f / 9), 7 * ramp(f, E.call + 10, E.call + 24, ease.travel), lost) - 5 * Math.exp(-(((f - E.si - 3) / 4) ** 2)), breath: Math.cos(f / 8)}), sPlace);

  const line = callTongue(f); const L = callReach(f);
  const T_ = strip(line, tongueHalf(L, 1.12, 1.25), (s) => (L > 1500 ? s : 1 - ((1 - s) * L) / 1500), 180);
  const outAt = put(at, bend([640, 398]));
  const sh = 0.72;
  const speak = spread(f, E.call + 13, outAt[0], outAt[1], 80, 492);
  const hai = HAI.map((l) => path(l.pts, speak)).join('');
  const oui = OUI.map((l) => path(l.pts, spread(f, E.oui - 1, 760, 260, 712, 496))).join('');
  const sim = SIM.map((l) => path(l.pts, spread(f, E.si - 1, 1390, 236, 1343, 502))).join('');
  const tag = (b: Box, a: string, c: string, ink: string) => <div style={{position: 'absolute', left: b.x + 34, top: b.y + 26, width: WIDE - 68, display: 'flex', justifyContent: 'space-between', fontFamily: fontOf, fontSize: 30, lineHeight: 1, color: ink, whiteSpace: 'nowrap'}}><span>{a}</span><span>{c}</span></div>;
  const mine = f < E.step; const showOne = f >= E.call + 13 && mine;
  return (
    <>
      <Puppets style={clip(B)} layers={[
        mine && {mesh: rect(b1), flat: rgb(C.blue), flatTo: rgb(C.orange), turn: {x: 700, y: 640, r: 2500 * ramp(f, E.call - 1, E.call + 15, ease.sway) - 160, cell: 46, jag: 200, soft: 170}, q: [b1.w, b1.h]},
        mine && {mesh: moved(under, lerp(52, 40, t), lerp(128, 98, t)), tex: pic('hero'), flat: rgb(SHADE.blue), flatTo: rgb(SHADE.orange), turn: back, q},
        {mesh: rect(b2), flat: rgb(C.yellow)},
        {mesh: moved(lyon, 40, 98), tex: pic('lyon'), flat: rgb(SHADE.yellow)},
        {mesh: rect(b3), flat: rgb(C.blue)},
        {mesh: moved(sao, 40, 98), tex: pic('hero'), flat: rgb(SHADE.blue)},
        f >= E.reach && mine && {mesh: moved(T_, 24, 60), tex: pic('tongue'), flat: [0.1, 0.02, 0.05, 0.35]},
      ]} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, ...clip(B)}}>
        {showOne && <path d={hai} transform={`translate(${20 * sh} ${50 * sh})`} fill={SHADE.orange} />}
      </svg>
      <Puppets style={clip([b1])} layers={[mine && {mesh: one, tex: pic('hero-yellow'), to: pic('hero'), turn: back, q}]} />
      <Puppets layers={[f >= E.reach - 1 && f < E.step && {mesh: T_, tex: pic('tongue'), fade: [425, 505]}]} />
      <Puppets style={clip([b2, b3])} layers={[{mesh: lyon, tex: pic('lyon')}, {mesh: sao, tex: pic('hero-yellow')}]} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, ...clip(B)}}>
        {showOne && <path d={hai} fill={C.cream} />}
        {f >= E.oui - 1 && <g transform={`translate(${push} 0)`}><path d={oui} transform={`translate(${20 * sh} ${50 * sh})`} fill={SHADE.yellow} /><path d={oui} fill={C.crimson} /></g>}
        {f >= E.si - 1 && <g transform={`translate(${push} 0)`}><path d={sim} transform={`translate(${20 * sh} ${50 * sh})`} fill={SHADE.blue} /><path d={sim} fill={C.lemon} /></g>}
      </svg>
      <div style={{position: 'absolute', inset: 0, ...clip(B)}}>
        {f > E.call + 9 && f < E.step && tag(b1, 'Osaka'.slice(0, Math.min(E.step - 1 - f, Math.floor((f - E.call - 9) * 1.5))), '日本語'.slice(0, Math.min(E.step - 1 - f, Math.max(0, Math.floor((f - E.call - 11) / 1.5)))), C.cream)}
        {tag(b2, 'Lyon', 'Français', C.crimson)}
        {tag(b3, 'São Paulo', 'Português', C.lemon)}
      </div>
    </>
  );
};
