// npm run sound -- [film] ...: the sound tools' one entry. This only finds it and passes every argument on, so the
// sound tools can change without this file changing.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, die, forward, rel} from './lib.mjs';

const entries = ['sound.mjs', 'cli.mjs', 'index.mjs', 'run.mjs', 'main.mjs'].map((n) => path.join(ROOT, 'tools', 'sound', n));
const entry = entries.find((p) => fs.existsSync(p));
if (!entry) {
  const mine = fs.readdirSync(path.join(ROOT, 'tools', 'sound')).filter((f) => f.endsWith('.mjs'));
  die(`tools/sound has no single entry yet (looked for ${entries.map((p) => path.basename(p)).join(', ')}). The scripts there can be run one by one: ${mine.join(', ')}.`);
}
forward(rel(entry), process.argv.slice(2));
