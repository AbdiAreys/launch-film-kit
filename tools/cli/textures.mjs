// npm run textures -- [film]: the film's `stills` (films/<film>/index.ts) as PNGs, for Blender to print on paper, cards
// and screens.
import fs from 'node:fs';
import path from 'node:path';
import {CHROMIUM, ROOT, cli, needDeps, pickFilm, rel} from './lib.mjs';
import {bundleFilm} from './remotion.mjs';

const {positionals} = cli(`
npm run textures -- [film]

Renders each of the \`stills\` in films/<film>/index.ts to public/<film>/textures/<name>.png, for Blender to print on
paper, cards and screens. Run it again after changing one of them, then re-render the 3D shots that use it.
`);
const {film} = pickFilm(positionals);
needDeps();
const {getCompositions, openBrowser, renderStill} = await import('@remotion/renderer');
const serveUrl = await bundleFilm(film);
const browser = await openBrowser('chrome', {chromiumOptions: CHROMIUM});
const prefix = `${film}-still-`;
const stills = (await getCompositions(serveUrl, {puppeteerInstance: browser})).filter((c) => c.id.startsWith(prefix));
const dir = path.join(ROOT, 'public', film, 'textures');
fs.mkdirSync(dir, {recursive: true});
for (const composition of stills) {
  const output = path.join(dir, `${composition.id.slice(prefix.length)}.png`);
  await renderStill({serveUrl, composition, output, imageFormat: 'png', puppeteerInstance: browser});
  console.log(`${rel(output)} ${composition.width}x${composition.height}`);
}
await browser.close({silent: true});
if (!stills.length) console.log(`${film} has no stills. Add them to films/${film}/index.ts.`);
