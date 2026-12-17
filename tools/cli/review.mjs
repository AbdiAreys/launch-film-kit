// npm run review -- <film> [...]: hands everything to tools/study/review.mjs, which has its own --help.
import {forward} from './lib.mjs';

forward('tools/study/review.mjs', process.argv.slice(2));
