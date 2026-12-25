import type {FilmModule} from '../../src/engine/film';
import {Film} from './Film';
import {TIMING} from './timing';

export default {id: 'nodalong', Film, timing: TIMING} satisfies FilmModule;
