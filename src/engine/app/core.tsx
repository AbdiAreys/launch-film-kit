import React from 'react';
import {cancelRender, continueRender, delayRender} from 'remotion';
import {allFontsLoaded} from '../fontGate';
import {ICONS} from './icons';
import {cl, figure, land, tap, tint, type Skin} from './skin';

// The small parts every screen is made of: text on its baseline, an icon, a pointer, a tick, a face, a chip. They are drawn from the frame alone and
// placed in px of a 1920 by 1080 frame. The larger parts (parts.tsx) and the shots (docs/tour.md) are built from these.

type S = React.CSSProperties;
const Here = React.createContext<Skin | null>(null);
export const useSkin = () => {
  const s = React.useContext(Here);
  if (!s) throw new Error('Put the parts of a screen inside <App skin={...}>.');
  return s;
};

/** Holds the frame until the film's fonts are in, so that everything inside may measure letters at once, and hands the skin down. */
export const App: React.FC<{skin: Skin; children: React.ReactNode}> = ({skin, children}) => {
  const [ready, set] = React.useState(false);
  const [handle] = React.useState(() => delayRender('letters of the screen'));
  React.useEffect(() => {
    allFontsLoaded().then(() => {
      set(true);
      continueRender(handle);
    }, cancelRender);
  }, [handle]);
  return ready ? <Here.Provider value={skin}>{children}</Here.Provider> : null;
};

let pen: CanvasRenderingContext2D | null = null;
const known = new Map<string, number>();
/** How wide a line of letters is, in px. `track` is letter spacing in em. Only inside <App>, where the fonts are in. */
export const wide = (text: string, size: number, family: string, weight = 500, track = 0) => {
  const key = `${text}|${family}|${weight}`;
  let w = known.get(key);
  if (w === undefined) {
    pen ??= document.createElement('canvas').getContext('2d');
    if (!pen) return text.length * size * 0.55;
    pen.font = `${weight} 200px ${family}`;
    w = pen.measureText(text).width / 200;
    known.set(key, w);
  }
  return (w + track * Math.max(0, [...text].length - 1)) * size;
};
/** The size at which a line is `room` wide, never larger than `most`. */
export const fits = (text: string, room: number, most: number, family: string, weight = 500, track = 0) => Math.min(most, (most * room) / Math.max(1, wide(text, most, family, weight, track)));

export const at = (x: number, y: number, s: S = {}): S => ({position: 'absolute', left: x, top: y, ...s});

/** One line of text by its edge and its **baseline**. `kind` picks the family: the voice, the small print or the title. */
export const Txt: React.FC<{x: number; y: number; s: number; c?: string; kind?: 'voice' | 'detail' | 'title'; w?: number; track?: number; a?: 'l' | 'c' | 'r'; o?: number; room?: number; style?: S; children: React.ReactNode}> = ({x, y, s, c, kind = 'voice', w, track, a = 'l', o = 1, room, style, children}) => {
  const k = useSkin();
  const family = kind === 'detail' ? k.detail : kind === 'title' ? k.title ?? k.voice : k.voice;
  const weight = w ?? (kind === 'title' ? k.titleWeight ?? 500 : kind === 'detail' ? 400 : k.weight ?? 500);
  const t = track ?? (kind === 'detail' ? 0 : kind === 'title' ? -0.03 : -0.012);
  const size = room && typeof children === 'string' ? fits(children, room, s, family, weight, t) : s;
  return (
    <div style={{position: 'absolute', left: x, top: y - size, height: size * 1.4, opacity: o, whiteSpace: 'pre', transform: a === 'l' ? undefined : `translateX(${a === 'r' ? -100 : -50}%)`, ...style}}>
      <svg width="0" height={size} style={{display: 'inline-block', verticalAlign: 'baseline', width: 0}} />
      <span style={{fontFamily: family, fontSize: size, fontWeight: weight, color: c ?? k.ink, letterSpacing: `${t}em`, lineHeight: 0}}>{children}</span>
    </div>
  );
};

export const Icon: React.FC<{n: string; s: number; c?: string; sw?: number; x?: number; y?: number; style?: S}> = ({n, s, c, sw = 1.9, x, y, style}) => {
  const k = useSkin();
  if (!ICONS[n]) throw new Error(`There is no icon "${n}" in src/engine/app/icons.ts. Find one with: npm run icons -- "${n}"`);
  const place: S = x === undefined ? {} : {position: 'absolute', left: x, top: y};
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c ?? k.ink} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{display: 'block', flex: 'none', ...place, ...style}} dangerouslySetInnerHTML={{__html: ICONS[n]}} />;
};

/** The square that says done. `p` 0 to 1 is how far it has come up. */
export const Tick: React.FC<{x: number; y: number; s: number; p?: number; c?: string; round?: boolean}> = ({x, y, s, p = 1, c, round}) => {
  const k = useSkin();
  if (p <= 0) return null;
  const up = p < 0.6 ? (p / 0.6) * 1.14 : 1.14 - 0.14 * ((p - 0.6) / 0.4);
  return (
    <div style={at(x, y, {width: s, height: s, borderRadius: round ? s : s * 0.26, background: c ?? k.accent, transform: `scale(${up})`, display: 'grid', placeItems: 'center'})}>
      <Icon n="check" s={s * 0.64} c={k.onAccent} sw={3} />
    </div>
  );
};

/** The person: the tip is at x, y. `down` is a click, 0 to 1 (see `tap`). A name turns it into somebody else's pointer. */
export const Pointer: React.FC<{x: number; y: number; s?: number; down?: number; o?: number; name?: string; c?: string}> = ({x, y, s = 44, down = 0, o = 1, name, c}) => {
  const k = useSkin();
  const fill = name ? c ?? k.accent : '#fff';
  return o <= 0 ? null : (
    <div style={at(x, y, {opacity: o, transform: `scale(${1 - 0.14 * down})`, transformOrigin: '0 0'})}>
      <svg width={s} height={s * 1.2} viewBox="0 0 40 48" style={at(-s * 0.06, -s * 0.05, {overflow: 'visible', filter: `drop-shadow(0 ${s * 0.06}px ${s * 0.12}px rgba(0,0,0,.38))`})}>
        <path d="M3 2.500 L3.800 32.500 L11.800 25.600 L17.600 38.600 L24 35.800 L18.200 23 L28.800 22.200 Z" fill={fill} stroke={name ? '#fff' : '#131313'} strokeWidth={2.2} strokeLinejoin="round" />
      </svg>
      {name && <div style={at(s * 0.62, s * 0.92, {background: fill, color: k.onAccent, fontFamily: k.voice, fontWeight: 600, fontSize: s * 0.42, lineHeight: 1, padding: `${s * 0.16}px ${s * 0.24}px`, borderRadius: s * 0.16, whiteSpace: 'pre'})}>{name}</div>}
    </div>
  );
};

/** A row's leading square: a picture when there is one, otherwise the first letters on a colour of its own. */
export const Face: React.FC<{x: number; y: number; s: number; name: string; c?: string; round?: boolean; children?: React.ReactNode}> = ({x, y, s, name, c, round = true, children}) => {
  const k = useSkin();
  const first = name.split(/\s+/).map((w) => w[0] ?? '').join('').slice(0, 2).toUpperCase();
  return (
    <div style={at(x, y, {width: s, height: s, borderRadius: round ? s : s * 0.22, overflow: 'hidden', background: c ?? k.raised, boxShadow: `inset 0 0 0 1px ${tint(k.ink, 0.1)}`, display: 'grid', placeItems: 'center'})}>
      {children ?? <span style={{fontFamily: k.voice, fontWeight: 600, fontSize: s * 0.38, color: c ? '#fff' : k.soft, letterSpacing: '-0.01em', lineHeight: 1}}>{first}</span>}
    </div>
  );
};

/** A panel with its thin edge and, on a light skin, the shadow of something lying there. */
export const Panel: React.FC<{x: number; y: number; w: number; h: number; o?: number; r?: number; bg?: string; edge?: string; lift?: number; style?: S; children?: React.ReactNode}> = ({x, y, w, h, o = 1, r, bg, edge, lift = 0, style, children}) => {
  const k = useSkin();
  return (
    <div style={at(x, y, {width: w, height: h, borderRadius: r ?? k.corner, background: bg ?? k.panel, opacity: o, boxShadow: `inset 0 0 0 1.4px ${edge ?? k.line}${lift ? `, 0 ${lift * 0.5}px ${lift * 1.4}px rgba(0,0,0,.28), 0 2px 5px rgba(0,0,0,.12)` : ''}`, ...style})}>{children}</div>
  );
};

/** The width a chip takes, to lay a row of them out. */
export const chipWidth = (text: string, h: number, k: Skin, icon = false, box = false) => wide(text, h * 0.44, k.voice, 500, -0.012) + h * 0.8 + (icon ? h * 0.58 : 0) + (box ? h * 0.62 : 0);
/** A filter, a tag, a choice. `on` 0 to 1 fills it with the accent's edge; `box` puts a square to tick in it. */
export const Chip: React.FC<{x: number; y: number; h: number; text: string; icon?: string; box?: boolean; on?: number; solid?: boolean; o?: number; down?: number; c?: string}> = ({x, y, h, text, icon, box, on = 0, solid, o = 1, down = 0, c}) => {
  const k = useSkin();
  const w = chipWidth(text, h, k, Boolean(icon), box);
  const acc = c ?? k.accent;
  const left = h * 0.4;
  const s = h * 0.44;
  return o <= 0 ? null : (
    <div style={at(x, y, {width: w, height: h, borderRadius: Math.min(h / 2, k.corner * 0.7), opacity: o, transform: `scale(${1 - 0.05 * down})`, background: solid ? acc : on > 0 ? `color-mix(in oklab, ${acc} ${on * 13}%, ${k.panel})` : k.panel, boxShadow: solid ? undefined : `inset 0 0 0 1.5px ${on > 0 ? `color-mix(in oklab, ${acc} ${on * 85}%, ${k.line})` : k.line}`})}>
      {box && <div style={at(left, h * 0.27, {width: h * 0.46, height: h * 0.46, borderRadius: h * 0.12, boxShadow: `inset 0 0 0 1.6px ${k.dim}`, opacity: 1 - on})} />}
      {box && <Tick x={left} y={h * 0.27} s={h * 0.46} p={on} c={acc} />}
      {icon && <Icon n={icon} s={h * 0.46} c={solid ? k.onAccent : k.soft} x={left + (box ? h * 0.62 : 0)} y={h * 0.27} />}
      <Txt x={left + (icon ? h * 0.58 : 0) + (box ? h * 0.62 : 0)} y={h * 0.655} s={s} w={500} c={solid ? k.onAccent : undefined}>{text}</Txt>
    </div>
  );
};

/** The one thing that is pressed. */
export const Button: React.FC<{x: number; y: number; w: number; h: number; text: string; icon?: string; down?: number; c?: string; ink?: string; o?: number}> = ({x, y, w, h, text, icon, down = 0, c, ink, o = 1}) => {
  const k = useSkin();
  const s = h * 0.4;
  const tw = wide(text, s, k.voice, 500, -0.012);
  const all = tw + (icon ? s * 1.5 : 0);
  return (
    <div style={at(x, y, {width: w, height: h, borderRadius: Math.min(h / 2, k.corner * 0.75), background: c ?? k.accent, opacity: o, transform: `scale(${1 - 0.04 * down})`, filter: down ? `brightness(${1 - 0.1 * down})` : undefined, boxShadow: `inset 0 1.500px 0 rgba(255,255,255,.28)`})}>
      {icon && <Icon n={icon} s={s * 1.12} c={ink ?? k.onAccent} x={(w - all) / 2} y={h / 2 - s * 0.56} />}
      <Txt x={(w + all) / 2} y={h * 0.64} s={s} w={500} a="r" c={ink ?? k.onAccent}>{text}</Txt>
    </div>
  );
};

/** A track and how full it is. */
export const Meter: React.FC<{x: number; y: number; w: number; h: number; p: number; c?: string; track?: string}> = ({x, y, w, h, p, c, track}) => {
  const k = useSkin();
  return (
    <>
      <div style={at(x, y, {width: w, height: h, borderRadius: h, background: track ?? tint(k.ink, 0.1)})} />
      {p > 0 && <div style={at(x, y, {width: Math.max(h, w * cl(p)), height: h, borderRadius: h, background: c ?? k.accent})} />}
    </>
  );
};

/** What stands where a value will be: a bar with light going over it. */
export const Waiting: React.FC<{x: number; y: number; w: number; h: number; f: number; o?: number}> = ({x, y, w, h, f, o = 1}) => {
  const k = useSkin();
  const go = ((f * 0.045) % 1.6) - 0.3;
  return o <= 0 ? null : <div style={at(x, y, {width: w, height: h, borderRadius: h * 0.3, opacity: o, background: `linear-gradient(100deg, ${tint(k.ink, 0.13)} ${(go - 0.25) * 100}%, ${tint(k.ink, 0.3)} ${go * 100}%, ${tint(k.ink, 0.13)} ${(go + 0.25) * 100}%)`})} />;
};

/** The ring that turns while something is fetched. */
export const Spinner: React.FC<{x: number; y: number; s: number; f: number; c?: string}> = ({x, y, s, f, c}) => {
  const k = useSkin();
  return (
    <svg width={s} height={s} viewBox="0 0 26 26" style={at(x, y, {transform: `rotate(${f * 17}deg)`})}>
      <circle cx="13" cy="13" r="9.500" fill="none" stroke={tint(k.ink, 0.16)} strokeWidth="2.600" />
      <path d="M13 3.500a9.500 9.500 0 0 1 6.700 16.200" fill="none" stroke={c ?? k.ink} strokeWidth="2.800" strokeLinecap="round" />
    </svg>
  );
};

/** A number on its way, in figures that keep their place. */
export const Count: React.FC<{x: number; y: number; s: number; v: number; decimals?: number; before?: string; after?: string; kind?: 'voice' | 'detail' | 'title'; c?: string; a?: 'l' | 'c' | 'r'; w?: number}> = ({v, decimals = 0, before = '', after = '', ...o}) => (
  <Txt {...o} kind={o.kind ?? 'title'} style={{fontVariantNumeric: 'tabular-nums'}}>{`${before}${figure(v, decimals)}${after}`}</Txt>
);

/** Draws on a canvas before the frame is taken: for thousands of small things. */
export const Paint: React.FC<{draw: (c: CanvasRenderingContext2D) => void; w?: number; h?: number; style?: S}> = ({draw, w = 1920, h = 1080, style}) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => {
    const c = ref.current?.getContext('2d');
    if (!c) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, w, h);
    draw(c);
  });
  return <canvas ref={ref} width={w} height={h} style={{position: 'absolute', left: 0, top: 0, ...style}} />;
};

export {land, tap};
