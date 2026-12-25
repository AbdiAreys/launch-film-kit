// Everything on the ground, in the metres of the walk: 500 px to a metre, north up. The camera turns it. Nothing here moves by itself.
import React from 'react';
import {C, SAY} from './theme.ts';
import {at} from './timing.ts';
import {aheadOf, heading, KERB, pram, SLABS, streetAt, SUN, TURN, wind, type Spot} from './walk.ts';

export type Src = (name: string) => string;
const M = 500;
const box = (x: number, y: number, w: number, h: number): React.CSSProperties => ({position: 'absolute', left: x * M, top: y * M, width: w * M, height: h * M});
/** A photographed surface that repeats every `tile` metres. */
const stuff = (src: string, tile: number, dx = 0, dy = 0): React.CSSProperties => ({backgroundImage: `url(${src})`, backgroundSize: `${tile * M}px ${tile * M}px`, backgroundPosition: `${dx * M}px ${dy * M}px`});

/** A spot of the walk, in the metres of the path after the turn: it starts at the kerb and runs up the page. */
const onPath = ({x, y}: Spot): Spot => {
  const a = (-TURN * Math.PI) / 180;
  const [u, v] = [x - KERB.x, y - KERB.y];
  return {x: u * Math.cos(a) - v * Math.sin(a), y: u * Math.sin(a) + v * Math.cos(a)};
};
const DOOR = onPath(SLABS);
const REST = onPath(pram(at('home', 'stop')));

/** Words painted on the road, one line under the other, the first centred on the height of `on`. The letters are cut out of the same photograph they lie on, with the paint's
 * colour laid over it: `cover` 1 hides the road, less lets every stone and every gap go on through the letters. */
const Painted: React.FC<{on: Spot; lines: readonly string[]; size: number; font: string; ink: string; road: string; tile: number; cover: number}> = ({on, lines, size, font, ink, road, tile, cover}) => {
  const [h, alpha] = [size * 1.12, Math.round(cover * 255).toString(16)];
  return lines.map((text, i) => (
    <div key={text} style={{...box(on.x, on.y + (i - 0.5) * h, 2, h), whiteSpace: 'nowrap', font: `500 ${size * M}px/${h * M}px ${font}`, color: 'transparent'}}>
      <span style={{display: 'inline-block', backgroundImage: `linear-gradient(${ink}${alpha}, ${ink}${alpha}), url(${road})`, backgroundSize: `auto, ${tile * M}px ${tile * M}px`, backgroundPosition: `0 0, ${-on.x * M}px ${-(on.y + (i - 0.5) * h) * M}px`, WebkitBackgroundClip: 'text', backgroundClip: 'text'}}>{text}</span>
    </div>
  ));
};

/** What stands in the sun lets a shadow fall: `z` metres up means so far along the street, away from the sun. */
const cast = (f: number, z: number) => {
  const [a, far] = [((SUN.turn + heading(f)) * Math.PI) / 180, (z * Math.sqrt(1 - SUN.high ** 2)) / SUN.high];
  return {x: -Math.cos(a) * far * 1000, y: Math.sin(a) * far * 1000};
};
/** The pram's shadow, drawn in the pram's millimetres. The parts are one flat blue, so where they cross nothing gets darker twice. */
export const Shadow: React.FC<{f: number}> = ({f}) => {
  const part = (z: number, el: React.ReactNode, key: string) => {
    const s = cast(f, z);
    return <g key={key} transform={`translate(${s.x} ${s.y})`}>{el}</g>;
  };
  return (
    <svg width={3000} height={3000} viewBox="-1500 -2100 3000 3000" style={{position: 'absolute', left: -1500, top: -2100, opacity: 0.5, filter: 'blur(5px)'}}>
      <g fill={C.shadow}>
        {[0.42, 0.5, 0.58, 0.66, 0.74, 0.8].map((z) => part(z, <rect x={110} y={-930} width={430} height={790} rx={120} />, `cot${z}`))}
        {[0.85, 0.92, 0.99].map((z) => part(z, <path d="M95 -560V-800Q95 -985 325 -985T555 -800V-560Z" />, `hood${z}`))}
        {part(1, <rect x={38} y={-17} width={580} height={34} rx={17} />, 'bar')}
        {part(1.03, <rect x={86} y={-100} width={78} height={158} rx={14} />, 'phone')}
        {part(1, <circle cx={236} cy={-72} r={46} />, 'cup')}
        {[75, 575].map((x) => <path key={x} d={`M${x + cast(f, 1).x} ${cast(f, 1).y}L${x + cast(f, 0.78).x} ${-230 + cast(f, 0.78).y}`} stroke={C.shadow} strokeWidth={26} />)}
        {[0.02, 0.12, 0.22].map((z) => part(z, <path d="M12 -245h46v230h-46zM592 -245h46v230h-46zM12 -900h46v230h-46zM592 -900h46v230h-46z" />, `wheel${z}`))}
      </g>
    </svg>
  );
};

/** The mat at the door, 0.92 metres wide: drawn a metre wide and made smaller. The name is printed on it. */
const Mat: React.FC<{on: Spot; src: Src; font: string}> = ({on, src, font}) => {
  const weave = stuff(src('mat'), 0.42);
  const line = (text: string, size: number, y: number) => (
    <div style={{position: 'absolute', left: 0, right: 0, top: y * M, textAlign: 'center', font: `500 ${size * M}px/${size * M}px ${font}`, color: C.ink}}>{text}</div>
  );
  return (
    <div style={{...box(on.x - 0.5, on.y - 0.29, 1, 0.58), transform: 'scale(0.92)', filter: 'drop-shadow(-5px -3px 4px rgba(15,22,38,0.55))'}}>
      <div style={{position: 'absolute', inset: 0, ...weave, borderRadius: 7}} />
      <div style={{position: 'absolute', inset: 0, isolation: 'isolate'}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 7, background: '#fff'}} />
        <div style={{position: 'absolute', inset: 13, border: `9px solid ${C.ink}`, borderRadius: 3}} />
        {line(SAY.name, 0.172, 0.165)}
        {line(SAY.tag, 0.068, 0.365)}
        <div style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', ...weave, borderRadius: 7, filter: 'brightness(1.02)'}} />
      </div>
    </div>
  );
};

/** The shade of two branches of one tree: until there is wind they lie on each other and are one. Each turns a little round its trunk, far off to the right, so the
 * leaves near it hardly move and no leaf slides away. */
const Shade: React.FC<{f: number; src: Src}> = ({f, src}) => (
  <>
    {[0, 1].map((tree) => (
      <div key={tree} style={{...box(-6, -9, 12, 9.4), mixBlendMode: 'multiply', opacity: 0.42, maskImage: `linear-gradient(to top, transparent 4%, #000 14%, #000 ${((9.4 - (DOOR.y + 9) + 0.9) / 9.4) * 100}%, transparent ${((9.4 - (DOOR.y + 9) + 1.9) / 9.4) * 100}%)`}}>
        <div style={{position: 'absolute', inset: 0, ...stuff(src('shade'), 1.7, 0.3), transformOrigin: `${(6 + 2.2) * M}px ${(REST.y + 9 + 0.7) * M}px`, transform: `rotate(${0.5 * wind(f, tree)}deg)`}} />
      </div>
    ))}
  </>
);

export const Street: React.FC<{f: number; src: Src; font: string}> = ({f, src, font}) => {
  const quick = aheadOf(0, 0.68, -1.4);
  const quiet = {x: onPath(aheadOf(at('quiet', 'words'), 0)).x - 0.72, y: onPath(aheadOf(at('quiet', 'words'), 0.98)).y};
  const mat = {x: REST.x - 0.471, y: REST.y - 0.06};
  return (
    <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: streetAt(f, M)}}>
      <div style={{...box(-5, -9, 10, 12), ...stuff(src('cobbles'), 2.0625, 5, 9)}} />
      <Painted on={quick} lines={SAY.quick} size={0.17} font={font} ink={C.paint} road={src('cobbles')} tile={2.0625} cover={0.94} />
      <div style={{position: 'absolute', left: KERB.x * M, top: KERB.y * M, transform: `rotate(${TURN}deg)`, transformOrigin: '0 0'}}>
        {/* the park: grass, a border of stones, and the smooth path */}
        <div style={{...box(-6, -9, 12, 9), ...stuff(src('grass'), 1.5)}} />
        <div style={{...box(-1.12, -9, 6, 9.02), background: '#23282A', boxShadow: `-4px 0 9px ${C.shadow}`}} />
        <div style={{...box(-1.105, -9, 0.105, 9), ...stuff(src('slabs'), 0.63, 0, 0.1)}} />
        <div style={{...box(-0.99, -9, 6, 8.9), ...stuff(src('asphalt'), 1.4)}} />
        <div style={{...box(-6, -0.092, 12, 0.1), ...stuff(src('slabs'), 0.84), boxShadow: `0 4px 7px ${C.shadow}`}} />
        <Painted on={quiet} lines={SAY.quiet} size={0.17} font={font} ink={C.yellow} road={src('asphalt')} tile={1.4} cover={0.92} />
        {/* the door */}
        <div style={{...box(-6, DOOR.y - 4, 12, 4), ...stuff(src('slabs'), 1.92, 0.22), boxShadow: `0 4px 8px ${C.shadow}`}} />
        <Mat on={mat} src={src} font={font} />
        <Shade f={f} src={src} />
      </div>
    </div>
  );
};
