// npm run voice -- <film> ...: hands every argument to tools/sound/voice.mjs.
import {forward} from './lib.mjs';

forward('tools/sound/voice.mjs', process.argv.slice(2));
