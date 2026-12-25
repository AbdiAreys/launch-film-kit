import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {App, Icon, Meter, Paint, Pointer, Txt, useSkin} from '../../src/engine/app/core';
import {Toggle} from '../../src/engine/app/parts';
import {land, part, tap, tint, travel} from '../../src/engine/app/skin';
import {Facing} from '../../src/engine/Doors';
import {corners, css, facing, into, laid} from '../../src/engine/doors-math.ts';
import {ease, lerp, ramp} from '../../src/engine/motion';
import {fill, usePictures} from '../../src/engine/picture';
import {Line} from '../../src/engine/type';
import {
  ADDRESS,
  BAY,
  DARK_SKIN,
  DAYS,
  GUEST_STEPS,
  HOUSEHOLD,
  LIGHT_SKIN,
  LINE,
  LOOK,
  NAME,
  OVEN2_PHOTO_BOX,
  OVENS,
  photo,
  say,
  SHELF_LINE_QUAD,
  SHELVES,
  TABLE_QUAD,
  WALL_QUAD,
} from './product';
import {T} from './timing';

// One continuous place, one camera, 600 frames (20.0 s at 30 fps):
// window (0..105) -> week (105..255) -> boule (255..330) -> lantern (330..390) -> morning (390..480) -> close (480..600).

const ALL_PHOTOS = [
  photo('window.jpg'),
  photo('floured.jpg'),
  photo('lantern.jpg'),
  photo('crate.jpg'),
  photo('loaf.jpg'),
] as const;

const WINDOW_WORDS = ['Baked', 'while', 'you', 'sleep.'] as const;

const onBay = facing(corners({x: 0, y: 0, w: 1920, h: 1080}), BAY);
const onShelfEdge = css(facing(corners({x: 0, y: 0, w: 1320, h: 150}), SHELF_LINE_QUAD));
const onTable = css(facing(corners({x: 0, y: 0, w: 540, h: 210}), TABLE_QUAD));
const onWall = css(facing(corners({x: 0, y: 0, w: 940, h: 176}), WALL_QUAD));

/** Absolute film frame of every named event in timing.ts. */
const F_WIN = T.window.from;
const F_WEEK = T.week.from;
const F_BOULE = T.boule.from;
const F_LANTERN = T.lantern.from;
const F_MORN = T.morning.from;
const F_CLOSE = T.close.from;

const EV = {
  shelf0: F_WIN + T.window.events.shelf[0],
  shelf1: F_WIN + T.window.events.shelf[1],
  shelf2: F_WIN + T.window.events.shelf[2],
  winSay: F_WIN + T.window.events.say,
  swing: F_WIN + T.window.events.swing,
  settle: F_WIN + T.window.events.settle,
  focus: F_WEEK + T.week.events.focus,
  press: F_WEEK + T.week.events.press,
  swap: F_WEEK + T.week.events.swap,
  who: F_WEEK + T.week.events.who,
  bike: F_WEEK + T.week.events.bike,
  dive: F_WEEK + T.week.events.dive,
  bouleSay: F_BOULE + T.boule.events.say,
  ride: F_BOULE + T.boule.events.ride,
  lanternSay: F_LANTERN + T.lantern.events.say,
  daybreak: F_LANTERN + T.lantern.events.daybreak,
  dawn: F_MORN + T.morning.events.dawn,
  mornSay: F_MORN + T.morning.events.say,
  mornDive: F_MORN + T.morning.events.dive,
  lid: F_MORN + T.morning.events.lid,
  open: F_CLOSE + T.close.events.open,
  mark: F_CLOSE + T.close.events.mark,
  closeShelf0: F_CLOSE + T.close.events.shelf[0],
  closeShelf1: F_CLOSE + T.close.events.shelf[1],
  closeShelf2: F_CLOSE + T.close.events.shelf[2],
  name: F_CLOSE + T.close.events.name,
  line: F_CLOSE + T.close.events.line,
  address: F_CLOSE + T.close.events.address,
  end: T.close.to,
} as const;

/** Stretches with fast camera/surface travel that use an open shutter. */
export const FAST: readonly (readonly [number, number])[] = [
  [EV.swing, EV.settle + 14],
  [EV.dive, F_BOULE - 1],
  [EV.ride, F_LANTERN - 1],
  [EV.dawn - 6, EV.dawn + 16],
  [EV.mornDive, EV.open - 1],
];

// ---------------------------------------------------------------- Chapter 1: 03:10 timber shop window
const WindowPlace: React.FC<{f: number; img: HTMLImageElement}> = ({f, img}) => {
  const k = useSkin();
  const lit: readonly number[] = [
    land(f, EV.shelf1, EV.shelf1 + 10, 2),
    land(f, EV.shelf0 - 5, EV.shelf0 + 8, 2),
    land(f, EV.shelf2, EV.shelf2 + 10, 2),
  ];

  return (
    <>
      <Paint
        draw={(g) => {
          fill(g, img, 0, 0, 1920, 1080, 0.5, 0.5, 1);
          SHELVES.forEach((s, i) => {
            const v = lit[i] ?? 1;
            const quad = corners({x: 0, y: s.y, w: 1920, h: s.h}).map((c) => laid(onBay, c));
            g.save();
            g.beginPath();
            quad.forEach((pt, idx) => (idx ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1])));
            g.closePath();
            if (v < 0.99) {
              g.fillStyle = `rgba(8, 10, 16, ${(0.76 * (1 - v)).toFixed(3)})`;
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
      {/* Evenly spaced words measured by useWidths, standing on the top shelf's front edge in its perspective */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1320,
          height: 150,
          transformOrigin: '0 0',
          transform: onShelfEdge,
          overflow: 'hidden',
        }}
      >
        <div style={{position: 'absolute', left: 20, top: 138, width: 1280, height: 10, background: '#090B10', opacity: 0.86}} />
        <Line
          words={WINDOW_WORDS}
          at={EV.winSay}
          stagger={3}
          style={say(108, {weight: 500, tracking: -0.02, space: 0.04, color: k.ink})}
          x={660}
          y={114}
          align="center"
          enter={{how: 'mask', frames: 10}}
          colors={[undefined, undefined, undefined, k.accent]}
        />
      </div>
    </>
  );
};

// ---------------------------------------------------------------- Chapter 2: Dark-mode app (shelves -> three oven rows + household week)
const AppScreen: React.FC<{f: number; leftSlide: number}> = ({f, leftSlide}) => {
  const k = useSkin();
  const guests = land(f, EV.press, EV.press + 10, 3);
  const click = tap(f, EV.press);
  // 2 -> 6 in four discrete steps, 4 frames apart: each step lights a Thursday mark and adds one loaf to Oven 2
  const stepIdx = f < EV.press + 2 ? 0 : Math.min(GUEST_STEPS.length - 1, 1 + Math.floor((f - (EV.press + 2)) / 4));
  const step = GUEST_STEPS[stepIdx] ?? GUEST_STEPS[0];
  const loafSwap = ramp(f, EV.swap, EV.swap + 14, ease.inOut);
  const whoIn = ramp(f, EV.who, EV.who + 10, ease.out);
  const bikeIn = ramp(f, EV.bike, EV.bike + 10, ease.out);

  const [px, py] = travel(f, [
    [EV.focus + 10, 860, 790],
    [EV.press - 2, 502, 702],
    [EV.press + 12, 502, 702],
    [EV.dive - 6, 980, 1140],
  ]);
  const pointerVis = part(f, EV.focus + 10, EV.focus + 16) * (1 - part(f, EV.dive - 10, EV.dive));

  const leftW = Math.round(588 * leftSlide);
  const rowsX = leftW;
  const rowsW = 1920 - leftW;
  const photoW = 540;
  const colW = Math.max(460, rowsW - photoW - 116);

  return (
    <div style={{position: 'absolute', inset: 0, width: 1920, height: 1080, background: k.ground}}>
      {/* Left column: Household week */}
      {leftW > 2 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: leftW,
            height: 1080,
            borderRight: `1.5px solid ${k.line}`,
            overflow: 'hidden',
            background: k.ground,
          }}
        >
          <div style={{position: 'absolute', left: leftW - 588, top: 0, width: 588, height: 1080}}>
            <Txt x={56} y={78} s={26} kind="detail" w={400} c={k.soft}>42 Alder Rd</Txt>
            <Txt x={532} y={78} s={26} kind="detail" w={500} a="r" c={guests > 0.5 ? k.accent : k.soft}>Bike 07 · 06:30</Txt>

            <Txt x={52} y={248} s={156} w={500} c={k.ink} style={{fontVariantNumeric: 'tabular-nums'}}>{String(step.people)}</Txt>
            <Txt x={184} y={202} s={36} w={500} c={k.ink}>home Thursday</Txt>
            <Txt x={184} y={244} s={26} kind="detail" w={400} c={k.soft}>
              {`${step.grams.toLocaleString('en-US')} g scheduled`}
            </Txt>

            {/* 7-day strip: Thursday's four guest marks light up one per step (2 -> 6) */}
            {DAYS.map((day, i) => {
              const x = 56 + i * 69;
              const isThu = Boolean(day.thu);
              const val = isThu ? step.people : day.n;
              const litAmt = isThu ? guests : 0;
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: x,
                    top: 296,
                    width: 60,
                    height: 102,
                    borderRadius: LOOK.corner,
                    background: litAmt > 0.05 ? `color-mix(in oklab, ${k.accent} ${Math.round(litAmt * 22)}%, ${k.panel})` : k.panel,
                    boxShadow: `inset 0 0 0 1.5px ${litAmt > 0.05 ? `color-mix(in oklab, ${k.accent} ${Math.round(litAmt * 90)}%, ${k.line})` : k.line}`,
                  }}
                >
                  <Txt x={30} y={34} s={24} kind="detail" w={400} a="c" c={litAmt > 0.5 ? k.accent : k.soft}>{day.d}</Txt>
                  <Txt x={30} y={70} s={28} w={500} a="c" c={litAmt > 0.5 ? k.ink : k.soft}>{String(val)}</Txt>
                  {isThu && (
                    <div style={{position: 'absolute', left: 8, top: 84, width: 44, height: 6, display: 'flex', gap: 4}}>
                      {[0, 1, 2, 3].map((m) => (
                        <div key={m} style={{flex: 1, height: 6, background: m < step.marks ? k.accent : k.line}} />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Three household rows */}
            {HOUSEHOLD.map((row, i) => {
              const top = 448 + i * 102;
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
                    height: 102,
                    borderTop: `1.5px solid ${k.line}`,
                    transform: isTarget ? `scale(${1 - 0.015 * click})` : undefined,
                  }}
                >
                  <Icon n={row.icon} s={28} c={v > 0.5 ? k.accent : k.dim} x={0} y={35} />
                  <Txt x={44} y={48} s={28} w={500} c={v > 0.5 ? k.ink : k.soft}>{row.name}</Txt>
                  <Txt x={44} y={82} s={24} kind="detail" w={400} c={k.soft}>{row.note}</Txt>
                  <Toggle x={410} y={32} s={36} p={v} />
                </div>
              );
            })}

            <div style={{position: 'absolute', left: 56, top: 754, width: 476, height: 1.5, background: k.line}} />
            <Txt x={56} y={996} s={36} w={500} track={-0.02} c={k.ink}>{NAME}</Txt>
          </div>
        </div>
      )}

      {/* Three horizontal oven rows aligned directly to window.jpg's three shelves */}
      {OVENS.map((oven, i) => {
        const s = SHELVES[i] ?? SHELVES[0];
        const isTwo = i === 1;
        const load = isTwo ? step.load : oven.used;
        const active = isTwo ? guests : 0;
        return (
          <div
            key={oven.id}
            style={{
              position: 'absolute',
              left: rowsX,
              top: s.y,
              width: rowsW,
              height: s.h,
              borderBottom: i < 2 ? `1.5px solid ${k.line}` : undefined,
              background: active > 0.05 ? `color-mix(in oklab, ${k.raised} ${Math.round(active * 100)}%, ${k.ground})` : k.ground,
              overflow: 'hidden',
            }}
          >
            {active > 0.01 && <div style={{position: 'absolute', left: 0, top: 0, width: 5, height: s.h, background: k.accent, opacity: active}} />}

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

            <div style={{position: 'absolute', left: photoW + 48, top: 0, width: colW, height: s.h}}>
              <Txt x={0} y={64} s={26} kind="detail" w={500} c={active > 0.5 ? k.accent : k.soft}>{oven.id}</Txt>
              <Txt x={colW} y={64} s={26} kind="detail" w={400} a="r" c={k.soft}>{oven.time}</Txt>

              {isTwo ? (
                <div style={{position: 'absolute', left: 0, top: 102, width: colW, height: 64, overflow: 'hidden'}}>
                  <div style={{transform: `translateY(${-64 * loafSwap}px)`}}>
                    <Txt x={0} y={48} s={46} w={500} track={-0.02} c={k.ink}>{oven.quietLoaf}</Txt>
                    <Txt x={0} y={112} s={46} w={500} track={-0.02} c={k.ink}>{oven.loaf}</Txt>
                  </div>
                </div>
              ) : (
                <Txt x={0} y={150} s={46} w={500} track={-0.02} c={k.ink}>{oven.loaf}</Txt>
              )}

              {isTwo ? (
                <>
                  <div style={{position: 'absolute', left: 0, top: 176, width: colW, height: 40, overflow: 'hidden'}}>
                    <div style={{transform: `translateY(${-40 * whoIn}px)`}}>
                      <Txt x={0} y={30} s={26} w={400} c={k.soft}>{oven.quietWho}</Txt>
                      <Txt x={0} y={70} s={26} w={500} c={k.ink}>{oven.who}</Txt>
                    </div>
                  </div>
                  <div style={{position: 'absolute', left: 0, top: 222, width: colW, height: 38, overflow: 'hidden'}}>
                    <div style={{transform: `translateY(${lerp(38, 0, bikeIn)}px)`, opacity: bikeIn}}>
                      <Txt x={0} y={29} s={26} kind="detail" w={500} c={k.accent}>{oven.bike}</Txt>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <Txt x={0} y={206} s={26} w={400} c={k.soft}>{oven.who}</Txt>
                  <Txt x={0} y={248} s={24} kind="detail" w={400} c={k.dim}>{oven.bike}</Txt>
                </>
              )}

              <Meter x={0} y={s.h - 60} w={Math.min(410, colW - 240)} h={10} p={load / oven.cap} c={active > 0.5 ? k.accent : tint(k.ink, 0.42)} />
              <Txt x={colW} y={s.h - 46} s={26} kind="detail" w={400} a="r" c={active > 0.5 ? k.accent : k.soft}>
                {`${load} / ${oven.cap} loaves`}
              </Txt>
            </div>
          </div>
        );
      })}

      <Pointer x={px} y={py} s={48} down={click} o={pointerVis} />
    </div>
  );
};

// ---------------------------------------------------------------- Chapter 3 & 4: Full-frame boule -> 04:40 lantern (60 f) with dawn sweeping to the lantern
const BouleAndLantern: React.FC<{f: number; boule: HTMLImageElement; lantern: HTMLImageElement}> = ({f, boule, lantern}) => {
  const k = useSkin();
  // Shift the boule ~12% further right and up so the entire bottom-left text stands on bare ochre table, zero letters on the crust
  const shift = ramp(f, F_BOULE, EV.bouleSay + 6, ease.out);
  const tail = ramp(f, EV.bouleSay + 6, F_LANTERN, ease.linear);
  const crustZoom = lerp(1.033, 1.27, shift) + 0.05 * tail;
  const crustFx = lerp(0.5, 0.0, shift);
  const crustFy = lerp(0.5, 1.0, shift);
  const sayIn = land(f, EV.bouleSay, EV.bouleSay + 12, 2);
  const sayIn2 = land(f, EV.bouleSay + 6, EV.bouleSay + 18, 2);

  const wipe = ramp(f, EV.ride, F_LANTERN, ease.inOut);
  const wipeX = Math.round(1920 * (1 - wipe));
  const lanternZoom = 1 + 0.09 * ramp(f, EV.ride, F_MORN + 8, ease.linear);
  const doorSayIn = land(f, EV.lanternSay, EV.lanternSay + 11, 2);
  const doorSayIn2 = land(f, EV.lanternSay + 6, EV.lanternSay + 17, 2);
  // Dawn light starts 14 frames after the address, sweeps from left edge right across the lantern, then triggers the morning edge
  const dawnLight = ramp(f, EV.daybreak, EV.dawn + 4, ease.inOut);

  return (
    <AbsoluteFill style={{background: LOOK.grounds[0], overflow: 'hidden'}}>
      {/* Giant scored boule shifted right and up; words sit strictly on the bare ochre table at bottom-left */}
      {wipe < 0.99 && (
        <>
          <Paint draw={(g) => fill(g, boule, 0, 0, 1920, 1080, crustFx, crustFy, crustZoom)} />
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 540,
              height: 210,
              transformOrigin: '0 0',
              transform: onTable,
              overflow: 'hidden',
            }}
          >
            <div style={{position: 'absolute', left: 0, top: 196, width: Math.round(480 * sayIn), height: 4, background: LIGHT_SKIN.accent}} />
            <div style={{position: 'absolute', left: 0, top: 0, width: 540, height: 94, overflow: 'hidden'}}>
              <div style={{transform: `translateY(${lerp(90, 0, sayIn)}px)`}}>
                <Txt x={0} y={78} s={76} w={500} track={-0.025} c={LIGHT_SKIN.ink}>Four ovens.</Txt>
              </div>
            </div>
            <div style={{position: 'absolute', left: 0, top: 94, width: 540, height: 94, overflow: 'hidden'}}>
              <div style={{transform: `translateY(${lerp(90, 0, sayIn2)}px)`}}>
                <Txt x={0} y={78} s={76} w={500} track={-0.025} c={LIGHT_SKIN.ink}>Eleven bikes.</Txt>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Dark timber doorway sweeps across the boule into lantern.jpg */}
      {wipe > 0.01 && (
        <AbsoluteFill style={{clipPath: `inset(0 0 0 ${wipeX}px)`}}>
          <Paint
            draw={(g) => {
              fill(g, lantern, 0, 0, 1920, 1080, 0.42, 0.56, lanternZoom);
              if (dawnLight > 0.005) {
                g.save();
                g.globalCompositeOperation = 'lighter';
                const reach = lerp(140, 1180, dawnLight);
                const grad = g.createLinearGradient(0, 0, reach, 420);
                grad.addColorStop(0, `rgba(250, 228, 190, ${(0.44 * dawnLight).toFixed(3)})`);
                grad.addColorStop(0.55, `rgba(244, 192, 128, ${(0.26 * dawnLight).toFixed(3)})`);
                grad.addColorStop(1, 'rgba(242, 160, 61, 0)');
                g.fillStyle = grad;
                g.fillRect(0, 0, 1920, 1080);
                g.restore();
              }
            }}
          />
          <div style={{position: 'absolute', left: 780, top: 534, width: Math.round(920 * doorSayIn), height: 2.5, background: LOOK.accent}} />
          <div style={{position: 'absolute', left: 780, top: 446, width: 960, height: 80, overflow: 'hidden'}}>
            <div style={{transform: `translateY(${lerp(74, 0, doorSayIn)}px)`}}>
              <Txt x={0} y={64} s={56} w={500} track={-0.02} c={k.ink}>04:40 · Bike 07</Txt>
            </div>
          </div>
          <div style={{position: 'absolute', left: 780, top: 556, width: 960, height: 64, overflow: 'hidden'}}>
            <div style={{transform: `translateY(${lerp(56, 0, doorSayIn2)}px)`}}>
              <Txt x={0} y={46} s={42} kind="detail" w={400} c={k.ink}>42 Alder Rd · doorstep</Txt>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {wipe > 0.01 && wipe < 0.99 && (
        <div style={{position: 'absolute', left: wipeX - 8, top: 0, width: 16, height: 1080, background: '#0B0D12'}} />
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Chapter 5: Morning doorway (crate.jpg) -> one camera move from the wall and the words down to the red lid, which opens
/** The red lid of the nearer bottle, in the photograph's own frame of 1920 by 1080. */
const LID = {x: 1009.6, y: 577.6, rx: 46, ry: 31};
/** The middle of the loaf on the close: the lid is brought to it. */
const LOAF_MIDDLE = {x: 458, y: 545};
/** Where the camera of the doorstep stands, and how far the lid has opened. */
const doorstep = (f: number) => {
  const lead = ramp(f, EV.dawn, EV.mornDive, ease.linear);
  const dive = ramp(f, EV.mornDive, EV.open, ease.in);
  const s = lerp(1, 1.08, lead) * Math.pow(6.4, dive);
  // where the lid is before the dive, and then on its way to where the loaf will lie
  const x = lerp(960 + (LID.x - lerp(960, 952, lead)) * lerp(1, 1.08, lead), LOAF_MIDDLE.x, ease.inOut(dive));
  const y = lerp(540 + (LID.y - lerp(540, 560, lead)) * lerp(1, 1.08, lead), LOAF_MIDDLE.y, ease.inOut(dive));
  const hole = 6 * ramp(f, EV.lid, EV.open, ease.in) + 0.9 * ramp(f, EV.lid, EV.lid + 6, ease.out) * (1 - ramp(f, EV.lid + 6, EV.open, ease.in));
  const ry = LID.ry * s * hole;
  return {s, tx: x - LID.x * s, ty: y - LID.y * s, x, y, rx: LID.rx * s * hole, ry, fit: Math.min(1, Math.max(0.04, ry / 520))};
};
const MorningDoorstep: React.FC<{f: number; crate: HTMLImageElement}> = ({f, crate}) => {
  const k = useSkin();
  const sayIn = land(f, EV.mornSay, EV.mornSay + 13, 2);
  const {s: camS, tx, ty} = doorstep(f);

  return (
    <AbsoluteFill style={{background: LOOK.grounds[0], overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1920,
          height: 1080,
          transformOrigin: '0 0',
          transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${camS.toFixed(5)})`,
        }}
      >
        <Paint draw={(g) => fill(g, crate, 0, 0, 1920, 1080, 0.5, 0.48, 1)} />

        {/* "Before seven." stands on the pale plaster wall, moved right and up clear of the crate handle, locked to the wall */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 940,
            height: 176,
            transformOrigin: '0 0',
            transform: onWall,
            overflow: 'hidden',
          }}
        >
          <div style={{position: 'absolute', left: 0, top: 158, width: Math.round(860 * sayIn), height: 4, background: k.accent}} />
          <div style={{position: 'absolute', left: 0, top: 6, width: 940, height: 146, overflow: 'hidden'}}>
            <div style={{transform: `translateY(${lerp(136, 0, sayIn)}px)`}}>
              <Txt x={0} y={124} s={132} w={500} track={-0.03} c={k.ink}>Before seven.</Txt>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Chapter 6: Close card (the loaf under the lid -> 3 shelf lines -> Sorrel -> tagline -> address, 11 f apart; crust line keeps drawing to frame 599)
const CloseCard: React.FC<{f: number; loaf: HTMLImageElement}> = ({f, loaf}) => {
  const k = useSkin();
  const loafMove = 1.0 + 0.09 * ramp(f, EV.lid, EV.end, ease.linear);
  // Three shelf lines drawn one after another, 11 frames apart
  const shelf0 = ramp(f, EV.closeShelf0, EV.closeShelf0 + 12, ease.out);
  const shelf1 = ramp(f, EV.closeShelf1, EV.closeShelf1 + 12, ease.out);
  const shelf2 = ramp(f, EV.closeShelf2, EV.closeShelf2 + 12, ease.out);
  // Name, line, and address rise 11 frames apart — all settled by f=553 (47 frames before the end)
  const nameIn = land(f, EV.name, EV.name + 14, 2);
  const lineIn = land(f, EV.line, EV.line + 12, 2);
  const addrIn = land(f, EV.address, EV.address + 14, 2);
  // Crust's thin amber baker's score line draws slowly and continuously all the way to the very last frame (599)
  const scoreP = ramp(f, EV.mark, EV.end, ease.linear);

  return (
    <AbsoluteFill style={{background: LOOK.grounds[0], overflow: 'hidden'}}>
      {/* The torn loaf; its photograph's dark ground runs out softly into the film's */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 920, height: 1080, overflow: 'hidden', maskImage: 'linear-gradient(90deg, #000 88%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, #000 88%, transparent)'}}>
        <Paint w={920} h={1080} draw={(g) => fill(g, loaf, 0, 0, 920, 1080, 0.51, 0.48, loafMove)} />
      </div>

      {/* Three staggered shelf lines + the crust's thin score line drawing slowly to the final frame */}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
        <line x1={462} y1={324} x2={lerp(462, 1820, shelf0)} y2={324} stroke={LOOK.line} strokeWidth={2} />
        <line x1={424} y1={660} x2={lerp(424, 1820, shelf1)} y2={660} stroke={LOOK.accent} strokeWidth={3} />
        <line x1={468} y1={850} x2={lerp(468, 1820, shelf2)} y2={850} stroke={LOOK.line} strokeWidth={2} />
        <path
          d="M 516 146 C 430 370, 412 630, 476 908"
          pathLength={1000}
          fill="none"
          stroke={LOOK.accent}
          strokeWidth={3.5}
          strokeLinecap="butt"
          strokeDasharray="1000"
          strokeDashoffset={1000 * (1 - scoreP)}
        />
      </svg>

      {/* Large Sorrel wordmark (236 px), tagline (42 px), and sorrel.example (38 px ink) */}
      <div style={{position: 'absolute', left: 960, top: 382, width: 880, height: 274, overflow: 'hidden'}}>
        <div style={{transform: `translateY(${lerp(250, 0, nameIn)}px)`}}>
          <Txt x={0} y={232} s={236} w={500} track={-0.04} c={k.ink}>{NAME}</Txt>
        </div>
      </div>

      <div style={{position: 'absolute', left: 964, top: 690, width: 860, height: 64, overflow: 'hidden'}}>
        <div style={{transform: `translateY(${lerp(56, 0, lineIn)}px)`}}>
          <Txt x={0} y={46} s={42} w={400} c={k.soft}>{LINE}</Txt>
        </div>
      </div>

      <div style={{position: 'absolute', left: 964, top: 766, width: 860, height: 58, overflow: 'hidden'}}>
        <div style={{transform: `translateY(${lerp(52, 0, addrIn)}px)`}}>
          <Txt x={0} y={42} s={38} w={500} track={-0.01} c={k.ink}>{ADDRESS}</Txt>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- The unified continuous World
export const World: React.FC = () => {
  const f = useCurrentFrame();
  const pics = usePictures(ALL_PHOTOS);
  if (!pics) return <AbsoluteFill style={{background: LOOK.grounds[0]}} />;
  const [winImg, bouleImg, lanternImg, crateImg, loafImg] = pics;

  // Phase 1 & 2 (0..254): Shop window shelves -> swing into 3 oven rows -> continuous flow into household column & Thursday press -> dive into boule
  if (f < F_BOULE) {
    const pSwing = ramp(f, EV.swing, EV.settle, ease.inOut);
    const leftSlide = ramp(f, EV.swing + 28, EV.settle + 10, ease.inOut);
    const revealed = SHELVES.map((s) => ({
      s,
      t: land(pSwing, 0.05 + s.order * 0.14, 0.38 + s.order * 0.14, 2),
    })).filter(({t}) => t > 0);

    const winApproach = 1 + 0.06 * ramp(f, 0, EV.settle, ease.sway) * (1 - pSwing);
    const zoomIn = ramp(f, EV.settle, EV.press - 10, ease.inOut);
    const panRight = ramp(f, EV.who, EV.dive, ease.inOut);
    const diveP = ramp(f, EV.dive, F_BOULE, ease.in);

    const focusZoom = lerp(1, lerp(1.16, 1.28, panRight), zoomIn);
    const focusX = lerp(960, lerp(830, 1170, panRight), zoomIn);
    const focusY = lerp(540, lerp(480, 510, panRight), zoomIn);
    const diveCam = into(OVEN2_PHOTO_BOX, diveP);

    const appTransform =
      diveP > 0
        ? `translate(${lerp(960 - focusX * focusZoom, diveCam.x, diveP).toFixed(2)}px, ${lerp(540 - focusY * focusZoom, diveCam.y, diveP).toFixed(2)}px) scale(${lerp(focusZoom, diveCam.s, diveP).toFixed(5)})`
        : zoomIn > 0
          ? `translate(${(960 - focusX * focusZoom).toFixed(2)}px, ${(540 - focusY * focusZoom).toFixed(2)}px) scale(${focusZoom.toFixed(5)})`
          : undefined;

    return (
      <AbsoluteFill style={{background: LOOK.grounds[0], overflow: 'hidden'}}>
        <App skin={DARK_SKIN}>
          {pSwing < 1 ? (
            <div style={{position: 'absolute', inset: 0, transform: `scale(${winApproach.toFixed(5)})`, transformOrigin: '890px 540px'}}>
              <Facing quad={BAY} p={pSwing} picture={<WindowPlace f={f} img={winImg} />}>
                {revealed.length > 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      clipPath: `path('${revealed.map(({s, t}) => `M0 ${s.y}h${Math.round(1920 * t)}v${s.h}h${-Math.round(1920 * t)}z`).join('')}')`,
                    }}
                  >
                    <AppScreen f={f} leftSlide={leftSlide} />
                  </div>
                )}
              </Facing>
            </div>
          ) : (
            <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: appTransform}}>
              <AppScreen f={f} leftSlide={leftSlide} />
            </div>
          )}
        </App>
      </AbsoluteFill>
    );
  }

  // Phase 3, 4 & 5 (255..479): Full-frame boule -> 04:40 lantern with dawn -> sunlit crate.jpg diving down into its dark interior
  if (f < EV.open) {
    const lid = doorstep(f);
    const dawnSweep = ramp(f, EV.dawn - 6, EV.dawn + 14, ease.inOut);
    const leftEdge = lerp(115, -18, dawnSweep);
    const rightEdge = lerp(132, 0, dawnSweep);
    return (
      <AbsoluteFill style={{background: LOOK.grounds[0], overflow: 'hidden'}}>
        {dawnSweep < 1 && (
          <App skin={DARK_SKIN}>
            <BouleAndLantern f={f} boule={bouleImg} lantern={lanternImg} />
          </App>
        )}
        {dawnSweep > 0 && (
          <AbsoluteFill
            style={{
              clipPath:
                dawnSweep >= 1
                  ? undefined
                  : `polygon(${leftEdge.toFixed(2)}% 0%, 100% 0%, 100% 100%, ${rightEdge.toFixed(2)}% 100%)`,
            }}
          >
            <App skin={LIGHT_SKIN}>
              <MorningDoorstep f={f} crate={crateImg} />
            </App>
          </AbsoluteFill>
        )}
        {f >= EV.lid && (
          <AbsoluteFill style={{clipPath: `ellipse(${lid.rx.toFixed(2)}px ${lid.ry.toFixed(2)}px at ${lid.x.toFixed(2)}px ${lid.y.toFixed(2)}px)`}}>
            <AbsoluteFill style={{background: LOOK.grounds[0]}} />
            {/* the loaf lies in the lid from the first frame and grows with it to its own size */}
            <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${(lid.x - LOAF_MIDDLE.x * lid.fit).toFixed(2)}px, ${(lid.y - LOAF_MIDDLE.y * lid.fit).toFixed(2)}px) scale(${lid.fit.toFixed(5)})`}}>
              <App skin={DARK_SKIN}>
                <CloseCard f={f} loaf={loafImg} />
              </App>
            </AbsoluteFill>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    );
  }

  // Phase 6: the close, once the lid has opened over the whole frame
  return (
    <AbsoluteFill style={{background: LOOK.grounds[0], overflow: 'hidden'}}>
      <App skin={DARK_SKIN}>
        <CloseCard f={f} loaf={loafImg} />
      </App>
    </AbsoluteFill>
  );
};
