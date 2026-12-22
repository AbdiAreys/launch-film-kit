// npm run sound -- <film> ...: hands every argument to the sound tools' one entry, tools/sound/sound.mjs.
import {forward} from './lib.mjs';

forward('tools/sound/sound.mjs', process.argv.slice(2));
