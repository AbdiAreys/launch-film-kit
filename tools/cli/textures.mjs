// node tools/cli/textures.mjs <film>
// Renders the film's `stills` (films/<film>/index.ts) to public/<film>/textures/<name>.png, for Blender to print on
// paper, cards and screens. Run it again after changing any of them, then re-render the 3D shots that use them.
import fs from 'node:fs';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {getCompositions, openBrowser, renderStill} from '@remotion/renderer';
import {ROOT, scan} from './scan.mjs';

const film = process.argv[2] ?? 'cairn';
scan();
const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src', 'index.ts'), publicDir: path.join(ROOT, 'public')});
const browser = await openBrowser('chrome');
const prefix = `${film}-still-`;
const stills = (await getCompositions(serveUrl, {puppeteerInstance: browser})).filter((c) => c.id.startsWith(prefix));
const dir = path.join(ROOT, 'public', film, 'textures');
fs.mkdirSync(dir, {recursive: true});
for (const composition of stills) {
  const output = path.join(dir, `${composition.id.slice(prefix.length)}.png`);
  await renderStill({serveUrl, composition, output, imageFormat: 'png', puppeteerInstance: browser});
  console.log(`${path.relative(ROOT, output)} ${composition.width}x${composition.height}`);
}
await browser.close({silent: true});
if (!stills.length) console.log(`${film} has no stills: add them to films/${film}/index.ts`);
