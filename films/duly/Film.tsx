import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {cast} from '../../src/engine/depth';
import {flow, flowBox, go, type Box} from '../../src/engine/flow';
import {useWidths} from '../../src/engine/measure';
import {clock, lerp, press} from '../../src/engine/motion';
import {Cursor, Say} from '../../src/engine/product';
import {outline} from '../../src/engine/shapes';
import {Layer, Through} from '../../src/engine/world';
import {C, Card, Cut, FONT, Fan, H, Mix, NAME, R, Sheet, W, X, Y, line, mark, type} from './kit';
import {E, G} from './timing';

// Six small worlds round one button, to show how such a film is built and not what yours looks like. Each is built another way and three layers deep or more; each becomes the next in a way of its own, and half
// of them because somebody asked for it. The button is a part of each world: what the fans turn on, the joint of a letter, the hub of the rings. Yours are real places: photographs, plates, the product's screen, letters, maps. The method: .agents/skills/make-launch-film/SKILL.md

const ASKS = [{from: E.askBig, to: E.big, says: 'Make it big'}, {from: E.askAll, to: E.all, says: 'Show me everything'}, {from: E.askOne, to: E.one, says: 'Now just the one'}];
const here = (f: number, from: number, to: number) => f >= from - 6 && f < to + 34;
/** One step on every `every`-th beat since `from`, with a soft end: what goes on while a picture is being looked at. */
const step = (f: number, from: number, every: number, deg: number) => deg * clock(f - from, G.beat, every);

// ---------- 1, edge to edge: three fans against each other. They open, and the word is behind them ----------
const Fans: React.FC<{f: number}> = ({f}) => {
  const spin = 150 * Math.exp(-(f + 3) / 9);                  // the first frame is already in the middle of it
  const out = (late: number) => go(f, E.big + 5, 0.3, late);
  return (
    <>
      {f < E.big && <AbsoluteFill style={{background: C.deep}} />}
      <Fan n={11} r={1500} turn={-14 - spin + step(f, 0, 2, 4)} out={out(3)} dark={C.deep} light={C.blue} />
      <Fan n={9} r={800} bend={-48} turn={8 + 1.6 * spin - step(f, 0, 2, 8)} out={out(1.5)} dark="#D13C78" light={C.pink} />
      <Fan n={8} r={400} bend={55} turn={-2.4 * spin + step(f, 0, 2, 15)} out={out(0)} dark="#C9B48E" light={C.cream} />
    </>
  );
};

// ---------- 2, a word as large as the frame. The button is the joint of its I: take it out, and the letter falls apart ----------
const Big: React.FC<{f: number}> = ({f}) => {
  const [come, leave] = [go(f, E.big + 6, 0.3), go(f, E.rings + 4, 0.32)];
  return (
    <AbsoluteFill style={{background: `radial-gradient(90% 120% at 30% 12%, #FF7A4F, ${C.red} 45%, #D92A17)`}}>
      <Layer z={0.3} come={come} leave={leave}><Cut r={640} turn={45 - 60 * (1 - come)} fill="#E93A20" lift={30} /></Layer>
      <Layer z={0.8} come={come} leave={leave} lift={34} dark={0.45}>
        <svg width={W} height={H} style={{overflow: 'visible'}}>
          <mask id="joint" maskUnits="userSpaceOnUse" x={-W} y={-H} width={3 * W} height={3 * H}><rect x={-W} y={-H} width={3 * W} height={3 * H} fill="#fff" /><path d={line(R + 20)} transform={`translate(${X} ${Y})`} fill="#000" /></mask>
          <text mask="url(#joint)" x={X + 58} y={Y + 372} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={1060} letterSpacing={-30} fill="#FFE3EC">BIG</text>
        </svg>
      </Layer>
      <Layer z={2.4} come={come} leave={leave} soft={5}>
        <Sheet lift={60}>{[[-930, 470, 330, 20], [960, -430, 300, 50], [1010, 520, 170, 10]].map(([x, y, r, turn], i) => <path key={i} d={line(r)} fill={i === 1 ? C.pink : C.wine} transform={`translate(${x} ${y}) rotate(${turn})`} />)}</Sheet>
      </Layer>
    </AbsoluteFill>
  );
};

// ---------- 3, wheels in each other. It is seen through the button first ----------
const Rings: React.FC<{f: number}> = ({f}) => {
  const come = go(f, E.rings + 4, 0.3);
  const wind = (turns: number, late: number) => turns * (1 - go(f, E.rings + 7, 0.24, late));
  return (
    <AbsoluteFill style={{background: C.green}}>
      <Layer z={0.4} come={come}><Cut r={1240} turn={45 - wind(40, 0) + step(f, E.rings, 4, 3)} fill="#17705A" lift={30} /></Layer>
      <Layer z={0.7} come={come}>
        <Cut r={900} turn={wind(90, 1) - step(f, E.rings, 2, 5)} fill={C.cream} lift={34}>
          {Array.from({length: 72}, (_, i) => <path key={i} d={`M0 ${i % 6 ? -690 : -672}V-722`} stroke={C.green} strokeWidth={i % 6 ? 3 : 8} strokeLinecap="round" transform={`rotate(${5 * i})`} />)}
        </Cut>
      </Layer>
      <Layer z={1} come={come}>
        <Cut r={650} turn={45 - wind(150, 2) + step(f, E.rings, 2, 7.5)} fill={C.red} lift={30}>
          <path id="round" d="M0 382A382 382 0 1 1 0.1 382" fill="none" />
          <text transform="rotate(-45)" textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={66} fill={C.cream}><textPath href="#round" startOffset="50%">Everything turns round this</textPath></text>
        </Cut>
      </Layer>
      <Layer z={1.3} come={come}><Cut r={345} turn={wind(240, 3) - step(f, E.rings, 1, 7.5)} fill={C.leaf} lift={26}>{Array.from({length: 16}, (_, i) => <circle key={i} r={i % 4 ? 8 : 16} cx={236} fill={C.cream} transform={`rotate(${22.5 * i})`} />)}</Cut></Layer>
      <Layer z={1.6} come={come}><Cut r={185} turn={45 - wind(330, 4) + step(f, E.rings, 1, 15)} fill={C.cream} lift={22} /></Layer>
    </AbsoluteFill>
  );
};
const FULL: Box = {x: 0, y: 0, w: W, h: H, r: 0};
const CARD: Box = {x: X - 180, y: Y - 234, w: 360, h: 468, r: 32};
/** The same world twice over: first through the button, then as one card of many. It is never made smaller, only what you see of it. */
const RingsShown: React.FC<{f: number}> = ({f}) => {
  if (f < E.all - 6) return <Through p={go(f, E.rings + 5, 0.3)} shape={mark(R)} turn={45} edge={34}><Rings f={f} /></Through>;
  const b = flowBox(f, [[0, FULL], [E.all + 3, CARD]], 0.32);
  const leave = go(f, E.letters + 4, 0.34);
  return <Layer z={1} leave={leave} lift={26}><div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: b.r, overflow: 'hidden'}}><div style={{position: 'absolute', left: -b.x, top: -b.y, width: W, height: H}}><Rings f={f} /></div></div></Layer>;
};

// ---------- 4, many: the frame was one of them ----------
const INKS = [[C.blue, C.deep, C.pink], [C.cream, C.red, C.wine], [C.pink, C.red, C.cream], [C.leaf, C.green, C.cream], [C.red, C.pink, C.wine], [C.deep, C.lilac, C.blue], [C.cream, C.leaf, C.blue]] as const;
const FAR = Array.from({length: 28}, (_, i) => ({x: -930 + 310 * (i % 7), y: -470 + 310 * Math.floor(i / 7) + (i % 2 ? 90 : -40), kind: (3 * i + Math.floor(i / 7)) % 5, ink: INKS[(2 * i + Math.floor(i / 7)) % 7]}));
const MID = [[-420, -60, -6, 3, 0], [430, 40, 5, 0, 1], [-60, -480, 4, 2, 3], [70, 500, -5, 4, 5], [-830, 250, 7, 1, 4], [850, -280, -7, 3, 6], [-520, -560, -3, 0, 2], [520, 600, 6, 1, 0], [-480, 500, 3, 2, 6], [470, -510, -4, 4, 3], [930, 330, 4, 2, 2]];
const NEAR = [[-990, -400, 12, 4, 3], [1040, 560, -14, 0, 4]];
const Many: React.FC<{f: number}> = ({f}) => {
  const [come, leave] = [go(f, E.all + 5, 0.3), go(f, E.letters + 5, 0.32)];
  // on every second beat one of them goes on to its next picture. It is swapped where it lies, and nothing jumps
  const turned = Math.floor(Math.max(0, f - E.all) / (2 * G.beat));
  return (
    <AbsoluteFill style={{background: `radial-gradient(80% 100% at 40% 30%, ${C.lilac}, #7E68E0)`}}>
      <Layer z={0.4} come={come} leave={leave}>{FAR.map((c, i) => <Card key={i} {...c} w={236} shade={0.42} />)}</Layer>
      <Layer z={1} come={come} leave={leave}>{MID.map(([x, y, turn, kind, ink], i) => <Card key={i} x={x} y={y} turn={turn} w={360} kind={(kind + Math.floor((turned + MID.length - i) / MID.length)) % 5} ink={INKS[ink]} />)}</Layer>
      <Layer z={2.2} come={come} leave={leave} soft={7}>{NEAR.map(([x, y, turn, kind, ink], i) => <Card key={i} x={x} y={y} turn={turn} w={620} kind={kind} ink={INKS[ink]} />)}</Layer>
    </AbsoluteFill>
  );
};

// ---------- 5, letters that are the whole picture: they stand on steps of paper that go down to the edges ----------
const STEPS = [C.wine, C.red, C.pink, C.cream, C.leaf, C.green, C.blue, C.lilac, C.deep];
const Letters: React.FC<{f: number}> = ({f}) => {
  const size = lerp(0.03, 1, go(f, E.letters + 4, 0.3));
  const wide = (k: number) => lerp(0.12, 1, go(f, E.letters + 6, 0.26, 0.9 * k)) * (70 + 128 * k) * (k > 7 ? 1.6 : 1);
  return (
    <div style={{position: 'absolute', inset: 0, transformOrigin: `${X}px ${Y}px`, transform: `scale(${size})`}}>
      {[...STEPS.keys()].reverse().map((k) => (
        <Sheet key={k} lift={k > 7 ? 0 : 15} dark={0.5}><text y={262} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={740} letterSpacing={34} fill={STEPS[k]} stroke={STEPS[k]} strokeWidth={wide(k)} strokeLinejoin="round">YOU</text></Sheet>
      ))}
      <Sheet lift={16}><text y={262} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={740} letterSpacing={34} fill={C.cream}>YOU</text></Sheet>
    </div>
  );
};

// ---------- 6, one thing alone, and its light on what is round it ----------
const One: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: C.night}}>
    <svg width={0} height={0} style={{position: 'absolute'}}><defs>
      <linearGradient id="rim" x1="0" y1="0" x2="0.7" y2="1"><stop offset="0" stopColor="#FFE7A0" /><stop offset="0.5" stopColor="#B4761A" /><stop offset="0.85" stopColor="#1C1002" /></linearGradient>
      <radialGradient id="glow"><stop offset="0" stopColor="#E89A10" /><stop offset="0.4" stopColor="#7A4706" /><stop offset="0.75" stopColor="#241402" /><stop offset="1" stopColor="#000" /></radialGradient>
    </defs></svg>
    {[1120, 850, 620, 430, 270].map((r, i) => {
      const come = go(f, E.one + 6, 0.22, 2.5 * (4 - i));
      return <Cut key={r} r={r} size={lerp(0.4, 1, come)} turn={45 * (i % 2) + (i % 2 ? -70 : 70) * (1 - come)} fill={i > 1 ? 'url(#glow)' : C.night} lift={0}><path d={line(r)} fill="none" stroke="url(#rim)" strokeWidth={3 + i} opacity={0.4 + 0.15 * i} /></Cut>;
    })}
    {f > E.one + 10 && <div style={{...type(46, 500, '#FFE7A0'), position: 'absolute', width: W, textAlign: 'center', top: Y + 318}}><Say f={f} at={E.one + 14}>Only this, and all of it</Say></div>}
  </AbsoluteFill>
);

// ---------- the end: every world is a wheel of one picture, and the name is on the button's own strip ----------
const Together: React.FC<{f: number}> = ({f}) => {
  // three close in from outside the frame, each with a hole that is larger than the frame at first, the nearest before the others. Two come out of the button and meet them (no hole)
  const shut = (hole: number, late: number) => (hole ? 1400 / hole : 0.2) ** (1 - go(f, E.name + 5, 0.27, late));
  const turn = (from: number, late: number) => from * (1 - go(f, E.name + 7, 0.24, late));
  const wheel = (hole: number, late: number, children: React.ReactNode) => <div style={{position: 'absolute', inset: 0, transformOrigin: `${X}px ${Y}px`, transform: `scale(${shut(hole, late)})`}}>{children}</div>;
  return (
    <>
      {wheel(590, 4, <Fan n={14} r={1500} from={590} bend={40} turn={turn(-60, 4) + step(f, E.name, 2, 4)} dark={C.deep} light={C.blue} />)}
      {wheel(350, 2, <>
        <Cut r={840} hole={350} turn={45 + turn(80, 2)} fill={C.lilac} lift={34} />
        <div style={{position: 'absolute', inset: 0, transformOrigin: `${X}px ${Y}px`, transform: `rotate(${turn(110, 2) - step(f, E.name, 2, 360 / 28)}deg)`}}>{Array.from({length: 14}, (_, i) => { const a = (2 * Math.PI * i) / 14; return <Card key={i} x={655 * Math.sin(a)} y={-655 * Math.cos(a)} turn={(360 / 14) * i} w={196} kind={(2 * i) % 5} ink={INKS[(3 * i) % 7]} />; })}</div>
      </>)}
      {wheel(250, 0, <Cut r={505} hole={250} turn={turn(-160, 0) + step(f, E.name, 2, 7.5)} fill={C.red} lift={30}>
        <path id="ring" d="M0 -385A385 385 0 1 1 -0.1 -385" fill="none" />
        <text transform="rotate(-45)" textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={92} fill="#FFE3EC" letterSpacing={6}>{[12.5, 37.5, 62.5, 87.5].map((s, i) => <textPath key={s} href="#ring" startOffset={`${s}%`}>{i % 2 ? 'YOU' : 'BIG'}</textPath>)}</text>
      </Cut>)}
      {wheel(0, 1, <Cut r={365} turn={45 + turn(260, 1) - step(f, E.name, 1, 7.5)} fill={C.leaf} lift={26}>{Array.from({length: 48}, (_, i) => <path key={i} d={`M0 ${i % 4 ? -262 : -248}V-280`} stroke={C.cream} strokeWidth={i % 4 ? 3 : 7} strokeLinecap="round" transform={`rotate(${7.5 * i})`} />)}</Cut>)}
      {wheel(0, 0, <Cut r={235} turn={turn(-330, 0) + step(f, E.name, 1, 15)} fill={C.cream} lift={22} />)}
    </>
  );
};

// ---------- the button, and the strip on which somebody asks. The strip is part of it: it comes out of it and goes back in ----------
const SHUT: Box = {x: X - 60, y: Y - 60, w: 120, h: 120, r: 60};
const Strip: React.FC<{f: number}> = ({f}) => {
  const wide = useWidths([...ASKS.map((a) => ({text: a.says, size: 68})), {text: NAME, size: 116}].map(({text, size}) => ({text, font: `500 ${size}px ${FONT}`, spacing: -0.03 * size})));
  if (!wide) return null;
  // the button is its right end, and the words stop before it
  const open = (w: number, h = 212): Box => ({x: X + h / 2 - w - h - 84, y: Y - h / 2, w: w + h + 84, h, r: h / 2});
  const n = f >= E.name - 6 ? 3 : ASKS.findIndex((a) => f < a.to + 14);
  if (n < 0 || (n < 3 && f < ASKS[n].from - 8)) return null;
  const least = Math.max(wide[n], n === 3 ? 500 : 0);
  const box = n === 3 ? flowBox(f, [[-99, SHUT], [E.name + 14, open(least, 264)]], 0.34) : flowBox(f, [[-99, SHUT], [ASKS[n].from, open(least)], [ASKS[n].to + 4, SHUT]], 0.42);
  const a = ASKS[n];
  // typed with one steady hand, and all of it is there before the press
  const typed = a ? a.says.slice(0, Math.max(0, Math.floor((f - a.from - 3) / Math.min(2, (a.to - a.from - 10) / a.says.length)))) : NAME;
  // when the strip goes back in, its words go with it, behind the button: they are never cut off in the open and never fade on an empty strip
  return (
    <div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: box.r, background: C.paper, filter: cast(30, 0.5)}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: Math.max(0, X - box.x), height: box.h, overflow: 'hidden', borderRadius: `${box.r}px 0 0 ${box.r}px`}}>
        <div style={{...type(a ? 68 : 116, 500), position: 'absolute', left: a ? 62 : 74, top: box.h / 2 - (a ? 38 : 66 + 30 * go(f, E.line, 0.4))}}>{typed}{a && f < a.to && <span style={{display: 'inline-block', width: 5, height: 64, marginLeft: 5, marginBottom: -12, background: C.red}} />}</div>
        {!a && f >= E.line && <div style={{...type(42, 500, '#5A5A5A'), position: 'absolute', left: 80, top: box.h / 2 + 38}}><Say f={f} at={E.line + 3}>What it is, in five words</Say></div>}
      </div>
    </div>
  );
};
const Button: React.FC<{f: number}> = ({f}) => {
  const down = Math.max(...ASKS.map((a) => press(f, a.to)));
  const lit = go(f, E.one + 6) - go(f, E.name + 4);
  return (
    <Sheet lift={14 - 8 * down}>
      <g transform={`scale(${1 - 0.1 * down})`}>
        <path d={outline(mark(R))} fill={C.shape} />
        <path d="M0 40V-38M-34 -6L0 -40L34 -6" fill="none" stroke={C.ink} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
        <path d={outline(mark(R))} fill="#000" opacity={0.12 * down} />
        <path d={outline(mark(R - 2))} fill="none" stroke="#FFF6D0" strokeWidth={4} opacity={0.9 * lit} />
      </g>
    </Sheet>
  );
};
const Finger: React.FC<{f: number}> = ({f}) => {
  const a = ASKS.find((x) => f > x.from - 4 && f < x.to + 26);
  if (!a) return null;
  return <Cursor s={1.5} x={flow(f, [[0, 1500], [a.to - 7, X + 34], [a.to + 14, 1560]], 0.32)} y={flow(f, [[0, 1240], [a.to - 7, Y + 40], [a.to + 14, 1260]], 0.32)} />;
};

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.night}}>
      {here(f, E.big, E.rings) && <Big f={f} />}
      {f < E.big + 34 && <Fans f={f} />}
      {here(f, E.all, E.letters) && <Many f={f} />}
      {here(f, E.rings, E.letters) && <RingsShown f={f} />}
      {here(f, E.one, E.name) && <One f={f} />}
      {/* the world before the last request closes into the button, along the button's own outline */}
      {here(f, E.letters, E.one) && <Through p={1 - go(f, E.one + 3, 0.3)} shape={mark(R)} turn={45} edge={0}><Letters f={f} /></Through>}
      {f >= E.name - 6 && <Together f={f} />}
      <Strip f={f} />
      <Button f={f} />
      <Finger f={f} />
      <Mix />
    </AbsoluteFill>
  );
};
