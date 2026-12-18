import type {FilmModule} from '../../src/engine/film';
import {Film} from './Film';
import {TIMING} from './timing';

export default {
  id: 'hush',
  Film,
  timing: TIMING,
} satisfies FilmModule;
