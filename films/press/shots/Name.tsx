import React from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {RateContext} from '../../../src/engine/assets';
import {ease, lerp, rand, ramp, swell} from '../../../src/engine/motion';
import {C, H, TECH, W} from '../theme';
import {T} from '../timing';

// The play button the film has followed all along is one pixel. The camera snaps back from it, the picture is a screen of
// play buttons made of everything the film has made, the light goes out from that one pixel, and the ones left on say the name.

const E = T.name.events;
/** The frame of marks.py that this shot begins on. */
export const REST = 144;

/** The pitch of the screen, in pixels of the film. */
const P = 36;
const ROWS = Math.ceil(H / P);
const HALF = Math.ceil(W / P / 2) + 1;

const GLYPH: Record<string, string[]> = {
  l: ['11.', '.1.', '.1.', '.1.', '.1.', '.1.', '111'],
  a: ['.....', '.....', '.111.', '....1', '.1111', '1...1', '.1111'],
  u: ['.....', '.....', '1...1', '1...1', '1...1', '1...1', '.1111'],
  n: ['.....', '.....', '1111.', '1...1', '1...1', '1...1', '1...1'],
  c: ['.....', '.....', '.1111', '1....', '1....', '1....', '.1111'],
  h: ['1....', '1....', '1111.', '1...1', '1...1', '1...1', '1...1'],
  f: ['..11', '.1..', '1111', '.1..', '.1..', '.1..', '.1..'],
  i: ['.o.', '...', '11.', '.1.', '.1.', '.1.', '111'],
  m: ['.....', '.....', '1111.', '1.1.1', '1.1.1', '1.1.1', '1.1.1'],
  k: ['1....', '1....', '1..1.', '1.1..', '11...', '1.1..', '1..1.'],
  t: ['.1..', '.1..', '1111', '.1..', '.1..', '.1..', '..11'],
};
const STUFF = ['melon', 'orange', 'sea', 'tulips', 'peak', 'leaf', 'parrot', 'sand', 'balloon'];
/** What each letter is made of, bright enough to read on black. */
const MADE = ['tulips', 'orange', 'leaf', 'peak', 'tulips', 'sea', 'peak', 'leaf', 'tulips', 'orange', '', 'sea', 'peak', 'tulips'];

type Lit = {made: string; dot: boolean};
const lit = new Map<string, Lit>();
const pivot = {c: 0, r: 0};
['launch', 'film kit'].forEach((line, l) => {
  const wide = [...line].reduce((n, ch) => n + (ch === ' ' ? 2 : GLYPH[ch][0].length + 1), -1);
  let c = -Math.floor(wide / 2);
  [...line].forEach((ch, k) => {
    if (ch === ' ') return void (c += 2);
    const n = l * 6 + k;
    GLYPH[ch].forEach((row, y) =>
      [...row].forEach((v, x) => {
        if (v === '.') return;
        lit.set(`${c + x},${2 + l * 8 + y}`, {made: v === 'o' ? 'melon' : MADE[n % MADE.length], dot: v === 'o'});
        if (v === 'o' && !pivot.r) Object.assign(pivot, {c: c + x, r: 2 + l * 8 + y});
      }),
    );
    c += GLYPH[ch][0].length + 1;
  });
});
const at = (c: number, r: number) => [W / 2 + c * P, (r + 0.5) * P] as const;
const [PX, PY] = at(pivot.c, pivot.r);

// the rendered button on the frame this shot starts from: its middle and its height
const FROM = {x: 1035, y: 531, tall: 638};
const SPRITE = 1.5; // a cut-out's square, in pitches: the button fills 0.86 of it
const Z0 = FROM.tall / (P * SPRITE * 0.858);

const FULL = 15;
const zoom = (f: number) => Math.exp(Math.log(Z0) * (1 - ramp(f, E.turn, FULL, ease.inOut)));
const far = (c: number, r: number) => Math.hypot(c - pivot.c, r - pivot.r);
/** When a pixel first turns up: as the frame reaches it. */
const born = (d: number, k: number) => 0.5 + Math.min(6.5, 1.5 * Math.log2(1 + d)) + k * 1.5;
const dark = (d: number) => 11 + d * 0.32;

const useImages = (list: string[]) => {
  const [got, set] = React.useState<Record<string, HTMLImageElement> | null>(null);
  const [wait] = React.useState(() => delayRender('the pixels of the last card'));
  React.useEffect(() => {
    const load = (src: string) =>
      new Promise<HTMLImageElement>((ok, no) => {
        const im = new Image();
        im.onload = () => ok(im);
        im.onerror = no;
        im.src = staticFile(src);
      });
    Promise.all(list.map(async (s) => [s, await (s.includes('|') ? load(s.split('|')[0]).catch(() => load(s.split('|')[1])) : load(s))] as const)).then((all) => {
      set(Object.fromEntries(all));
      requestAnimationFrame(() => continueRender(wait));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return got;
};

/** Black the way a wall is black at night: a little light falls on it from the upper left, and it has a tooth. */
const wall = () => {
  const cv = document.createElement('canvas');
  [cv.width, cv.height] = [W, H];
  const g = cv.getContext('2d')!;
  const light = g.createRadialGradient(W * 0.36, H * 0.2, 60, W * 0.42, H * 0.36, W * 0.78);
  [[0, '#242126'], [0.35, '#19171B'], [0.7, '#100F12'], [1, '#0A090B']].forEach(([t, c]) => light.addColorStop(t as number, c as string));
  g.fillStyle = light;
  g.fillRect(0, 0, W, H);
  const px = g.getImageData(0, 0, W, H);
  let s = 7;
  for (let i = 0; i < px.data.length; i += 4) {
    s = (s * 16807) % 2147483647;
    const n = (s / 2147483647 - 0.5) * 9;
    px.data[i] += n;
    px.data[i + 1] += n;
    px.data[i + 2] += n;
  }
  g.putImageData(px, 0, 0);
  return cv;
};

/** The same cut-outs with the light on: a pixel that is lit has to read on black. */
const shone = new WeakMap<object, Record<string, HTMLCanvasElement>>();
const bright = (im: Record<string, HTMLImageElement>) => {
  const have = shone.get(im);
  if (have) return have;
  const all = Object.fromEntries(
    STUFF.map((s) => {
      const cv = document.createElement('canvas');
      [cv.width, cv.height] = [130, 130];
      const g = cv.getContext('2d')!;
      g.filter = GLOW[s] ?? 'brightness(1.3) saturate(1.2)';
      g.imageSmoothingQuality = 'high';
      g.drawImage(im[`press/cut/${s}.webp`], 0, 0, 130, 130);
      return [s, cv];
    }),
  );
  shone.set(im, all);
  return all;
};
const GLOW: Record<string, string> = {leaf: 'brightness(1.75) saturate(1.1)', sea: 'brightness(1.5) saturate(1.7)', melon: 'brightness(1.2)', peak: 'brightness(1.4)'};

/** Rows the words stand in: no pixels there. */
const quiet = (r: number) => r >= 19;

const Screen: React.FC<{f: number}> = ({f}) => {
  const rate = React.useContext(RateContext);
  const start = rate === 2 ? `press/3d/marks-4k60/0289.jpg|press/3d/marks/0145.webp` : 'press/3d/marks/0145.webp';
  const im = useImages([start, ...STUFF.map((s) => `press/cut/${s}.webp`)]);
  const ref = React.useRef<HTMLCanvasElement>(null);
  const night = React.useMemo(() => wall(), []);

  React.useLayoutEffect(() => {
    const out2d = ref.current?.getContext('2d');
    if (!out2d || !im) return;
    const cut = (s: string) => im[`press/cut/${s}.webp`];
    const lamp = bright(im);
    const paint = (g: CanvasRenderingContext2D, t: number) => {
      const z = zoom(t);
      const go = 1 - Math.log(z) / Math.log(Z0);
      const [ox, oy] = [lerp(FROM.x, PX, go), lerp(FROM.y, PY, go)];
      g.fillStyle = '#F6C93B';
      g.fillRect(0, 0, W, H);
      const s0 = z / Z0;
      if (t < dark(0) + 6) {
        // the rendered button, with the table it lies on, until it is the size of a pixel
        g.save();
        g.translate(ox, oy);
        g.scale(s0, s0);
        g.drawImage(im[start], -FROM.x, -FROM.y, W, H);
        g.restore();
      }
      const cells: [number, number, number, number, number][] = [];
      for (let r = 0; r < ROWS; r++)
        for (let c = -HALF; c <= HALF; c++) {
          const x = ox + (c - pivot.c) * P * z;
          const y = oy + (r - pivot.r) * P * z;
          if (x < -P * z || x > W + P * z || y < -P * z || y > H + P * z) continue;
          cells.push([c, r, x, y, far(c, r)]);
        }
      // the light goes out, one pixel's square after another
      if (t > dark(0)) {
        g.save();
        g.beginPath();
        for (const [, , x, y, d] of cells) {
          const h = ramp(t, dark(d), dark(d) + 7, ease.inOut) * (P * z + 1.5);
          if (h > 0) g.rect(x - h / 2, y - h / 2, h, h);
        }
        g.clip();
        g.drawImage(night, 0, 0);
        g.restore();
      }
      for (const [c, r, x, y, d] of cells) {
        const seed = c * 31 + r * 57;
        const me = lit.get(`${c},${r}`);
        const first = c === pivot.c && r === pivot.r;
        const b = born(d, rand(seed));
        const out = dark(d) + 1;
        // turns: it arrives from its edge, and turns over once as the light goes; the lit ones turn again when a wave passes
        const come = first ? 1 : ramp(t, b, b + 7, ease.out);
        const over = ramp(t, out, out + 10, ease.inOut);
        const waves = [E.wave[0] + (c + HALF) * 0.42, E.wave[1] + (HALF - c) * 0.42, E.wave[2] + d * 0.3, E.wave[3] + (c + HALF) * 0.36];
        const passed = waves.map((w) => ramp(t, w, w + 9, ease.inOut));
        const flips = over + (me && !me.dot ? passed.reduce((a, b) => a + b, 0) : 0);
        const face = Math.abs(Math.cos(Math.PI * flips)) * come;
        const near = waves.reduce((n, w) => Math.max(n, swell(t, w + 3, 3.2)), 0);
        if (first && t < dark(0) + 6) continue;
        if (over > 0.5 && !me) {
          if (quiet(r)) continue;
          const size = P * z * (0.2 + 0.3 * near) * ramp(over, 0.5, 1, ease.out);
          g.fillStyle = `rgb(${52 + 90 * near},${48 + 78 * near},${54 + 70 * near})`;
          g.beginPath();
          g.moveTo(x - size * 0.4, y - size * 0.5);
          g.lineTo(x + size * 0.48, y);
          g.lineTo(x - size * 0.4, y + size * 0.5);
          g.fill();
          continue;
        }
        const made = over > 0.5 && me ? me.made : STUFF[Math.floor(rand(seed + 3) * STUFF.length)];
        const w = P * z * SPRITE * (me && over > 0.5 ? 1.02 + 0.1 * near : 0.66) * come;
        g.save();
        g.translate(x, y);
        g.scale(1, Math.max(0.02, face));
        g.drawImage(me && over > 0.5 ? lamp[made] : cut(made), -w * 0.53, -w / 2, w, w);
        g.restore();
      }
    };
    // an open shutter: the snap back is a real blur, so nothing steps
    if (f <= E.turn || f >= FULL) return paint(out2d, f);
    const one = document.createElement('canvas');
    [one.width, one.height] = [W, H];
    const g1 = one.getContext('2d')!;
    for (let k = 0; k < 14; k++) {
      paint(g1, f + (0.5 * (k + 0.5)) / 14);
      out2d.globalAlpha = 1 / (k + 1);
      out2d.drawImage(one, 0, 0);
    }
    out2d.globalAlpha = 1;
  }, [f, im, night, start]);
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />;
};

/** A line in which every letter has a cell of its own and turns up in it the way the pixels do. */
const Line: React.FC<{f: number; text: string; from: number; x: number; y: number; cell: number; rate: number; color: string}> = ({f, text, from, x, y, cell, rate, color}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: TECH, fontWeight: 560, fontSize: cell * 1.43, lineHeight: `${cell * 2}px`, height: cell * 2, color, whiteSpace: 'pre'}}>
    {[...text].map((ch, i) => (
      <span key={i} style={{position: 'absolute', left: i * cell, width: cell, textAlign: 'center', transform: `scaleY(${ramp(f, from + i * rate, from + i * rate + 6, ease.out)})`}}>
        {ch}
      </span>
    ))}
  </div>
);

const CLONE = 'git clone https://github.com/AbdiAreys/launch-film-kit';
const CELL = 29;

export const Name: React.FC = () => {
  const f = useCurrentFrame();
  const open = ramp(f, E.clone - 10, E.clone + 2, ease.out);
  const wide = (CLONE.length + 5) * CELL;
  const left = (W - wide) / 2;
  const typed = Math.min(CLONE.length, Math.max(0, (f - E.clone - 1) / 0.5 + 1));
  const say = 'Your AI agent makes your launch film.';
  const free = 'Free and open source.';
  return (
    <AbsoluteFill>
      <Screen f={f} />
      <Line f={f} text={say} from={E.line} x={(W - say.length * P) / 2} y={19.1 * P} cell={P} rate={0.35} color={C.cream} />
      <Line f={f} text={free} from={E.free} x={(W - free.length * P) / 2} y={21.1 * P} cell={P} rate={0.35} color="#F6C93B" />
      <div style={{position: 'absolute', left, top: 24.1 * P, width: wide, height: 108, background: '#1D1B20', boxShadow: 'inset 0 0 0 2px #35323A', borderRadius: 6, clipPath: `inset(0 ${(1 - open) * 50}% 0 ${(1 - open) * 50}%)`}}>
        <Img src={staticFile('press/cut/melon.webp')} style={{position: 'absolute', left: CELL * 0.6, top: 24, width: 60, height: 60}} />
        <div style={{position: 'absolute', left: CELL * (3.2 + typed), top: 32, width: CELL * 0.72, height: 44, background: '#F6C93B', opacity: typed < CLONE.length || Math.floor((f - E.clone) / 12) % 2 === 0 ? 1 : 0}} />
        <Line f={f} text={CLONE} from={E.clone + 1} x={CELL * 3} y={54 - CELL} cell={CELL} rate={0.5} color={C.cream} />
      </div>
    </AbsoluteFill>
  );
};
