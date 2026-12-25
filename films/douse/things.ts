// What lies on the table. Each thing is a height for every point of it, lit from the side the lamp is on, and made once. The same light is
// on all of them, and every one of them throws a shadow away from the lamp: that is what makes them lie there.
import {allThings, type Pen, type Point3, sheet, solid} from './solid.ts';
import {rand} from '../../src/engine/motion.ts';
import {CUP, LID, PENCIL, PHONE} from './place.ts';
import {C, F, type Rgb} from './theme.ts';
import {CLOCK, NAME, WANTS} from './words.ts';

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** how far inside a rounded box, more than 0 inside */
const inside = (x: number, y: number, w: number, h: number, r: number) => {
  const [qx, qy] = [Math.abs(x) - w / 2 + r, Math.abs(y) - h / 2 + r];
  return r - Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - Math.min(0, Math.max(qx, qy));
};
/** the height of an edge that is rounded over `r` */
const round = (d: number, r: number) => r * Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, Math.max(0, d / r))) ** 2));

/** Enamelled steel, felt under the rim, and a turned beech knob to lift it by. */
const lid = () => {
  const {w, h} = LID;
  const KNOB = {y: 0, r: 31};
  return solid(w + 8, h + 8, (x, y): Point3 | null => {
    const d = inside(x, y, w, h, w / 2);
    if (d <= 0) return null;
    const k = Math.hypot(x, y - KNOB.y);
    if (k < KNOB.r) {
      const ring = 0.94 + 0.06 * Math.sin(Math.hypot(x + 60, y * 0.35) * 0.9);
      return {z: 70 + round(KNOB.r - k, 17) - 5 * Math.exp(-((k / 11) ** 2)), rgb: [C.wood[0] * ring, C.wood[1] * ring, C.wood[2] * ring], gloss: 0.12, tight: 14};
    }
    // the knob's own shadow on the lid
    const s = Math.hypot(x - 13, y - KNOB.y - 15);
    const dark = 1 - 0.5 * Math.min(1, Math.max(0, (KNOB.r + 9 - s) / 16));
    const rim = d < 4 ? 0.62 + 0.095 * d : 1;
    const z = round(d, 15) + 15 * Math.sin((Math.min(1, d / (w / 2)) * Math.PI) / 2);
    return {z, rgb: [C.lid[0] * dark * rim, C.lid[1] * dark * rim, C.lid[2] * dark * rim], gloss: 0.2 * dark, tight: 16};
  }, (g) => {
    // the name is pressed into the enamel
    g.textAlign = 'center';
    g.font = `560 41px ${F.voice}`;
    // the far wall catches the lamp, the near one is dark, and the bottom lies in shadow
    for (const [off, ink] of [[1.7, 'rgba(255,196,172,.9)'], [-0.9, 'rgba(70,4,0,.8)'], [0, '#7A0F06']] as const) {
      g.fillStyle = ink;
      g.fillText(NAME, off, 152 + off);
    }
  });
};

/** Tea, in a cup, on its saucer. */
const cup = () =>
  solid(CUP.r * 2 + 8, CUP.r * 2 + 8, (x, y): Point3 | null => {
    const r = Math.hypot(x, y);
    if (r > CUP.r) return null;
    const tea = 66;
    if (r < tea) {
      const deep = Math.min(1, (tea - r) / 16);
      const under = Math.min(1, Math.max(0, (Math.hypot(x + 15, y + 17) - tea + 24) / 26)); // the wall of the cup shades the side near the lamp
      return {z: 40 + (r > tea - 3 ? 2 : 0), rgb: mix(mix([214, 124, 44], C.tea, deep), [52, 20, 6], 0.6 * under * Math.min(1, Math.max(0, (18 - x - y) / 60))), gloss: 0.5, tight: 60};
    }
    if (r < 77) return {z: 58 + round(Math.min(77 - r, r - tea), 5.5), rgb: C.china, gloss: 0.4, tight: 30};
    const [hx, hy] = [(x + y) * 0.7071, (y - x) * 0.7071]; // the handle points down to the right
    const grip = 11 - Math.hypot(hx - Math.min(112, Math.max(70, hx)), hy);
    if (grip > 0) return {z: 46 + round(grip, 11), rgb: C.china, gloss: 0.4, tight: 30};
    const cast = Math.hypot(x - 16, y - 19);
    const dark = 1 - 0.42 * Math.min(1, Math.max(0, (92 - cast) / 26));
    const dish = 9 + 10 * ((r - 77) / (CUP.r - 77)) ** 2;
    return {z: r > CUP.r - 5 ? 14 + round(CUP.r - r, 5) : dish, rgb: [C.china[0] * dark, C.china[1] * dark, C.china[2] * dark], gloss: 0.3 * dark, tight: 24};
  }, (g) => {
    g.strokeStyle = `rgb(${C.cloth.join(',')})`;
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(0, 0, CUP.r - 9, 0, 7);
    g.stroke();
  });

/** A pencil that was used: the point to the left, the wood where the knife went, black lacquer, a brass end. */
const pencil = () => {
  const {long} = PENCIL;
  return solid(long + 6, 30, (x, y): Point3 | null => {
    const u = x + long / 2;
    const half = Math.min(10, u * 0.21);
    if (u < 0 || u > long || Math.abs(y) > half) return null;
    const side = Math.floor((y + 10) / 6.7);
    const wave = 47 + 4 * Math.abs(Math.sin((y + 10) * 0.47));
    const rgb: Rgb = u < 15 ? [44, 44, 48] : u < wave ? mix(C.wood, [180, 130, 80], 0.3 * rand(Math.floor(y * 1.3) + 90)) : u > long - 26 ? [206, 164, 84] : [34, 33, 38];
    return {z: u < wave ? 20 * Math.sqrt(1 - (y / (half + 0.4)) ** 2) * (half / 10) : 9 + [0, 5, 1][side] - (side - 1) * 0.1 * (y - 0), rgb, gloss: 0.4, tight: 18};
  });
};

/** Reading glasses, folded. Wire and two lenses, drawn as lines: they are thinner than a height can show. */
const specs = () => {
  const [w, h] = [380, 150];
  const g = sheet(w, h);
  const wire = (path: () => void, wide = 5) => {
    g.lineCap = g.lineJoin = 'round';
    for (const [dx, dy, lw, ink] of [[0, 0, wide, '#3A2A1C'], [-0.6, -0.8, wide * 0.55, '#8A6236'], [-1, -1.3, wide * 0.22, '#F0CF98']] as const) {
      g.save();
      g.translate(dx, dy);
      g.lineWidth = lw;
      g.strokeStyle = ink;
      g.beginPath();
      path();
      g.stroke();
      g.restore();
    }
  };
  wire(() => { g.moveTo(-168, -30); g.quadraticCurveTo(-40, 58, 150, 44); });
  wire(() => { g.moveTo(168, -30); g.quadraticCurveTo(50, 66, -146, 52); });
  for (const s of [-1, 1]) {
    const lens = () => g.ellipse(s * 88, -12, 70, 52, 0, 0, 7);
    g.beginPath();
    lens();
    const shine = g.createLinearGradient(s * 88 - 60, -60, s * 88 + 50, 40);
    [[0, 0.3], [0.32, 0.04], [0.36, 0.2], [0.48, 0.03], [1, 0.1]].forEach(([at, a]) => shine.addColorStop(at, `rgba(255,255,255,${a})`));
    g.fillStyle = shine;
    g.fill();
    wire(() => { g.moveTo(s * 88 + 70, -12); lens(); });
  }
  wire(() => { g.moveTo(-20, -22); g.quadraticCurveTo(0, -40, 20, -22); });
  return g.canvas;
};

/** The body of the phone. What it shows is drawn on every frame, because it changes. */
const phone = () =>
  solid(PHONE.w + 6, PHONE.h + 6, (x, y): Point3 | null => {
    const d = inside(x, y, PHONE.w, PHONE.h, PHONE.round);
    if (d <= 0) return null;
    return {z: 14 + round(d, 4), rgb: d < 3.4 ? [148, 150, 156] : C.glass, gloss: d < 3.4 ? 0.5 : 0.12, tight: 20};
  });

export const makeThings = () => allThings({lid: lid(), cup: cup(), pencil: pencil(), specs: specs(), phone: phone()});

/** The lock screen. `shown` is how many messages have come, and `fresh` 0 to 1 how far the newest is in: the others make room for it. */
export const drawScreen = (g: Pen, shown: number, fresh: number, light: number) => {
  if (light <= 0) return;
  const [w, h] = [PHONE.w - 11, PHONE.h - 11];
  g.save();
  g.globalAlpha *= Math.min(1, light * 1.5);
  g.beginPath();
  g.roundRect(-w / 2, -h / 2, w, h, PHONE.round - 6);
  g.clip();
  g.fillStyle = '#DCE8FA';
  g.fillRect(-w / 2, -h / 2, w, h);
  g.fillStyle = '#10141F';
  g.textAlign = 'center';
  g.font = `500 47px ${F.phone}`;
  g.fillText(CLOCK, 0, -h / 2 + 76);
  g.textAlign = 'left';
  const row = 45;
  for (let i = 0; i < Math.min(shown, 6); i++) {
    const [who, what] = WANTS[shown - 1 - i];
    const y = -h / 2 + 108 + (i - (1 - fresh)) * row;
    g.save();
    if (i === 0) g.globalAlpha *= fresh;
    g.fillStyle = '#FFFFFF';
    g.beginPath();
    g.roundRect(-w / 2 + 9, y, w - 18, row - 6, 10);
    g.fill();
    g.fillStyle = '#10141F';
    g.font = `650 11.5px ${F.phone}`;
    g.fillText(who, -w / 2 + 19, y + 16.5);
    g.fillStyle = '#4C5568';
    g.font = `450 11.5px ${F.phone}`;
    g.fillText(what, -w / 2 + 19, y + 31);
    g.restore();
  }
  g.restore();
};
