// npm run doctor: looks at this machine and says what each missing thing would cost you. Exit 1 only when something
// every film needs is missing; the rest only limits one step.
import fs from 'node:fs';
import {ROOT, blenderOk, capture, cli, depsInstalled, which} from './lib.mjs';
import {canRender3d, isSmall, readMachine} from './machine.mjs';
import {pickEngine} from '../study/gemini.mjs';

cli(`
npm run doctor

Checks Node, ffmpeg, the installed packages, Remotion's browser and free disk (all needed), then the tools some
steps need (uv, a GPU), whether this computer should be asked for rendered 3D at all, and which services have a key (shown only as "set" or "not set"; no
value is ever printed).
Exits 1 only when a needed thing is missing.
`);

const rows = [];
let broken = 0;
const row = (level, what, detail, cost) => {
  rows.push({level, what, detail, cost});
  if (level === 'missing') broken++;
};

// ---- needed for every film
const [major, minor] = process.versions.node.split('.').map(Number);
row(major > 22 || (major === 22 && minor >= 18) ? 'ok' : 'missing', 'Node', process.version, 'Needs 22.18 or newer: the film files are read directly.');

for (const tool of ['ffmpeg', 'ffprobe']) {
  const exe = which(tool);
  const v = exe && capture(exe, ['-version']).out.split('\n')[0].match(/version (\S+)/);
  row(exe ? 'ok' : 'missing', tool, v ? v[1] : exe ? 'found' : '', `Without ${tool} nothing can be checked, mixed or encoded. Install ffmpeg (brew install ffmpeg, winget install ffmpeg, apt install ffmpeg).`);
}

row(depsInstalled() ? 'ok' : 'missing', 'Packages', depsInstalled() ? 'installed' : '', 'Run: npm ci');

if (depsInstalled()) {
  try {
    const {ensureBrowser, openBrowser} = await import('@remotion/renderer');
    await ensureBrowser();
    const b = await openBrowser('chrome');
    await b.close({silent: true});
    row('ok', "Remotion's browser", 'starts', '');
  } catch (e) {
    row('missing', "Remotion's browser", 'does not start', `Nothing can be rendered. ${String(e.message).split('\n')[0]}`);
  }
} else row('missing', "Remotion's browser", 'not tried', 'Install the packages first.');

const machine = readMachine();
const {blender, gpu} = machine;
row(isSmall(machine) ? 'warn' : 'ok', 'Size', `${machine.cores} threads, ${machine.ram} GB of memory`, 'A full-size render will be slow. Render with: npm run render -- <film> --light (720p). The film is the same.');
const could = canRender3d(machine);
row(blender && blenderOk(blender.version) ? 'ok' : 'extra', 'Blender', blender ? `${blender.version.text}${blenderOk(blender.version) ? '' : ', too old'}` : 'not found', 'Not needed.');
row(could.ok ? 'ok' : 'extra', 'Rendered 3D', could.ok ? `possible: ${could.why}` : 'no', `Do not offer it here: ${could.why}. Make the film flat, with photographs where a thing is real. Nothing is lost.`);

try {
  const s = fs.statfsSync(ROOT);
  const gb = (s.bavail * s.bsize) / 1e9;
  row(gb < 5 ? 'missing' : gb < 30 ? 'warn' : 'ok', 'Free disk', `${gb.toFixed(0)} GB`, gb < 5 ? 'A master needs several GB of working space.' : 'A 4K60 master wants about 30 GB while it renders.');
} catch {
  row('warn', 'Free disk', 'could not tell', '');
}

// ---- needed for some steps
const uv = which('uv');
row(uv ? 'ok' : 'warn', 'uv', uv ? capture(uv, ['--version']).out.trim().split(' ')[1] : 'not found', 'Without uv: no score (npm run sound), no photo tools. Install: https://docs.astral.sh/uv/');

const card = gpu || (machine.mac && 'Apple silicon');
row(card ? 'ok' : 'extra', 'GPU', card || 'none found', 'Flat films do not need one. If shaders draw black, set LAUNCH_GL=swiftshader.');
// a card is not enough on Linux: Chrome finds it only through this file, and without it every shader draws on the processor
if (gpu && process.platform === 'linux') {
  const dirs = ['/usr/share/glvnd/egl_vendor.d', '/etc/glvnd/egl_vendor.d'];
  const wired = dirs.some((d) => fs.existsSync(d) && fs.readdirSync(d).some((n) => /nvidia/i.test(n)));
  row(wired ? 'ok' : 'warn', 'GPU in Chrome', wired ? 'connected' : 'not connected', 'Chrome cannot find the card, so shaders draw on the processor, many times slower. On Google Colab run: bash tools/colab/setup.sh');
}

// ---- services
const set = (n) => Boolean(process.env[n]);
row(set('GEMINI_API_KEY') ? 'ok' : 'warn', 'GEMINI_API_KEY', set('GEMINI_API_KEY') ? 'set' : 'not set', 'Without it: no Gemini API engine (study falls back to astra, antigravity or app).');
row(set('OPENAI_API_KEY') ? 'ok' : 'warn', 'OPENAI_API_KEY', set('OPENAI_API_KEY') ? 'set' : 'not set', 'Without it: no Astra API engine (review and watch fall back to gemini, antigravity or app).');
const engineFor = (job) => pickEngine(process.env, {job});
row('ok', 'Engines', `study: ${engineFor('study')}, review: ${engineFor('review')}, watch: ${engineFor('watch')}; no key is still fine through app (paste packs)`, '');
row(set('ELEVENLABS_API_KEY') ? 'ok' : 'warn', 'ELEVENLABS_API_KEY', set('ELEVENLABS_API_KEY') ? 'set' : 'not set', 'Without it: the score and foley come from the free sampler, not ElevenLabs.');
row(set('UNSPLASH_ACCESS_KEY') ? 'ok' : 'warn', 'UNSPLASH_ACCESS_KEY', set('UNSPLASH_ACCESS_KEY') ? 'set' : 'not set', 'Without it: no Unsplash. Museums, NASA, Wikimedia Commons and Openverse need no key (docs/assets.md).');
for (const [key, place] of [['PEXELS_API_KEY', 'Pexels'], ['PIXABAY_API_KEY', 'Pixabay']]) row(set(key) ? 'ok' : 'extra', key, set(key) ? 'set' : 'not set (free)', `Without it: no ${place} in npm run footage. The Internet Archive and NASA need no key.`);

// ---- print
const mark = {ok: 'ok     ', warn: 'limited', extra: 'extra  ', missing: 'MISSING'};
const width = Math.max(...rows.map((r) => r.what.length));
for (const r of rows) {
  const tail = r.level === 'ok' ? '' : `  ${r.cost}`;
  console.log(`${mark[r.level]}  ${r.what.padEnd(width)}  ${r.detail}${tail}`);
}
console.log(broken ? `\n${broken} needed thing${broken > 1 ? 's are' : ' is'} missing.` : '\nEverything a film needs is here. "limited" lines only affect the step they name, and no film needs an "extra".');
process.exit(broken ? 1 : 0);
