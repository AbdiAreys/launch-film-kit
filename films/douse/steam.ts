// Steam over the tea, which nobody saw while the phone was on. Three threads of soft puffs that rise towards the camera, so they grow and
// thin out, and the shadow they throw away from the lamp, over the cloth and the corner of the page.
import {rand} from '../../src/engine/motion.ts';
import {CUP} from './place.ts';
import type {Pen} from './solid.ts';

const puff = (ink: string) => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const soft = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let i = 0; i <= 8; i++) soft.addColorStop(i / 8, `rgba(${ink},${Math.exp(-((i / 3.4) ** 2)) * (1 - i / 8)})`);
  g.fillStyle = soft;
  g.fillRect(0, 0, 128, 128);
  return c;
};
let inks: HTMLCanvasElement[] | undefined;

const THREADS = 3;
const PUFFS = 64;
const LIFE = 130; // frames from the tea until it is gone

export const drawSteam = (g: Pen, f: number, much: number) => {
  inks ??= [puff('10,14,40'), puff('255,250,240')];
  const before = g.globalAlpha;
  for (const light of [0, 1]) {
    for (let t = 0; t < THREADS; t++) {
      for (let i = 0; i < PUFFS; i++) {
        const age = (((f + (i * LIFE) / PUFFS) % LIFE) + LIFE) % LIFE / LIFE;
        const born = (f - age * LIFE) / 30; // what the air did when it left the cup, in seconds
        const curl = Math.sin(born * 0.8 + t * 2.1 + 3 * age) * 58 * age + Math.sin(born * 1.3 + t * 4.4 - 3 * age) * 18 * age;
        const start = 34 * (rand(t + 640) - 0.5);
        const x = CUP.x + start + 46 * (t - 1) * (0.35 + 0.5 * age) + curl + 70 * age;
        const y = CUP.y + 8 + 190 * age + curl * 0.35;
        const size = 22 + 66 * age;
        const thick = Math.sin(Math.PI * Math.min(1, age * 4) / 2) * (1 - age) ** 1.4;
        // higher steam throws its shadow further
        const off = light ? 0 : 46 + 210 * age;
        const wind = light ? 0 : 0.9 * curl; // the shadow of a curl lies on its side
        g.globalAlpha = before * much * thick * (light ? 0.13 : 0.1);
        g.drawImage(inks[light], x + off * 1.05 + 0.5 * wind - size / 2, y + off * 0.62 - 0.9 * wind - size / 2, size, size);
      }
    }
  }
  g.globalAlpha = before;
};
