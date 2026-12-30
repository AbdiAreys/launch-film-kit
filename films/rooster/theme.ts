import type {Rig} from './Bird';
import CROP from './crop.json';
// The grounds come out of the bird or stand hard against it.
export const C = {sky: '#1FB8F4', pink: '#FF8FB4', yellow: '#FFC814', cobalt: '#1C35E0', red: '#D3203B', wine: '#8E0F2B', cream: '#FFF4DF', night: '#000000', ink: '#14110F', green: '#0FA37A'};

export const SUN: Rig = {src: 'rooster/photos/sun.webp', crop: CROP.sun, face: 1, base: [0.3, 1.05], neck: [0.52, 1.02], skull: [0.5, 0.52], head: [0.3, 0.5],
  hinge: [0.62, 0.43], upper: -0.42, lower: -0.08, comb: [[0.33, 0.36], [0.72, 0.325]], cuts: [0.395, 0.475, 0.53, 0.585, 0.63, 0.67, 0.7], soft: 0.022, shut: 0, wattle: [0.7, 0.49], swing: [0.71, 0.65], reach: 0.17, eye: [0.554, 0.414], lid: 0.032};
export const WHITE: Rig = {src: 'rooster/photos/white.webp', crop: CROP.white, face: -1, base: [0.85, 0.75], neck: [0.34, 0.66], skull: [0.62, 0.35], head: [0.28, 0.46],
  hinge: [0.47, 0.25], upper: -0.66, lower: 0.28, comb: [[0.44, 0.15], [0.72, 0.16]], cuts: [0.49, 0.53, 0.565, 0.6, 0.635, 0.67, 0.7], soft: 0.02, shut: 0.5, wattle: [0.47, 0.4], swing: [0.46, 0.45], reach: 0.08, eye: [0.558, 0.256], lid: 0.034};
export const BLACK: Rig = {src: 'rooster/photos/black.webp', crop: CROP.black, face: 1, base: [0.4, 1.05], neck: [0.42, 0.98], skull: [0.52, 0.38], head: [0.26, 0.44],
  hinge: [0.59, 0.315], upper: -0.24, lower: 0.05, comb: [[0.52, 0.19], [0.69, 0.235]], cuts: [0.54, 0.565, 0.59, 0.61, 0.63, 0.65, 0.67], soft: 0.012, shut: 0, wattle: [0.66, 0.37], swing: [0.69, 0.48], reach: 0.13, eye: [0.546, 0.264], lid: 0.026};
