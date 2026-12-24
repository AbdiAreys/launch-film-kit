// What this computer can make. Rendered 3D is an extra, so it is offered only where it would not take a night, and a small
// computer gets a smaller render instead of a slower one. Numbers in, words out, so it can be tested without the machine.
import os from 'node:os';
import {blenderOk, capture, findBlender, which} from './lib.mjs';

export const GPU_MIN_GB = 6;
export const MAC_MIN_GB = 16;

/** The computer as numbers. An NVIDIA card is the only one that says how much memory it has. */
export const readMachine = () => {
  const smi = which('nvidia-smi');
  const out = smi ? capture(smi, ['--query-gpu=name,memory.total', '--format=csv,noheader,nounits']) : null;
  const [name, mib] = out?.ok ? out.out.trim().split('\n')[0].split(',').map((s) => s.trim()) : [];
  return {
    gpu: name || null,
    vram: Number(mib) ? Math.round(Number(mib) / 1024) : 0,
    mac: process.platform === 'darwin' && os.arch() === 'arm64',
    ram: Math.round(os.totalmem() / 2 ** 30),
    cores: os.cpus().length,
    blender: findBlender(),
  };
};

/** {ok, why}: is rendered 3D worth offering here? "no" costs a film nothing: every film is whole without it. */
export const canRender3d = ({gpu, vram, mac, ram, blender}) => {
  if (!gpu && !mac) return {ok: false, why: 'no graphics card that was tested with it (NVIDIA or Apple silicon)'};
  if (gpu && vram < GPU_MIN_GB) return {ok: false, why: `${gpu} has ${vram} GB of memory, and a lit scene wants ${GPU_MIN_GB} or more`};
  if (!gpu && ram < MAC_MIN_GB) return {ok: false, why: `${ram} GB of memory, shared with the graphics; it wants ${MAC_MIN_GB} or more`};
  if (!blender) return {ok: false, why: 'Blender is not installed. The computer could do it'};
  if (!blenderOk(blender.version)) return {ok: false, why: `Blender ${blender.version.text} is too old`};
  return {ok: true, why: `${gpu ?? 'Apple silicon'}. Still only when the owner asks: a few seconds of it take hours`};
};

/** True when a full-size render would be a long wait: `npm run render -- <film> --light` is made for these. */
export const isSmall = ({cores, ram}) => cores < 8 || ram < 12;
