import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {clamp01, ease, lerp, rand, ramp, sp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {Said} from '../kit';
import {APP, C, H, TALL, W} from '../theme';
import {T} from '../timing';

const E = T.climb.events;
const PH = 1276; // the photograph, at the frame's width
type P = [number, number];
/** The three ridges, each climbed from its own hut (Hörnli 3,260 m, Bossi 3,345 m, Schönbiel 2,694 m), as they lie on the photograph, foot to summit: the one that faces us, the left skyline, the right. */
const RIDGES: {name: string; grade: string; from: number; pts: P[]}[] = [
  {name: 'Hörnli Ridge', grade: 'AD', from: 3260, pts: [[985, 1010], [1010, 930], [1000, 860], [1024, 790], [1026, 715], [1042, 640], [1058, 570], [1092, 500], [1140, 440], [1112, 385], [1086, 320], [1072, 268], [1040, 222], [1008, 192]]},
  {name: 'Furggen Ridge', grade: 'TD', from: 3345, pts: [[470, 980], [580, 900], [590, 835], [668, 745], [680, 670], [716, 610], [740, 505], [826, 452], [884, 425], [892, 340], [912, 280], [950, 232], [985, 205], [1008, 192]]},
  {name: 'Zmutt Ridge', grade: 'D', from: 2694, pts: [[1660, 985], [1560, 900], [1486, 824], [1448, 760], [1440, 690], [1408, 600], [1378, 520], [1330, 425], [1270, 380], [1212, 310], [1160, 258], [1100, 214], [1050, 200], [1008, 192]]},
];
const TOP = 4478;
/** Each route has a colour of its own, everywhere it is. */
const HUE = ['#FF5A1F', '#6A35F0', '#0B7BEA'];
const N = 240;

/** `n` points evenly along a line, with the small wander of a real path. */
const walk = (pts: P[], seed: number): P[] => {
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const all = len[len.length - 1];
  return Array.from({length: N}, (_, k) => {
    const d = (k / (N - 1)) * all;
    let i = 1;
    while (i < len.length - 1 && len[i] < d) i++;
    const u = (d - len[i - 1]) / (len[i] - len[i - 1]);
    const w = Math.sin((k / (N - 1)) * Math.PI) ** 0.4;
    const j = (Math.sin(k * 0.55 + seed) * 2.2 + Math.sin(k * 0.21 + seed * 2) * 3) * w;
    return [lerp(pts[i - 1][0], pts[i][0], u) + j, lerp(pts[i - 1][1], pts[i][1], u) + j * 0.3];
  });
};
const PATHS = RIDGES.map((r, i) => walk(r.pts, i + 1));

/** Each route from the side: how high it is at each step, 0 at its foot and 1 at the summit. */
const RISE = RIDGES.map((_, s) => {
  // walls and shoulders: [share of the way, how high by then]
  const shape = [
    [[0, 0], [0.18, 0.1], [0.3, 0.27], [0.4, 0.31], [0.55, 0.58], [0.64, 0.62], [0.8, 0.9], [0.88, 0.92], [1, 1]],
    [[0, 0], [0.12, 0.04], [0.34, 0.12], [0.5, 0.2], [0.58, 0.42], [0.7, 0.5], [0.78, 0.88], [0.9, 0.93], [1, 1]],
    [[0, 0], [0.1, 0.22], [0.26, 0.3], [0.36, 0.26], [0.5, 0.5], [0.62, 0.54], [0.72, 0.74], [0.86, 0.8], [1, 1]],
  ][s];
  return Array.from({length: N}, (_q, k) => {
    const u = k / (N - 1);
    const i = Math.max(1, shape.findIndex((p) => p[0] >= u));
    const h = lerp(shape[i - 1][1], shape[i][1], (u - shape[i - 1][0]) / (shape[i][0] - shape[i - 1][0]));
    const n = Math.floor(k / 5);
    const wander = lerp(rand(n + s * 900), rand(n + 1 + s * 900), (k % 5) / 5) - 0.5;
    return h + wander * 0.055 * Math.sin(Math.PI * u) ** 0.5;
  });
});

const line = (pts: P[]) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
const metres = (v: number) => `${Math.round(v).toLocaleString('en-US')} m`;

/** The window the mountain is seen through, and where the photograph lies in the frame: [scale, photo x, photo y] puts
 * that point of the photograph at the window's middle. */
const WIN = {x: 640, y: 0, w: 1280, h: 760};
const seen = (f: number, dot: P) => {
  const land = ramp(f, 0, 16, ease.arrive);
  const dive = ramp(f, E.zoom, E.start + 6, ease.inOut);
  const back = ramp(f, E.app, E.app + 16, ease.inOut);
  // full frame: the whole mountain. Close: on the climber's heels. In the app: the whole mountain again, small.
  const wide = {s: lerp(1.12, 1, land), x: 960, y: 632};
  const close = {s: 2.5, x: lerp(dot[0] - 40, 900, ramp(f, E.top - 28, E.top - 6, ease.inOut)), y: dot[1] - 40};
  const app = {s: 0.8, x: 1050, y: 560};
  const s = Math.exp(lerp(Math.log(wide.s), Math.log(close.s), dive));
  // the frame never looks over the top edge of the photograph: near it, the climber goes on up and the camera eases off
  const [y, top] = [lerp(wide.y, close.y, dive), H / 2 / s + 2];
  const u = {s, x: lerp(wide.x, close.x, dive), y: (y + top + Math.hypot(y - top, 60 * dive)) / 2};
  const cam = {s: Math.exp(lerp(Math.log(u.s), Math.log(app.s), back)), x: lerp(u.x, app.x, back), y: lerp(u.y, app.y, back)};
  return {cam, back, win: {x: lerp(0, WIN.x, back), y: lerp(0, WIN.y, back), w: lerp(W, WIN.w, back), h: lerp(H, WIN.h, back)}};
};

/** [x, y, width, how far it goes in a frame], on the photograph. */
const CLOUDS: [number, number, number, number][] = [
  [-520, 40, 760, 8.4],
  [760, -90, 620, 6.2],
  [1180, 170, 820, 7.3],
];

/** Every fast stretch is shot with the shutter open: the letters rising, the zoom, the pull back, the line going tight. */
export const Climb: React.FC = () => (
  <Shutter when={[[E.name, E.name + 14], [E.zoom, E.start + 8], [E.app, E.app + 18], [E.route[0] - 9, E.route[0] + 9], [E.route[1] - 9, E.route[1] + 9], [E.tight - 8, E.twang + 8]]}>
    <Mountain />
  </Shutter>
);

const Mountain: React.FC = () => {
  const f = useCurrentFrame();
  const going = ramp(f, E.start, E.top, (t) => 0.15 * t + 0.85 * ease.inOut(t));
  const k = going * (N - 1);
  const k0 = Math.floor(k);
  const at = (p: P[], v: number): P => {
    const i = Math.min(N - 2, Math.floor(v));
    return [lerp(p[i][0], p[i + 1][0], v - i), lerp(p[i][1], p[i + 1][1], v - i)];
  };
  // which ridge: 0, then 1, then 2, sliding from one to the next
  const [r1, r2] = E.route;
  const early = 6; // the hand is already moving when the beat comes
  const pick = f < r1 - early ? 0 : f < r2 - early ? 1 : 2;
  const change = pick === 1 ? r1 : r2;
  const slide = pick === 0 ? 1 : ramp(f, change - early, change + 9, ease.inOut);
  const was = Math.max(0, pick - 1);
  const path = PATHS[pick].map((p, i): P => [lerp(PATHS[was][i][0], p[0], slide), lerp(PATHS[was][i][1], p[1], slide)]);
  const drawn = [...path.slice(0, k0 + 1), at(path, k)];
  // in the app somebody runs a finger down the route and up it again, and the profile follows
  const finger = f < E.app + 14 ? 1 : 0.52 + 0.48 * Math.cos((2 * Math.PI * (f - E.app - 14)) / (E.tight + 2 - E.app - 14));
  const dot = f < E.app + 14 ? at(path, k) : at(path, finger * (N - 1));
  const {cam, back, win} = seen(f, at(PATHS[0], k));
  const px = (x: number) => win.w / 2 + (x - cam.x) * cam.s;
  const py = (y: number) => win.h / 2 + (y - cam.y) * cam.s;
  const layer: React.CSSProperties = {position: 'absolute', left: px(0), top: py(0), width: W * cam.s, height: PH * cam.s, maxWidth: 'none'};
  const from = lerp(RIDGES[was].from, RIDGES[pick].from, slide);

  // the profile, and then the string it pulls into
  const gone = ramp(f, E.tight, E.tight + 14, ease.leave); // everything that is not the line goes
  const pull = ramp(f, E.tight + 4, E.twang, ease.inOut);
  const ring = f < E.twang ? 0 : 26 * Math.exp(-(f - E.twang) / 7) * Math.cos(((f - E.twang) / 3) * Math.PI * 2);
  const grow = ramp(f, E.app + 6, E.app + 26, ease.inOut);
  const side = Array.from({length: N}, (_, i): P => {
    const u = i / (N - 1);
    const h = lerp(RISE[was][i], RISE[pick][i], slide);
    const x = lerp(lerp(70, 1850, u), lerp(-40, W + 40, u), pull);
    return [x, lerp(1030 - h * 215, 540, pull) + ring * Math.sin(Math.PI * u)];
  });
  const upTo = side.slice(0, Math.max(2, Math.round(grow * N)));
  const hue = mix(HUE[was], HUE[pick], slide);
  // the camera is never far behind the hand: over to the list, down to the profile, and back for the line to go tight
  const near = ramp(f, r1 - 10, r1 + 4, ease.inOut);
  const over = ramp(f, r2 - 10, r2 + 6, ease.inOut);
  const home = ramp(f, E.tight - 9, E.tight + 5, ease.inOut);
  const z = lerp(lerp(lerp(1, 1.18, near), 1.24, over), 1, home);
  const [fx, fy] = [lerp(lerp(lerp(960, 814, near), 775, over), 960, home), lerp(lerp(lerp(540, 458, near), 644, over), 540, home)];
  // how steep it is where: easy blue, then yellow, then red
  const STEP = 5;
  const chunks = Array.from({length: Math.ceil((N - 1) / STEP)}, (_, i) => {
    const a = i * STEP;
    const b = Math.min(N - 1, a + STEP);
    const h = (q: number) => lerp(RISE[was][q], RISE[pick][q], slide);
    const steep = clamp01(((h(Math.min(N - 1, b + 5)) - h(Math.max(0, a - 5))) / (Math.min(N - 1, b + 5) - Math.max(0, a - 5))) * N * 0.42);
    return {a, b, ink: steep < 0.5 ? mix('#19B8F0', '#FFC02E', steep * 2) : mix('#FFC02E', '#F0263C', steep * 2 - 1)};
  });
  const sign = ramp(f, E.top - 20, E.top - 6, ease.out);
  const letters: [string, number][] = [['C', 118], ['R', 420], ['U', 1290], ['X', 1548]];
  const marker = ramp(f, E.app + 25, E.app + 33, ease.out) * (1 - ramp(f, E.tight, E.tight + 7, ease.inOut));
  const bar = lerp(was, pick, slide) * 92;
  const tip = side[Math.round(finger * (N - 1))];
  const row = (i: number) => ramp(f, E.app + 10 + i * 3, E.app + 22 + i * 3, ease.out);

  return (
    <AbsoluteFill style={{background: C.paper, overflow: 'hidden'}}>
      <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${960 - fx * z}px, ${540 - fy * z}px) scale(${z})`}}>
      <div style={{position: 'absolute', left: win.x + gone * 1300, top: win.y, width: win.w, height: win.h, overflow: 'hidden'}}>
        <Img src={staticFile('press/photos/peak.jpg')} style={layer} />
        {/* clouds going by behind the mountain, taken from the photograph's own sky */}
        {CLOUDS.map(([x, y, w, v], i) => (
          <div key={i} style={{position: 'absolute', left: px(x + v * f), top: py(y), width: w * cam.s, height: w * 0.72 * cam.s, overflow: 'hidden', mixBlendMode: 'lighten', opacity: ramp(f, 0, 16, ease.inOut), maskImage: 'radial-gradient(closest-side, #000 20%, transparent 100%)'}}>
            <Img src={staticFile('press/photos/peak.jpg')} style={{position: 'absolute', left: -20 * cam.s, top: -330 * (w / 620) * cam.s, width: W * (w / 620) * cam.s, maxWidth: 'none'}} />
          </div>
        ))}
        {f < E.start + 8 && (
          // the name comes up out of the cloud, behind the mountain
          <>
            <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, overflow: 'hidden', maskImage: 'linear-gradient(#000 0 690px, transparent 800px)', transformOrigin: '960px 540px', transform: `translate(${px(960) - 960}px, ${py(632) - 540}px) scale(${cam.s})`}}>
              {letters.map(([c, x], i) => (
                <div key={c} style={{position: 'absolute', left: x, top: 92 + (1 - ramp(f, E.name + [3, 0, 2, 5][i], E.name + [3, 0, 2, 5][i] + 23, ease.out)) * 760, font: `400 660px ${TALL}`, lineHeight: '660px', color: C.cream}}>
                  {c}
                </div>
              ))}
            </div>
          </>
        )}
        {sign > 0 && (
          // how high that is, as tall as it deserves, coming up from behind the ridge
          <div style={{position: 'absolute', left: px(942) - 1200, width: 1200, textAlign: 'right', top: py(122 + (1 - sign) * 190), font: `400 ${130 * cam.s}px ${TALL}`, lineHeight: `${170 * cam.s}px`, color: C.cream, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>
            {metres(lerp(RIDGES[0].from, TOP, going))}
          </div>
        )}
        <Img src={staticFile('press/photos/peak-cut.webp')} style={layer} />
        <svg width={win.w} height={win.h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <g transform={`translate(${px(0)} ${py(0)}) scale(${cam.s})`}>
            {back > 0.5 &&
              PATHS.map((q, i) => {
                const on = ramp(f, E.app + 10 + i * 3, E.app + 24 + i * 3, ease.inOut);
                return on > 0 && <path key={i} d={line(q.slice(0, Math.max(2, Math.round(on * N))))} fill="none" stroke={C.cream} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />;
              })}
            {f >= E.start && (
              <>
                <path d={line(drawn)} fill="none" stroke={hue} strokeWidth={lerp(9, 14, back) / cam.s ** 0.6} strokeLinecap="round" strokeLinejoin="round" />
                <circle cx={dot[0]} cy={dot[1]} r={15 / cam.s ** 0.6} fill={C.cream} stroke={hue} strokeWidth={8 / cam.s ** 0.6} />
              </>
            )}
          </g>
        </svg>
        {f >= E.start && sign < 1 && (
          <div style={{position: 'absolute', left: px(dot[0]) + 62, top: py(dot[1]) - 58, font: `700 108px ${APP}`, lineHeight: '108px', letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', color: C.cream, textShadow: '0 0 36px rgba(30,18,10,0.7), 0 0 10px rgba(30,18,10,0.45)', whiteSpace: 'nowrap', clipPath: `inset(-20% ${sign * 110}% -20% -5%)`}}>
            {metres(lerp(RIDGES[0].from, TOP, going))}
          </div>
        )}
        {marker > 0 && (
          // what the finger is on
          <div style={{position: 'absolute', left: px(dot[0]) + 26, top: py(dot[1]) - 34, height: 66, overflow: 'hidden', borderRadius: 4, background: hue, clipPath: `inset(0 ${(1 - marker) * 100}% 0 0)`, padding: '0 16px', font: `700 46px ${APP}`, lineHeight: '66px', letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', color: '#FFFFFF', whiteSpace: 'nowrap'}}>
            {metres(lerp(from, TOP, clamp01(lerp(RISE[was][Math.round(finger * (N - 1))], RISE[pick][Math.round(finger * (N - 1))], slide))))}
          </div>
        )}
      </div>

      {f < E.start && <AbsoluteFill style={{background: 'linear-gradient(rgba(12,20,44,0) 58%, rgba(12,20,44,0.72) 92%)', transform: `translateY(${(1 - ramp(f, -1, 11, ease.inOut)) * 470}px)`, opacity: 1 - ramp(f, E.zoom, E.start, ease.inOut)}} />}
      <Said f={f} center lines={['I made a climbing app.']} from={2} to={E.zoom + 6} y={822} size={194} weight={800} color={C.cream} />

      {back > 0 && (
        <>
          <div style={{position: 'absolute', left: -gone * 900, top: 0, width: WIN.x, height: WIN.h}}>
            <div style={{position: 'absolute', left: 44, top: 26, overflow: 'hidden', height: 112}}>
              <div style={{font: `400 108px ${TALL}`, lineHeight: '112px', color: C.ink, transform: `translateY(${(1 - row(0)) * 114}px)`}}>CRUX</div>
            </div>
            <Cards row={row} f={f} />
            {/* one block of colour goes from route to route; what is written there turns light where it is */}
            <div style={{position: 'absolute', left: 0, top: CARD.y + lerp(was, pick, slide) * CARD.step, width: WIN.x, height: CARD.h * row(2), overflow: 'hidden', background: hue}}>
              <div style={{position: 'absolute', left: 0, top: -CARD.y - lerp(was, pick, slide) * CARD.step, width: WIN.x, height: WIN.h}}>
                <Cards row={row} f={f} light />
              </div>
            </div>
          </div>
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            {gone < 1 &&
              chunks.map(({a, b, ink}) => b < upTo.length + STEP && <path key={a} d={`${line(side.slice(a, b + 1))}L${side[b][0] + 0.7} 1100L${side[a][0]} 1100Z`} fill={ink} transform={`translate(0 ${gone * 620 + (1 - ramp(f, E.app + 6 + (a / N) * 18, E.app + 18 + (a / N) * 18, ease.out)) * 330})`} />)}
            {pull > 0 || grow < 1 ? null : <path d={`M${tip[0]} ${tip[1]}V1100`} stroke={C.ink} strokeWidth={6 * marker} />}
            {grow > 0.01 && <path d={line(upTo)} fill="none" stroke={mix(C.ink, C.bronze, pull)} strokeWidth={lerp(9, 46, clamp01((pull - 0.4) / 0.6))} strokeLinejoin="round" strokeLinecap="round" />}
            {grow > 0.98 && f < E.tight + 7 && <circle cx={tip[0]} cy={tip[1]} r={17 * marker} fill={C.cream} stroke={C.ink} strokeWidth={8 * marker} />}
          </svg>
          <div style={{position: 'absolute', left: 44 - gone * 900, top: 778, height: 130, overflow: 'hidden', color: C.ink, whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', gap: 18}}>
            <span style={{font: `400 122px ${TALL}`, lineHeight: '130px', fontVariantNumeric: 'tabular-nums', transform: `translateY(${(1 - row(5)) * 134}px)`}}>{metres(TOP - from)}</span>
            <span style={{font: `600 46px ${APP}`, letterSpacing: '-0.02em', transform: `translateY(${(1 - row(6)) * 134}px)`}}>to climb</span>
          </div>
        </>
      )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const mix = (a: string, b: string, t: number) => {
  const n = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [p, q] = [n(a), n(b)];
  return `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], t))).join(',')})`;
};

const CARD = {y: 156, h: 190, step: 201};

/** The three ways up: its own line, its name, where it starts and how hard it is. */
const Cards: React.FC<{f: number; row: (i: number) => number; light?: boolean}> = ({f, row, light}) => (
  <>
    {RIDGES.map((r, i) => {
      const [x0, x1] = [Math.min(...r.pts.map((q) => q[0])), Math.max(...r.pts.map((q) => q[0]))];
      const k = 138 / 830;
      const hit = i === 0 ? 0 : sp(f, E.route[i - 1] - 2, {damping: 11, stiffness: 240, mass: 0.6});
      return (
        <div key={r.name} style={{position: 'absolute', left: 0, top: CARD.y + i * CARD.step, width: WIN.x, height: CARD.h, overflow: 'hidden', color: light ? '#FFFFFF' : C.ink}}>
          <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - row(2 + i)) * 200}px)`}}>
            <svg width={150} height={CARD.h} style={{position: 'absolute', left: 38, top: 0, overflow: 'visible'}}>
              <path d={line(PATHS[i].filter((_, q) => q % 6 === 0 || q === N - 1).map(([x, y]): P => [70 + (x - (x0 + x1) / 2) * k, 26 + (y - 192) * k]))} fill="none" stroke={light ? '#FFFFFF' : HUE[i]} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{position: 'absolute', left: 206, top: 42, font: `700 56px ${APP}`, lineHeight: '60px', letterSpacing: '-0.035em'}}>{r.name.replace(' Ridge', '')}</div>
            <div style={{position: 'absolute', left: 208, top: 106, font: `500 36px ${APP}`, lineHeight: '42px', letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums'}}>from {metres(r.from)}</div>
            <div style={{position: 'absolute', right: 40, top: 0, font: `400 116px ${TALL}`, lineHeight: `${CARD.h}px`, transform: `scale(${1 + 0.12 * (light ? hit * (1 - ramp(f, E.route[Math.max(0, i - 1)] + 5, E.route[Math.max(0, i - 1)] + 13)) : 0)})`}}>{r.grade}</div>
          </div>
        </div>
      );
    })}
  </>
);
