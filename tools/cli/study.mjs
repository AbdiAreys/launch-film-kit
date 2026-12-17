// npm run study -- <film> ref1.mp4 ...: hands everything to tools/study/study.mjs, which has its own --help.
import {forward} from './lib.mjs';

forward('tools/study/study.mjs', process.argv.slice(2));
