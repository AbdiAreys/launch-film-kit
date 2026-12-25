import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {assets} from '../../src/engine/assets';
import {Cuts} from '../../src/engine/Cuts';
import {filmFonts} from '../../src/engine/fonts';
import {useWidths} from '../../src/engine/measure';
import {ease, ramp} from '../../src/engine/motion';
import {Sunlit, type Thing} from '../../src/engine/Sunlit';
import {type P2, slab} from '../../src/engine/sun';
import {Line} from '../../src/engine/type';
import fonts from './fonts.json';
import {TIMING, when} from './timing';
import * as P from './week';

const F = filmFonts('noonward', fonts);
const {Mix} = assets('noonward');
const C = P.C;

const text = (size: number, weight = 500, more: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', fontFamily: F.voice, fontSize: size, fontWeight: weight, lineHeight: 1, letterSpacing: '-0.01em', color: C.ink, whiteSpace: 'nowrap', ...more});

const hourName = (h: number) => (h === 12 ? 'Noon' : h < 12 ? `${h} am` : `${h - 12} pm`);

/** What is printed on the page: the days, the hours, and the line that stays when the rest has gone. */
const Page: React.FC<{f: number}> = ({f}) => {
  const there = P.printAt(f);
  const back = P.backAt(f);
  const hero = P.GUTTER + P.HERO_DAY * P.DAY;
  return (
    <>
      <div style={{opacity: there}}>
        {P.DAYS.slice(0, 4).map((d, i) => (
          <div key={d} style={text(P.READ, 600, {left: P.GUTTER + i * P.DAY + 16, top: 392})}>
            {d} <span style={{fontWeight: 400}}>{P.DATES[i]}</span>
          </div>
        ))}
        {Array.from({length: 10}, (_, i) => 9 + i).map((h) => (
          <React.Fragment key={h}>
            {h % 2 || h > 16 ? null : <div style={text(P.READ, h === 12 ? 700 : 500, {right: `calc(100% - ${P.GUTTER - 14}px)`, top: P.yOf(h) - P.READ / 2, opacity: h === 12 ? 1 : 0.72})}>{hourName(h)}</div>}
            {h === 12 ? null : <div style={{position: 'absolute', left: P.GUTTER, top: P.yOf(h) - 0.75, width: 5 * P.DAY, height: 1.5, background: C.ink, opacity: 0.2}} />}
          </React.Fragment>
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{position: 'absolute', left: P.GUTTER + i * P.DAY - 0.75, top: 396, width: 1.5, height: P.yOf(18) - 396, background: C.ink, opacity: 0.2}} />)}
      </div>
      <div style={{position: 'absolute', left: P.GUTTER - (1 - there) * 1500, top: P.yOf(12) - 1.5, width: 5 * P.DAY + (1 - there) * 3000, height: 3, background: C.ink, opacity: 0.8}} />
      <div style={{position: 'absolute', left: hero, top: P.yOf(P.BACK_AT) - 1, width: P.DAY * back, height: 2, background: C.ink}} />
      <div style={text(29, 600, {left: hero + 16, top: P.yOf(P.BACK_AT) + 10, opacity: back})}>{P.BACK}</div>
    </>
  );
};

const Face: React.FC<{m: P.Standing; near: number}> = ({m, near}) => (
  <div style={{position: 'absolute', inset: 0, opacity: m.words}}>
    <div style={text(P.READ, 500, {left: 15, top: 0, opacity: m.hero ? 1 : near})}>{m.title}</div>
    {m.hero ? <div style={text(26, 500, {right: 16, top: 13, opacity: 0.75 * near})}>30 min</div> : null}
  </div>
);

const things = (f: number): Thing[] => [
  ...P.meetingsAt(f).filter((m) => m.flat < 1).map((m): Thing => ({
    id: m.id, shape: slab(...m.box, m.r), box: m.box, tall: m.tall, flat: m.flat, top: m.hero ? C.sun : C.card, side: m.hero ? C.sunSide : C.cardSide,
    face: m.words > 0 ? <Face m={m} near={P.nearAt(f)} /> : undefined,
  })),
  ...(P.keyFlat(f) < 1 ? [{
    id: 'key', shape: slab(...P.KEY_BOX, 18), box: P.KEY_BOX, tall: P.keyTall(f), flat: P.keyFlat(f), top: C.sun, side: C.sunSide,
    face: <div style={text(P.READ, 500, {left: 26, top: 0, height: '100%', display: 'flex', alignItems: 'center'})}>{P.KEY}</div>,
  }] : []),
];

/** The sun as large as it is in the sky, 0.0047. The larger one of the engine made the first sentence too soft to read on a phone. */
const SUN = 0.0047;
const ARROW: P2[] = [[0, 0], [0, 58], [14, 45], [24, 68], [34, 64], [24, 41], [43, 41]];

const World: React.FC = () => {
  const f = useCurrentFrame();
  const [sun, view, hand] = [P.sunAt(f), P.viewAt(f), P.pointerAt(f)];
  const wide = useWidths(P.ANSWER.map((t) => ({text: t, font: `500 ${P.NOON.size}px ${F.voice}`, spacing: P.NOON.tracking})));
  const plates = wide ? P.platesAt(f, F.voice, wide) : [];
  // the shade of the pointer falls where the sun puts it, and meets the pointer when it touches the key
  if (hand.here) plates.push({high: hand.high, cuts: [{shape: [ARROW.map(([x, y]): P2 => [hand.x + x + hand.high * sun[0], hand.y + y + hand.high * sun[1]])]}]});
  const [line, address] = [when('close', 'line'), when('close', 'address')];
  return (
    <AbsoluteFill>
      <Sunlit sun={sun} view={view} ground={P.groundAt(f)} shade={P.shadeAt(f)} rim={C.rim} warmth={P.warmthAt(f)} things={things(f)} walls={P.wallAt(f, F.voice)} plates={plates} size={SUN}>
        <Page f={f} />
      </Sunlit>
      {hand.here ? (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <path
            d={`M${ARROW.map(([x, y]) => `${960 + (hand.x + x - view.x) * view.zoom} ${540 + (hand.y + y - view.y - view.lift * hand.high) * view.zoom}`).join('L')}Z`}
            fill={C.ink} stroke={C.card} strokeWidth={4} strokeLinejoin="round" paintOrder="stroke"
          />
        </svg>
      ) : null}
      {f >= line ? <Line words={P.LINE.split(' ')} at={line} stagger={2} style={{family: F.voice, size: 46, weight: 500, tracking: -0.01, color: C.ink}} x={756} y={650} align="left" enter={{how: 'rise'}} /> : null}
      {f >= address ? <div style={text(46, 500, {left: 756, top: 684, opacity: 0.8 * ramp(f, address, address + 10, ease.linear)})}>{P.ADDRESS}</div> : null}
    </AbsoluteFill>
  );
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.noon}}>
    <Cuts timing={TIMING} shots={{}} world={World} />
    <Mix />
  </AbsoluteFill>
);
