import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Dove, H, Mark, Page, Slider, Tape, W, X, centred, code, mix, say, shade} from './early/kit';
import {chevron, moved, path} from './early/shape';

// Three ideas for Paloma, each drawn as one whole frame before anything else of the film was (step 1 of the method). Each has another shape at its heart, and the two that lose stay here.

/** One: "<<<<<<<" and ">>>>>>>" point at each other in every conflict. Turned round they are the seven feathers of a left wing and the seven of a right one. */
const Wings: React.FC = () => (
  <AbsoluteFill style={{background: C.ink}}>
    <Page><rect width={X} height={H} fill={C.you} /><rect x={X} width={X} height={H} fill={C.them} /></Page>
    <Page><clipPath id="l"><rect x={-400} y={-400} width={X + 400} height={H + 800} /></clipPath><clipPath id="r"><rect x={X} y={-400} width={X + 400} height={H + 800} /></clipPath></Page>
    {[0, 1, 2, 3, 4].map((i) => (
      <Page key={i} lift={16} dark={0.34}>
        <g clipPath="url(#l)"><path d={path(moved(chevron(900, 96, 0.62), 60 + 210 * i - 120, 560))} fill={mix(C.you, C.youDeep, 0.5 - 0.09 * i)} /></g>
        <g clipPath="url(#r)"><path d={path(moved(chevron(900, 96, 0.62), W - 60 - 210 * i + 120, 560, 1, 0, -1))} fill={mix(C.them, C.themDeep, 0.6 - 0.1 * i)} /></g>
      </Page>
    ))}
    <Page><Dove x={X} y={600} k={1} raise={13} /></Page>
    <Page style={{filter: `blur(7px) ${shade(40, 0.4)}`}}>
      <path d={path(moved(chevron(230, 150, 0.7), -60, 1010, 1, -8))} fill={C.youDeep} /><path d={path(moved(chevron(230, 150, 0.7), W + 70, 70, 1, -8, -1))} fill={C.themDeep} />
    </Page>
  </AbsoluteFill>
);

/** Two: "=======" is what Git writes between the two sides. It is the seven planks of a bridge, and two people meet on it. */
const strata = (side: 1 | -1, x0: number, seed: number) => Array.from({length: 13}, (_, i) => { const y = -40 + i * 95; const jut = 70 * Math.sin(i * 1.7 + seed) + 46 * Math.sin(i * 0.83 + 2 * seed); return `${(x0 + side * jut).toFixed(0)} ${y}`; }).join('L');
const Planks: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(#2A0F52, #7A2C86 46%, #E0608A 78%, #FFB48C)'}}>
    <Page><circle cx={X} cy={800} r={300} fill="#FFD9A8" /></Page>
    {[[1, 560, C.youDeep, '#7A1F2A', 3], [1, 470, C.you, '#C93A00', 1], [1, 350, '#FF7A2E', '#FF5C00', 5]].map(([, x, a, , s], i) => <Page key={i} lift={34} dark={0.5}><path d={`M-80 -80L${strata(1, x as number, s as number)}L-80 1200Z`} fill={a as string} /></Page>)}
    {[[560, C.themDeep, 2], [470, C.them, 4], [350, '#45BEFF', 6]].map(([x, a, s], i) => <Page key={i} lift={34} dark={0.5}><path d={`M${W + 80} -80L${strata(-1, W - (x as number), s as number)}L${W + 80} 1200Z`} fill={a as string} /></Page>)}
    <Page lift={26} dark={0.5}>
      {[-1, 1].map((s) => <path key={s} d={`M430 ${500 + s * 62}Q${X} ${650 + s * 62} ${W - 430} ${500 + s * 62}`} stroke={C.ink} strokeWidth={9} fill="none" />)}
      {Array.from({length: 7}, (_, i) => { const u = (i + 0.5) / 7; const x = 430 + u * (W - 860); const y = 500 + 4 * 75 * u * (1 - u); return <g key={i} transform={`translate(${x} ${y}) rotate(${(0.5 - u) * 15})`}>{[-34, 34].map((d) => <rect key={d} x={-58} y={d - 19} width={116} height={38} rx={8} fill={C.paper} />)}</g>; })}
    </Page>
    {[[820, C.you], [1098, C.them]].map(([x, c], i) => <Page key={i} lift={10}><circle cx={x as number} cy={478} r={21} fill={c as string} /><path d={`M${(x as number) - 25} 560C${(x as number) - 30} 516 ${(x as number) - 18} 504 ${x} 504C${(x as number) + 18} 504 ${(x as number) + 30} 516 ${(x as number) + 25} 560Z`} fill={c as string} /></Page>)}
    <div style={{...code(46, C.ink), position: 'absolute', left: 60, top: 452}}>{'<<<<<<< you'}</div>
    <div style={{...code(46, C.ink), position: 'absolute', right: 40, top: 452}}>{'>>>>>>> jonah'}</div>
  </AbsoluteFill>
);

/** Three: a merge is a Y, two that become one. Both people's lines are printed on the two tapes of a zip, and nobody can read either before it is closed. */
const Zip: React.FC = () => {
  const print = centred('both', 930, X - 30, 800);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(70% 90% at 90% 50%, #2B1546, #08020F)'}}>
      <Page lift={40} dark={0.7}><Tape up={false} seam={540} slider={980} wide={300} fill={C.them} tooth={C.themDeep} toothLit="#BDE6FF" print={print} /></Page>
      <Page lift={40} dark={0.7}><Tape up seam={540} slider={980} wide={300} fill={C.you} tooth={C.youDeep} toothLit="#FFD0B3" print={print} /></Page>
      <Page><Slider x={1010} y={540} swing={-7}><Mark x={-508} y={0} h={34} you={C.done} them={C.done} /></Slider></Page>
      <div style={{...say(52, C.ink), position: 'absolute', left: 90, top: 70}}>You changed line 12.</div>
      <div style={{...say(52, C.ink), position: 'absolute', left: 90, bottom: 70}}>So did Jonah.</div>
    </AbsoluteFill>
  );
};

export const IDEAS: Record<string, React.FC> = {a: Wings, b: Planks, c: Zip};
