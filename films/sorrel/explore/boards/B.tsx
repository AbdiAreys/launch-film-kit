import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {App, Paint, Txt} from '../../../../src/engine/app/core';
import {land, skinOf} from '../../../../src/engine/app/skin';
import {Corners, Guides, Made, Track} from '../../../../src/engine/collage';
import {filmFonts} from '../../../../src/engine/fonts';
import type {Look} from '../../../../src/engine/look';
import {clamp01, ease, lerp, ramp} from '../../../../src/engine/motion';
import {usePictures} from '../../../../src/engine/picture';
import fonts from '../../fonts.json';

// Direction B — Night Shift (Collage, docs/collage.md):
// One dead-exact circle on oven-soot black. Its contents swap cleanly between a real scored sourdough boule, a
// cast-iron oven thermometer dial, a spinning bicycle wheel, and the morning boule — turning smoothly inside the
// aperture while a vermilion reading line scans your household's week directly across the photograph.

const F = filmFonts('sorrel', fonts);

export const LOOK: Look = {
  grounds: ['#0A0B0E', '#13161D'],
  surface: '#13161D',
  ink: '#F4EFE6',
  soft: '#8E96A6',
  accent: '#E84A27',
  line: '#2A303D',
  rule: 1.5,
  corner: 0,
  voice: F.kitchen,
  detail: F.detail,
  weight: 500,
  size: 56,
};
const SKIN = skinOf(LOOK);

/** Fixed circle geometry shared across Key, Use, and every swap of Move. */
const CX = 1260;
const CY = 540;
const R = 340;
const D = R * 2;
const CIRCLE_BOX = {x: CX - R, y: CY - R, w: D, h: D} as const;
const CIRCLE_CLIP = `circle(${R}px at ${R}px ${R}px)`;

type Subject = {
  readonly file: string;
  readonly picIndex: number;
  /** Center point of the round object in shares of the image's width and height. */
  readonly at: readonly [number, number];
  /** Share of image width occupied by the object's radius (used to match the circle rim cleanly). */
  readonly radiusOfW: number;
  /** Matching zoom for <Made> so the character-scan half aligns cleanly with the rotating photo half. */
  readonly madeZoom: number;
  readonly trackLabel: string;
  readonly headline: string;
  readonly detail: string;
};

const ALL_FILES = [
  'sorrel/photos/loaf.jpg',
  'sorrel/photos/dial.jpg',
  'sorrel/photos/bicycle.jpg',
  'sorrel/photos/floured.jpg',
  'sorrel/photos/crumb.jpg',
] as const;
const ALL_URLS = ALL_FILES.map((file) => staticFile(file));

const SUBJECTS: readonly Subject[] = [
  {
    file: ALL_FILES[0],
    picIndex: 0,
    at: [0.51, 0.485],
    radiusOfW: 0.35,
    madeZoom: 1.12,
    trackLabel: 'Oven 2 · dough 02:10',
    headline: 'Four ovens.',
    detail: '02:10 · 42 Alder Rd · 1.6 kg',
  },
  {
    file: ALL_FILES[1],
    picIndex: 1,
    at: [0.497, 0.475],
    radiusOfW: 0.19,
    madeZoom: 1.72,
    trackLabel: 'Deck 2 · 235 °C',
    headline: '235° at 03:10.',
    detail: '03:10 · steam on · 4 decks',
  },
  {
    file: ALL_FILES[2],
    picIndex: 2,
    at: [0.72, 0.72],
    radiusOfW: 0.22,
    madeZoom: 2.22,
    trackLabel: 'Bike 07 · route 4',
    headline: 'Eleven bikes.',
    detail: '04:40 · Mill Lane · 11 bikes',
  },
  {
    file: ALL_FILES[3],
    picIndex: 3,
    at: [0.5, 0.5],
    radiusOfW: 0.31,
    madeZoom: 1.08,
    trackLabel: '42 Alder Rd · 06:30',
    headline: 'Before seven.',
    detail: '06:30 · doorstep · Sorrel',
  },
];

const CRUMB: Subject = {
  file: ALL_FILES[4],
  picIndex: 4,
  at: [0.57, 0.48],
  radiusOfW: 0.31,
  madeZoom: 1.12,
  trackLabel: 'Thu · +4 guests · 1.6 kg',
  headline: 'Thursday.',
  detail: 'Oven 2 · Bike 07 · 06:30',
};

const WEEK = [
  {day: 'Mon', who: '2 home', loaf: '½ Country Miche', wt: '450 g', hot: false},
  {day: 'Tue', who: '2 home', loaf: '½ Country Miche', wt: '450 g', hot: false},
  {day: 'Wed', who: '2 home', loaf: '½ Country Miche', wt: '450 g', hot: false},
  {day: 'Thu', who: '+4 guests', loaf: 'Sesame Boule + Bâtard', wt: '1.6 kg', hot: true},
  {day: 'Fri', who: '1 home', loaf: 'Small Seeded Rye', wt: '400 g', hot: false},
  {day: 'Sat', who: '3 home', loaf: 'Miche + 4 Buns', wt: '1.1 kg', hot: false},
  {day: 'Sun', who: '3 home', loaf: 'Country Miche', wt: '900 g', hot: false},
] as const;

/** Timeline for B-move (108 frames = 3.6 s): loaf (0-27) -> dial (28-55) -> wheel (56-81) -> boule (82-107). */
const CUTS: readonly number[] = [0, 28, 56, 82];
export const frames = 108;

/** Draws the rotating, untouched real photograph on the left of the reading line and <Made chars> on the right, both clipped to the exact circle. */
const Aperture: React.FC<{subject: Subject; f: number; angle: number; scan: number}> = ({subject, f, angle, scan}) => {
  // Preload all five photos on mount so usePictures never drops a frame when Move swaps subjects
  const pics = usePictures(ALL_URLS);
  const scanX = Math.round(D * clamp01(scan));
  return (
    <div style={{position: 'absolute', left: CIRCLE_BOX.x, top: CIRCLE_BOX.y, width: D, height: D, clipPath: CIRCLE_CLIP, background: LOOK.grounds[0]}}>
      {/* Right side: live monospace machine-scanned characters via src/engine/collage.tsx <Made> */}
      {scanX < D && (
        <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${scanX}px)`}}>
          <Made
            src={subject.file}
            f={f}
            box={{x: 0, y: 0, w: D, h: D}}
            at={subject.at}
            zoom={subject.madeZoom}
            by={[{kind: 'chars', cell: 15, font: F.detail, ground: LOOK.grounds[0], ink: LOOK.ink, weight: 500, gain: 1.25}]}
          />
        </div>
      )}

      {/* Left side: untouched real photograph rotating smoothly around the circle's exact centre */}
      {pics && scanX > 0 && (
        <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${D - scanX}px 0 0)`}}>
          <Paint
            w={D}
            h={D}
            draw={(g) => {
              const img = pics[subject.picIndex];
              const [iw, ih] = [img.naturalWidth, img.naturalHeight];
              const minSpan = Math.min(subject.at[0] * iw, (1 - subject.at[0]) * iw, subject.at[1] * ih, (1 - subject.at[1]) * ih);
              const scale = Math.max((R * 0.99) / (subject.radiusOfW * iw), (R * 1.04) / Math.max(1, minSpan));
              const [ax, ay] = [subject.at[0] * iw, subject.at[1] * ih];
              g.save();
              g.translate(R, R);
              g.rotate((angle * Math.PI) / 180);
              g.drawImage(img, -ax * scale, -ay * scale, iw * scale, ih * scale);
              g.restore();
            }}
          />
        </div>
      )}

      {/* Crisp reading line slicing between photograph and characters (zero glow) */}
      {scanX > 1 && scanX < D - 1 && (
        <div style={{position: 'absolute', left: scanX - 1.5, top: 0, width: 3, height: D, background: LOOK.accent}} />
      )}
    </div>
  );
};

// ---------------------------------------------------------------- the three boards
/** Key picture: giant scored boule half-scanned on soot-black, quiet Afacad words standing on the horizontal datum line. */
export const Key: React.FC = () => (
  <AbsoluteFill style={{background: LOOK.grounds[0], overflow: 'hidden'}}>
    <App skin={SKIN}>
      <Guides f={40} at={0} color={LOOK.line} xs={[CIRCLE_BOX.x, CX, CIRCLE_BOX.x + D]} ys={[CIRCLE_BOX.y, CY, CIRCLE_BOX.y + D]} />
      <Aperture subject={SUBJECTS[3]} f={40} angle={-8} scan={0.62} />
      <Corners f={40} at={0} color={LOOK.ink} box={CIRCLE_BOX} size={12} />
      <Track f={40} at={0} color={LOOK.accent} box={CIRCLE_BOX} label="Oven 2 · 235 °C · 03:40" font={F.detail} size={24} />

      {/* Horizontal datum line running from left edge into the circle */}
      <div style={{position: 'absolute', left: 0, top: CY, width: CIRCLE_BOX.x, height: 2, background: LOOK.accent}} />
      <Txt x={84} y={CY - 22} s={84} w={500} track={-0.02} c={LOOK.ink}>Four ovens.</Txt>
      <Txt x={84} y={CY + 84} s={84} w={500} track={-0.02} c={LOOK.soft}>Eleven bikes.</Txt>
      <Txt x={84} y={CIRCLE_BOX.y - 14} s={26} kind="detail" w={400} c={LOOK.soft}>03:40 · 42 Alder Rd · 1.6 kg</Txt>
      <Txt x={84} y={CIRCLE_BOX.y + D + 44} s={32} w={500} c={LOOK.ink}>Sorrel</Txt>
    </App>
  </AbsoluteFill>
);

/** Product at work: 7-day dark household ledger built directly on the tracking grid, linked into the cut-crumb boule circle. */
export const Use: React.FC = () => {
  const thuY = 236 + 3 * 84 + 42;
  return (
    <AbsoluteFill style={{background: LOOK.grounds[0], overflow: 'hidden'}}>
      <App skin={SKIN}>
        <Guides f={40} at={0} color={LOOK.line} xs={[84, 824, CIRCLE_BOX.x, CX]} ys={[200, thuY, 880]} />
        <Aperture subject={CRUMB} f={40} angle={0} scan={0.72} />
        <Corners f={40} at={0} color={LOOK.ink} box={CIRCLE_BOX} size={12} />
        <Track f={40} at={0} color={LOOK.accent} box={CIRCLE_BOX} label={CRUMB.trackLabel} font={F.detail} size={24} />

        {/* Vermilion datum line joining Thursday's active row directly to the loaf circle */}
        <div style={{position: 'absolute', left: 824, top: thuY, width: CIRCLE_BOX.x - 824, height: 2, background: LOOK.accent}} />

        {/* Left ledger: 42 Alder Rd week */}
        <Txt x={84} y={132} s={64} w={500} track={-0.02} c={LOOK.ink}>42 Alder Rd</Txt>
        <Txt x={824} y={132} s={56} kind="detail" w={500} a="r" c={LOOK.accent}>06:30</Txt>
        <Txt x={84} y={182} s={28} w={400} c={LOOK.soft}>Nadia & Sam · Tariq moved out (Leeds)</Txt>

        {WEEK.map((row, i) => {
          const top = 236 + i * 84;
          return (
            <div
              key={row.day}
              style={{
                position: 'absolute',
                left: 84,
                top,
                width: 740,
                height: 84,
                borderTop: `1.5px solid ${LOOK.line}`,
                background: row.hot ? LOOK.surface : undefined,
              }}
            >
              {row.hot && <div style={{position: 'absolute', left: 0, top: 0, width: 4, height: 84, background: LOOK.accent}} />}
              <Txt x={row.hot ? 20 : 0} y={53} s={28} kind="detail" w={500} c={row.hot ? LOOK.accent : LOOK.soft}>{row.day}</Txt>
              <Txt x={118} y={53} s={26} w={400} c={row.hot ? LOOK.ink : LOOK.soft}>{row.who}</Txt>
              <Txt x={280} y={53} s={28} w={500} c={row.hot ? LOOK.ink : LOOK.soft}>{row.loaf}</Txt>
              <Txt x={728} y={53} s={26} kind="detail" w={500} a="r" c={row.hot ? LOOK.accent : LOOK.soft}>{row.wt}</Txt>
            </div>
          );
        })}

        <div style={{position: 'absolute', left: 84, top: 824, width: 740, height: 1.5, background: LOOK.line}} />
        <Txt x={84} y={874} s={26} kind="detail" w={400} c={LOOK.soft}>4 ovens · 11 bicycles · cutoff 22:00</Txt>
        <Txt x={84} y={966} s={34} w={500} c={LOOK.ink}>Sorrel</Txt>
      </App>
    </AbsoluteFill>
  );
};

/** Move (108 f): one fixed circle swaps loaf -> oven dial -> spinning bicycle wheel -> scored boule while turning and scanning. */
export const Move: React.FC = () => {
  const f = useCurrentFrame();
  const stage = CUTS.reduce<number>((n, at, i) => (f >= at ? i : n), 0);
  const subject = SUBJECTS[stage];
  const local = f - CUTS[stage];
  const span = (CUTS[stage + 1] ?? frames) - CUTS[stage];

  const angles = [
    lerp(-20, 26, ramp(f, -4, CUTS[1], ease.sway)),
    lerp(-18, 44, ramp(f, CUTS[1], CUTS[2], ease.inOut)),
    lerp(0, 156, ramp(f, CUTS[2], CUTS[3], ease.inOut)),
    lerp(-26, 12, ramp(f, CUTS[3], frames + 6, ease.out)),
  ] as const;

  const scans = [
    lerp(0.18, 0.84, ramp(f, -2, CUTS[1], ease.inOut)),
    lerp(0.82, 0.28, ramp(f, CUTS[1], CUTS[2], ease.inOut)),
    lerp(0.24, 0.78, ramp(f, CUTS[2], CUTS[3], ease.inOut)),
    lerp(0.22, 1.04, ramp(f, CUTS[3], frames - 4, ease.inOut)),
  ] as const;

  const rollPos =
    ramp(f, CUTS[1] - 2, CUTS[1] + 8, ease.inOut) +
    ramp(f, CUTS[2] - 2, CUTS[2] + 8, ease.inOut) +
    ramp(f, CUTS[3] - 2, CUTS[3] + 8, ease.inOut);
  const lineH = 104;
  const subH = 44;
  const brandIn = land(f, CUTS[3] + 6, CUTS[3] + 18, 2);

  return (
    <AbsoluteFill style={{background: LOOK.grounds[0], overflow: 'hidden'}}>
      <App skin={SKIN}>
        <Guides f={f + 6} at={0} color={LOOK.line} xs={[CIRCLE_BOX.x, CX, CIRCLE_BOX.x + D]} ys={[CIRCLE_BOX.y, CY, CIRCLE_BOX.y + D]} />
        <Aperture subject={subject} f={f} angle={angles[stage]} scan={scans[stage]} />
        <Corners f={f} at={CUTS[stage]} color={LOOK.ink} box={CIRCLE_BOX} size={12} from={48} />
        <Track f={f} at={CUTS[stage]} color={LOOK.accent} box={CIRCLE_BOX} label={subject.trackLabel} font={F.detail} size={24} />

        {/* Horizontal datum line carrying the rolling headline */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: CY,
            width: Math.round(CIRCLE_BOX.x * clamp01(0.45 + 0.55 * ramp(f, 0, 14, ease.out))),
            height: 2,
            background: LOOK.accent,
          }}
        />

        {/* Headline clipped to one crisp slot directly above the datum line */}
        <div style={{position: 'absolute', left: 84, top: CY - lineH - 8, width: 760, height: lineH, overflow: 'hidden'}}>
          <div style={{transform: `translateY(${-rollPos * lineH}px)`}}>
            {SUBJECTS.map((s, i) => (
              <Txt key={s.headline} x={0} y={i * lineH + 84} s={82} w={500} track={-0.02} c={LOOK.ink}>{s.headline}</Txt>
            ))}
          </div>
        </div>

        {/* Live telemetry rolling in lockstep just below the datum line */}
        <div style={{position: 'absolute', left: 84, top: CY + 18, width: 760, height: subH, overflow: 'hidden'}}>
          <div style={{transform: `translateY(${-rollPos * subH}px)`}}>
            {SUBJECTS.map((s, i) => (
              <Txt key={s.detail} x={0} y={i * subH + 32} s={26} kind="detail" w={400} c={LOOK.soft}>{s.detail}</Txt>
            ))}
          </div>
        </div>

        {/* Four stage progress ticks on the bottom guide */}
        {CUTS.map((at, i) => {
          const fillW = i < stage ? 1 : i === stage ? clamp01(local / span) : 0;
          return (
            <div key={at} style={{position: 'absolute', left: 84 + i * 96, top: CIRCLE_BOX.y + D - 2, width: 76, height: 4, background: LOOK.line}}>
              <div style={{width: Math.round(76 * fillW), height: 4, background: LOOK.accent}} />
            </div>
          );
        })}

        <Txt x={84} y={CIRCLE_BOX.y + D + 52} s={34} w={500} c={LOOK.ink} o={brandIn}>Sorrel</Txt>
      </App>
    </AbsoluteFill>
  );
};
