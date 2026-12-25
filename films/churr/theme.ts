import type {Skin} from '../../src/engine/app/skin';
import {filmFonts} from '../../src/engine/fonts';
import type {Ramp} from '../../src/engine/picture';
import fonts from './fonts.json';

export const F = filmFonts('churr', fonts);

// Two hours of one wood. Nothing in the film has a colour of its own except the birds, and the red that says "here".
export const NIGHT: Skin = {ground: '#070c0c', panel: '#0e1615', raised: '#182321', line: '#25332f', ink: '#e8f0ea', soft: '#9db0a8', dim: '#64776f', accent: '#ff4a2e', onAccent: '#1c0502', good: '#7fd1a6', warn: '#ffb54a', voice: F.voice, detail: F.detail, corner: 16};
export const DAWN: Skin = {ground: '#eef1ec', panel: '#fbfcf9', raised: '#e2e8e2', line: '#ccd6ce', ink: '#141c1b', soft: '#4d5e59', dim: '#83948e', accent: '#e23a1d', onAccent: '#fff8f4', good: '#1e7a56', warn: '#b9770e', voice: F.voice, detail: F.detail, corner: 16};

export const WOOD_NIGHT: Ramp = [[0, '#020505'], [0.3, '#071110'], [0.62, '#17302d'], [0.86, '#3f6a63'], [1, '#8bb5aa']];
export const WOOD_DAWN: Ramp = [[0, '#1b2625'], [0.3, '#43544f'], [0.62, '#93a69e'], [0.86, '#d3ddd5'], [1, '#f1f4ee']];
// the same wood at the three hours the question asks about
export const WOOD_DUSK: Ramp = [[0, '#070505'], [0.3, '#1c0f0e'], [0.62, '#5a261c'], [0.86, '#c2603a'], [1, '#f0a676']];
export const WOOD_MIDNIGHT: Ramp = [[0, '#030507'], [0.3, '#0a1220'], [0.62, '#1c2f4c'], [0.86, '#47658f'], [1, '#93aacb']];
export const WOOD_LIGHT: Ramp = [[0, '#070c0a'], [0.3, '#1a2a22'], [0.62, '#4f7258'], [0.86, '#a9c08d'], [1, '#eef0c4']];
export const SONG_NIGHT: Ramp = [[0, '#070c0c', 0], [0.08, '#0d1b19', 0.6], [0.3, '#28524b', 1], [0.62, '#93c4b5', 1], [1, '#f6fff8', 1]];
export const SONG_RED: Ramp = [[0, '#ff4a2e', 0], [0.34, '#ff4a2e', 0], [0.6, '#ff4a2e', 0.9], [1, '#ffd9cc', 1]];
export const SONG_INK: Ramp = [[0, '#141c1b', 0], [0.3, '#141c1b', 0], [0.55, '#141c1b', 0.85], [1, '#141c1b', 1]];
export const SONG_INK_RED: Ramp = [[0, '#e23a1d', 0], [0.3, '#e23a1d', 0], [0.55, '#e23a1d', 0.9], [1, '#e23a1d', 1]];
