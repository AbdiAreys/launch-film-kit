import type {FilmModule} from '../../src/engine/film';
import {Film} from './Film';
import {IDEAS} from './ideas';
import {TIMING} from './timing';

export default {
  id: 'paloma',
  Film,
  timing: TIMING,
  stills: Object.fromEntries(Object.entries(IDEAS).map(([name, component]) => [`idea-${name}`, {component, width: 1920, height: 1080}])),
} satisfies FilmModule;
