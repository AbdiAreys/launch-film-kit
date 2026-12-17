import type {FilmModule} from '../../src/engine/film';
import {Film} from './Film';
import {CARD_H, CARD_W, DecisionCard} from './ui/DecisionCard';
import {PAPERS} from './ui/papers';
import {TIMING} from './timing';

export default {
  id: 'cairn',
  Film,
  timing: TIMING,
  // what Blender prints on paper: npm run textures writes these to public/cairn/textures/
  stills: {
    receipt: {component: DecisionCard, width: CARD_W, height: CARD_H},
    ...Object.fromEntries(PAPERS.map((component, i) => [`card-${i + 1}`, {component, width: 1000, height: 1300}])),
  },
} satisfies FilmModule;
