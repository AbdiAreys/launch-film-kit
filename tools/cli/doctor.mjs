// npm run doctor: looks at this machine and says what each missing thing would cost you. Exit 1 only when something
// every film needs is missing; the rest only limits one step.
import fs from 'node:fs';
import os from 'node:os';
import {ROOT, blenderOk, browserOptions, capture, cli, depsInstalled, findBlender, ownBrowser, remotionCli, which} from './lib.mjs';
import {pickEngine} from '../study/gemini.mjs';

cli(`
npm run doctor

Checks Node, ffmpeg, the installed packages, the browser that draws the film and free disk (all needed), then the network and the tools some
steps need (uv, Blender for rendered 3D, a GPU) and which services have a key (shown only as "set" or "not set"; no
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
    const {openBrowser} = await import('@remotion/renderer');
    // in a process of its own: after a download that failed, Remotion opens no browser at all in the same one
    if (!ownBrowser()) capture(process.execPath, [remotionCli(), 'browser', 'ensure'], {cwd: ROOT});
    const options = browserOptions();
    const b = await openBrowser('chrome', options);
    await b.close({silent: true});
    row('ok', 'Browser', `${options.browserExecutable ?? "Remotion's own"} starts`, '');
  } catch (e) {
    row('missing', 'Browser', 'does not start', `Nothing can be rendered. On a bare Linux machine run: bash tools/cloud/setup.sh. ${String(e.message).split('\n')[0]}`);
  }
} else row('missing', 'Browser', 'not tried', 'Install the packages first.');

const blender = findBlender();
const getBlender = 'Only for films with rendered 3D, which go in when the owner asks. Install 4.2 or newer (free) from https://www.blender.org/download/ or set BLENDER to its path.';
row(blender && blenderOk(blender.version) ? 'ok' : 'warn', 'Blender', blender ? `${blender.version.text}${blenderOk(blender.version) ? '' : ', too old'}` : 'not found', getBlender);

try {
  const s = fs.statfsSync(ROOT);
  const gb = (s.bavail * s.bsize) / 1e9;
  row(gb < 5 ? 'missing' : gb < 30 ? 'warn' : 'ok', 'Free disk', `${gb.toFixed(0)} GB`, gb < 5 ? 'A master needs several GB of working space.' : 'A 4K60 master wants about 30 GB while it renders.');
} catch {
  row('warn', 'Free disk', 'could not tell', '');
}

// ---- needed for some steps
const sites = {fonts: 'https://cdn.jsdelivr.net/', 'old pictures': 'https://commons.wikimedia.org/', photographs: 'https://api.unsplash.com/'};
const reached = await Promise.all(Object.values(sites).map((url) => fetch(url, {method: 'HEAD', signal: AbortSignal.timeout(6000)}).then(() => true, () => false)));
const blocked = Object.keys(sites).filter((_, i) => !reached[i]);
row(blocked.length ? 'warn' : 'ok', 'Network', blocked.length ? `cannot reach the ${blocked.join(', ')}` : 'reaches the fonts and pictures', 'The film is left with what is already in the kit. On a cloud machine its owner can open the network: docs/cloud.md.');

const uv = which('uv');
row(uv ? 'ok' : 'warn', 'uv', uv ? capture(uv, ['--version']).out.trim().split(' ')[1] : 'not found', 'Without uv: no score (npm run sound), no photo tools. Install: https://docs.astral.sh/uv/');

const smi = which('nvidia-smi');
const gpu = smi && capture(smi, ['--query-gpu=name', '--format=csv,noheader']).out.trim().split('\n')[0];
const mac = process.platform === 'darwin' && os.arch() === 'arm64' ? 'Apple silicon' : null;
row(gpu || mac ? 'ok' : 'warn', 'GPU', gpu || mac || 'none found', 'Blender renders on the CPU without one, which is many times slower.');

// ---- services
const set = (n) => Boolean(process.env[n]);
row(set('GEMINI_API_KEY') ? 'ok' : 'warn', 'GEMINI_API_KEY', set('GEMINI_API_KEY') ? 'set' : 'not set', 'Without it: no Gemini API engine (study falls back to astra, antigravity or app).');
row(set('OPENAI_API_KEY') ? 'ok' : 'warn', 'OPENAI_API_KEY', set('OPENAI_API_KEY') ? 'set' : 'not set', 'Without it: no Astra API engine (review and watch fall back to gemini, antigravity or app).');
const engineFor = (job) => pickEngine(process.env, {job});
row('ok', 'Engines', `study: ${engineFor('study')}, review: ${engineFor('review')}, watch: ${engineFor('watch')}; no key is still fine through app (paste packs)`, '');
row(set('ELEVENLABS_API_KEY') ? 'ok' : 'warn', 'ELEVENLABS_API_KEY', set('ELEVENLABS_API_KEY') ? 'set' : 'not set', 'Without it: the score and foley come from the free sampler, not ElevenLabs.');
row(set('UNSPLASH_ACCESS_KEY') ? 'ok' : 'warn', 'UNSPLASH_ACCESS_KEY', set('UNSPLASH_ACCESS_KEY') ? 'set' : 'not set', 'Without it: no photo search; download photos by hand and name them in public/<film>/photos/.');

// ---- print
const mark = {ok: 'ok     ', warn: 'limited', missing: 'MISSING'};
const width = Math.max(...rows.map((r) => r.what.length));
for (const r of rows) {
  const tail = r.level === 'ok' ? '' : `  ${r.cost}`;
  console.log(`${mark[r.level]}  ${r.what.padEnd(width)}  ${r.detail}${tail}`);
}
console.log(broken ? `\n${broken} needed thing${broken > 1 ? 's are' : ' is'} missing.` : '\nEverything a film needs is here. "limited" lines only affect the step they name.');
process.exit(broken ? 1 : 0);
