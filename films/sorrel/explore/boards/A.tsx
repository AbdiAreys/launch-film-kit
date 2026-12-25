import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {App, Count, Icon, Meter, Paint, Pointer, Txt, useSkin} from '../../../../src/engine/app/core';
import {Toggle} from '../../../../src/engine/app/parts';
import {keyed, land, part, skinOf, tap, tint, travel} from '../../../../src/engine/app/skin';
import {Facing} from '../../../../src/engine/Doors';
import {corners, facing, laid, type Quad} from '../../../../src/engine/doors-math.ts';
import {filmFonts} from '../../../../src/engine/fonts';
import type {Look} from '../../../../src/engine/look';
import {ease, lerp, ramp} from '../../../../src/engine/motion';
import {fill, usePictures} from '../../../../src/engine/picture';
import fonts from '../../fonts.json';

// Direction A — Before Seven (In place, docs/tastes/in-place.md):
// A dark timber shop window at 03:10. Its three shelves of loaves light unevenly one after another, then the open bay
// swings square to face us so the three shelves become Sorrel's three oven rows beside your household's week.

const F = filmFonts('sorrel', fonts);
const photo = (n: string) => staticFile(`sorrel/photos/${n}`);

export const LOOK: Look = {
  grounds: ['#0C0F15', '#EDE6D8'],
  surface: '#131822',
  ink: '#F3EDE2',
  soft: '#9AA3B5',
  accent: '#F2A03D',
  line: '#262E3E',
  rule: 1.5,
  corner: 10,
  voice: F.voice,
  detail: F.detail,
  weight: 500,
  size: 48,
};
const SKIN = skinOf(LOOK);

/** Open bay of window.jpg (x 0.25-0.68, y 0.02-0.97) mapped onto 1920x1080 cover framing. */
const BAY: Quad = [[480, 10], [1306, 26], [1292, 1054], [486, 1068]];
/** Vertical splits of the three shelves in 1920x1080 app space, aligned to window.jpg shelf edges (0.33, 0.62, 0.93). */
const SHELVES = [
  {y: 0, h: 324, order: 1},
  {y: 324, h: 372, order: 0},
  {y: 696, h: 384, order: 2},
] as const;

const onBay = facing(corners({x: 0, y: 0, w: 1920, h: 1080}), BAY);

type DayCell = {readonly d: string; readonly n: number; readonly thu?: boolean};
const DAYS: readonly DayCell[] = [
  {d: 'M', n: 2},
  {d: 'T', n: 2},
  {d: 'W', n: 2},
  {d: 'T', n: 6, thu: true},
  {d: 'F', n: 1},
  {d: 'S', n: 3},
  {d: 'S', n: 3},
];

const HOUSEHOLD = [
  {icon: 'home', name: 'Nadia & Sam', note: 'Home · Mon–Sun', fixed: 1},
  {icon: 'map-pin', name: 'Tariq', note: 'Moved out · Leeds', fixed: 0},
  {icon: 'users', name: 'Thursday supper', note: '+4 guests · 06:30', fixed: -1},
] as const;

type OvenRow = {
  readonly id: string;
  readonly time: string;
  readonly loaf: string;
  readonly quietLoaf: string;
  readonly detail: string;
  readonly quietDetail: string;
  readonly used: number;
  readonly cap: number;
  readonly pic: string;
  readonly alt: string;
};

const OVENS: readonly OvenRow[] = [
  {
    id: 'Oven 1',
    time: '02:40 · 240 °C',
    loaf: 'Country Miche',
    quietLoaf: 'Country Miche',
    detail: 'Half loaf · 450 g · Mon–Wed',
    quietDetail: 'Half loaf · 450 g · Mon–Wed',
    used: 18,
    cap: 22,
    pic: 'crumb.jpg',
    alt: 'crumb.jpg',
  },
  {
    id: 'Oven 2',
    time: '03:10 · 235 °C',
    loaf: 'Sesame Boule + Bâtard',
    quietLoaf: 'Country Miche',
    detail: '1.6 kg · Bike 07 · 06:30',
    quietDetail: '450 g · Bike 07 · 06:15',
    used: 18,
    cap: 22,
    pic: 'rack.jpg',
    alt: 'floured.jpg',
  },
  {
    id: 'Oven 3',
    time: '03:45 · 225 °C',
    loaf: 'Dark Seeded Rye',
    quietLoaf: 'Dark Seeded Rye',
    detail: 'Small loaf · 400 g · Fri',
    quietDetail: 'Small loaf · 400 g · Fri',
    used: 14,
    cap: 22,
    pic: 'peel.jpg',
    alt: 'peel.jpg',
  },
];

/** Frame timeline for A-move (120 frames = 4 s): moving on frame 0, bay swings by frame 45, press at 66, still moving at 119. */
const E = {
  shelves: [-4, 6, 15],
  turn: 22,
  square: 50,
  pointerIn: 48,
  press: 66,
  settled: 84,
  drift: 90,
} as const;
export const frames = 120;

// ---------------------------------------------------------------- the shop window at 03:10
const WindowPlace: React.FC<{f: number; lit: readonly [number, number, number]}> = ({f, lit}) => {
  const pics = usePictures([photo('window.jpg')]);
  const k = useSkin();
  const titleIn = land(f, 2, 18, 2);
  const subIn = land(f, 8, 22, 2);
  return (
    <>
      {pics && (
        <Paint
          draw={(g) => {
            const [win] = pics;
            fill(g, win, 0, 0, 1920, 1080, 0.5, 0.5, 1);
            // Darken unlit shelves inside the bay so the three shelves wake unevenly one after another
            SHELVES.forEach((s, i) => {
              const v = lit[i];
              const quad = corners({x: 0, y: s.y, w: 1920, h: s.h}).map((c) => laid(onBay, c));
              g.save();
              g.beginPath();
              quad.forEach((pt, idx) => (idx ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1])));
              g.closePath();
              if (v < 0.99) {
                g.fillStyle = `rgba(8, 10, 16, ${(0.74 * (1 - v)).toFixed(3)})`;
                g.fill();
              }
              if (v > 0.01) {
                g.globalCompositeOperation = 'lighter';
                g.fillStyle = `rgba(242, 160, 61, ${(0.22 * v).toFixed(3)})`;
                g.fill();
              }
              g.restore();
            });
          }}
        />
      )}
      {/* Words stand squarely on the dark timber glazing bars at the left of the shop window */}
      <div style={{position: 'absolute', left: 68, top: 418, width: 374, overflow: 'hidden'}}>
        <div style={{transform: `translateY(${lerp(42, 0, titleIn)}px)`, opacity: titleIn}}>
          <Txt x={0} y={84} s={84} w={500} track={-0.025} c={k.ink}>Before</Txt>
          <Txt x={0} y={170} s={84} w={500} track={-0.025} c={k.accent}>seven.</Txt>
        </div>
      </div>
      <div style={{position: 'absolute', left: 68, top: 616, width: 374, height: 2, background: tint(k.ink, 0.24 * subIn)}} />
      <Txt x={68} y={662} s={26} kind="detail" w={400} c={k.soft} o={subIn}>03:10 · Four ovens</Txt>
      <Txt x={68} y={700} s={26} kind="detail" w={400} c={k.soft} o={subIn}>Eleven bicycles</Txt>
    </>
  );
};

// ---------------------------------------------------------------- the dark-mode app (three shelves -> three oven rows)
const Screen: React.FC<{f: number; showPointer?: boolean}> = ({f, showPointer = true}) => {
  const k = useSkin();
  const guests = land(f, E.press, E.press + 10, 3);
  const click = tap(f, E.press);
  const homeCount = keyed(f, [[E.press, 2], [E.press + 12, 6]]);
  const oven2Load = keyed(f, [[E.press + 2, 18], [E.press + 16, 22]]);
  const loafSwap = ramp(f, E.press + 3, E.press + 17, ease.inOut);
  const [px, py] = travel(f, [
    [E.pointerIn, 780, 740],
    [E.press - 2, 514, 650],
    [E.press + 10, 514, 650],
    [E.drift + 24, 1080, 500],
  ]);

  return (
    <div style={{position: 'absolute', inset: 0, width: 1920, height: 1080, background: k.ground}}>
      {/* Left column: Household week at 42 Alder Rd */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 588, height: 1080, borderRight: `1.5px solid ${k.line}`}}>
        <Txt x={56} y={78} s={26} kind="detail" w={400} c={k.soft}>42 Alder Rd</Txt>
        <Txt x={532} y={78} s={26} kind="detail" w={500} a="r" c={guests > 0.5 ? k.accent : k.soft}>Bike 07 · 06:30</Txt>

        <Count x={52} y={240} s={152} w={500} v={Math.round(homeCount)} c={k.ink} />
        <Txt x={182} y={196} s={34} w={500} c={k.ink}>home Thursday</Txt>
        <Txt x={182} y={238} s={26} kind="detail" w={400} c={k.soft}>
          {`${Math.round(lerp(450, 1600, guests)).toLocaleString('en-US')} g scheduled`}
        </Txt>

        {/* 7-day strip */}
        {DAYS.map((day, i) => {
          const x = 56 + i * 69;
          const active = Boolean(day.thu);
          const val = active ? Math.round(homeCount) : day.n;
          const litAmt = active ? guests : 0;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: 288,
                width: 60,
                height: 86,
                borderRadius: LOOK.corner,
                background: litAmt > 0.05 ? `color-mix(in oklab, ${k.accent} ${Math.round(litAmt * 22)}%, ${k.panel})` : k.panel,
                boxShadow: `inset 0 0 0 1.5px ${litAmt > 0.05 ? `color-mix(in oklab, ${k.accent} ${Math.round(litAmt * 90)}%, ${k.line})` : k.line}`,
              }}
            >
              <Txt x={30} y={34} s={24} kind="detail" w={400} a="c" c={litAmt > 0.5 ? k.accent : k.soft}>{day.d}</Txt>
              <Txt x={30} y={68} s={28} w={500} a="c" c={litAmt > 0.5 ? k.ink : k.soft}>{String(val)}</Txt>
            </div>
          );
        })}

        {/* Household members and Thursday toggle */}
        {HOUSEHOLD.map((row, i) => {
          const top = 422 + i * 96;
          const v = row.fixed < 0 ? guests : row.fixed;
          const isTarget = row.fixed < 0;
          return (
            <div
              key={row.name}
              style={{
                position: 'absolute',
                left: 56,
                top,
                width: 476,
                height: 96,
                borderTop: `1.5px solid ${k.line}`,
                transform: isTarget ? `scale(${1 - 0.015 * click})` : undefined,
              }}
            >
              <Icon n={row.icon} s={28} c={v > 0.5 ? k.accent : k.dim} x={0} y={32} />
              <Txt x={44} y={46} s={28} w={500} c={v > 0.5 ? k.ink : k.soft}>{row.name}</Txt>
              <Txt x={44} y={78} s={24} kind="detail" w={400} c={k.soft}>{row.note}</Txt>
              <Toggle x={410} y={29} s={36} p={v} />
            </div>
          );
        })}

        {/* Footer facts */}
        <div style={{position: 'absolute', left: 56, top: 758, width: 476, height: 1.5, background: k.line}} />
        <Txt x={56} y={818} s={26} kind="detail" w={400} c={k.soft}>Cutoff 22:00 · 4 ovens</Txt>
        <Txt x={56} y={864} s={28} w={500} c={k.ink}>Left on doorstep before 07:00</Txt>
        <Txt x={56} y={914} s={26} kind="detail" w={400} c={k.accent}>No order needed · week set once</Txt>
        <Txt x={56} y={1026} s={36} w={500} track={-0.02} c={k.ink}>Sorrel</Txt>
      </div>

      {/* Right two-thirds: Three full-bleed horizontal oven rows aligned to window.jpg's three shelves */}
      {OVENS.map((oven, i) => {
        const s = SHELVES[i];
        const isTwo = i === 1;
        const load = isTwo ? oven2Load : oven.used;
        const active = isTwo ? guests : 0;
        const photoW = 540;
        const colW = 676;
        return (
          <div
            key={oven.id}
            style={{
              position: 'absolute',
              left: 588,
              top: s.y,
              width: 1332,
              height: s.h,
              borderBottom: i < 2 ? `1.5px solid ${k.line}` : undefined,
              background: active > 0.05 ? `color-mix(in oklab, ${k.raised} ${Math.round(active * 100)}%, ${k.ground})` : k.ground,
              overflow: 'hidden',
            }}
          >
            {/* Accent edge bar on active Oven 2 */}
            {active > 0.01 && <div style={{position: 'absolute', left: 0, top: 0, width: 5, height: s.h, background: k.accent, opacity: active}} />}

            {/* Real loaf photograph cropped full-bleed to shelf edges */}
            <div style={{position: 'absolute', left: 0, top: 0, width: photoW, height: s.h, overflow: 'hidden'}}>
              <Img
                src={photo(oven.pic)}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: photoW,
                  height: s.h,
                  objectFit: 'cover',
                  transform: isTwo ? `translateX(${-photoW * loafSwap}px)` : undefined,
                }}
              />
              {isTwo && loafSwap > 0.01 && (
                <Img
                  src={photo(oven.alt)}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: photoW,
                    height: s.h,
                    objectFit: 'cover',
                    transform: `translateX(${photoW * (1 - loafSwap)}px)`,
                  }}
                />
              )}
            </div>

            {/* Oven schedule details beside the photograph */}
            <div style={{position: 'absolute', left: photoW + 48, top: 0, width: colW, height: s.h}}>
              <Txt x={0} y={64} s={26} kind="detail" w={500} c={active > 0.5 ? k.accent : k.soft}>{oven.id}</Txt>
              <Txt x={colW} y={64} s={26} kind="detail" w={400} a="r" c={k.soft}>{oven.time}</Txt>

              {isTwo ? (
                <div style={{position: 'absolute', left: 0, top: 108, width: colW, height: 64, overflow: 'hidden'}}>
                  <div style={{transform: `translateY(${-64 * loafSwap}px)`}}>
                    <Txt x={0} y={48} s={46} w={500} track={-0.02} c={k.ink}>{oven.quietLoaf}</Txt>
                    <Txt x={0} y={112} s={46} w={500} track={-0.02} c={k.ink}>{oven.loaf}</Txt>
                  </div>
                </div>
              ) : (
                <Txt x={0} y={156} s={46} w={500} track={-0.02} c={k.ink}>{oven.loaf}</Txt>
              )}

              {isTwo ? (
                <div style={{position: 'absolute', left: 0, top: 184, width: colW, height: 40, overflow: 'hidden'}}>
                  <div style={{transform: `translateY(${-40 * loafSwap}px)`}}>
                    <Txt x={0} y={30} s={26} kind="detail" w={400} c={k.soft}>{oven.quietDetail}</Txt>
                    <Txt x={0} y={70} s={26} kind="detail" w={400} c={k.ink}>{oven.detail}</Txt>
                  </div>
                </div>
              ) : (
                <Txt x={0} y={214} s={26} kind="detail" w={400} c={k.soft}>{oven.detail}</Txt>
              )}

              <Meter x={0} y={s.h - 68} w={410} h={10} p={load / oven.cap} c={active > 0.5 ? k.accent : tint(k.ink, 0.42)} />
              <Txt x={colW} y={s.h - 54} s={26} kind="detail" w={400} a="r" c={active > 0.5 ? k.accent : k.soft}>
                {`${Math.round(load)} / ${oven.cap} loaves`}
              </Txt>
            </div>
          </div>
        );
      })}

      {showPointer && (
        <Pointer
          x={px}
          y={py}
          s={48}
          down={click}
          o={part(f, E.pointerIn, E.pointerIn + 6)}
        />
      )}
    </div>
  );
};

// ---------------------------------------------------------------- the three boards
/** Key picture: the timber bakery window at 03:10, three shelves glowing unevenly, words standing on the left glazing bar. */
export const Key: React.FC = () => (
  <AbsoluteFill style={{background: LOOK.grounds[0], overflow: 'hidden'}}>
    <App skin={SKIN}>
      <WindowPlace f={24} lit={[0.88, 1, 0.72]} />
    </App>
  </AbsoluteFill>
);

/** Product at work: full dark-mode weekly household + three-oven bake board after Thursday's +4 guests toggle is pressed. */
export const Use: React.FC = () => (
  <AbsoluteFill style={{background: LOOK.grounds[0], overflow: 'hidden'}}>
    <App skin={SKIN}>
      <Screen f={E.settled + 2} showPointer />
    </App>
  </AbsoluteFill>
);

/** Move (120 f): shelves light unevenly from frame 0, bay swings square by frame 45 into the three oven rows, pointer presses +4 guests at 66, camera eases into Oven 2's boule through frame 119. */
export const Move: React.FC = () => {
  const f = useCurrentFrame();
  const lit: readonly [number, number, number] = [
    land(f, E.shelves[1], E.shelves[1] + 14, 2),
    land(f, E.shelves[0], E.shelves[0] + 14, 2),
    land(f, E.shelves[2], E.shelves[2] + 14, 2),
  ];
  const p = ramp(f, E.turn, E.square, ease.inOut);
  const revealed = SHELVES.map((s) => ({
    s,
    t: land(p, 0.08 + s.order * 0.14, 0.42 + s.order * 0.14, 2),
  })).filter(({t}) => t > 0);
  const approach = 1 + 0.05 * ramp(f, 0, E.square, ease.sway) * (1 - p);
  const finishZoom = 1 + 0.07 * ramp(f, E.drift, frames + 8, ease.sway);

  return (
    <AbsoluteFill style={{background: LOOK.grounds[0], overflow: 'hidden'}}>
      <App skin={SKIN}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `scale(${(approach * finishZoom).toFixed(5)})`,
            transformOrigin: p < 0.9 ? '890px 540px' : '920px 510px',
          }}
        >
          <Facing quad={BAY} p={p} picture={<WindowPlace f={f} lit={lit} />}>
            {revealed.length > 0 && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  clipPath: `path('${revealed.map(({s, t}) => `M0 ${s.y}h${Math.round(1920 * t)}v${s.h}h${-Math.round(1920 * t)}z`).join('')}')`,
                }}
              >
                <Screen f={f} />
              </div>
            )}
          </Facing>
        </div>
      </App>
    </AbsoluteFill>
  );
};
