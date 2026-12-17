// npm run doctor: looks at this machine and says what each missing thing would cost you. Exit 1 only when something
// the edit itself needs is missing; the rest only limits one step.
import fs from 'node:fs';
import os from 'node:os';
import {ROOT, blenderOk, capture, cli, depsInstalled, findBlender, which} from './lib.mjs';

cli(`
npm run doctor

Checks Node, ffmpeg, the installed packages, Remotion's browser and free disk (all needed), then the tools some steps
need (uv, Blender, a GPU) and which services have a key (shown only as "set" or "not set"; no value is ever printed).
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

const blender = findBlender();
if (blender && blenderOk(blender.version)) row('ok', 'Blender', blender.version.text, '');
else if (blender) row('warn', 'Blender', `${blender.version.text}, too old`, 'The 3D shots need 4.2 or newer. Get it from https://www.blender.org/download/ (or set BLENDER to its path).');
else row('warn', 'Blender', 'not found', 'Without it there are no 3D shots; the film shows labelled stand-ins. Install 4.2+ from https://www.blender.org/download/ or set BLENDER to its path.');

const smi = which('nvidia-smi');
const gpu = smi && capture(smi, ['--query-gpu=name', '--format=csv,noheader']).out.trim().split('\n')[0];
const mac = process.platform === 'darwin' && os.arch() === 'arm64' ? 'Apple silicon' : null;
row(gpu || mac ? 'ok' : 'warn', 'GPU', gpu || mac || 'none found', 'Blender renders on the CPU without one, which is many times slower.');

// ---- services
const set = (n) => Boolean(process.env[n]);
const agy = which('agy');
row(set('GEMINI_API_KEY') || agy ? 'ok' : 'warn', 'Gemini (study, review)', set('GEMINI_API_KEY') ? 'GEMINI_API_KEY set' : agy ? 'agy CLI found' : 'GEMINI_API_KEY not set, no agy CLI', 'Without it the reference study and the review loop cannot run.');
row(set('ELEVENLABS_API_KEY') ? 'ok' : 'warn', 'ELEVENLABS_API_KEY', set('ELEVENLABS_API_KEY') ? 'set' : 'not set', 'Without it: the score and foley come from the free sampler, not ElevenLabs.');
row(set('UNSPLASH_ACCESS_KEY') ? 'ok' : 'warn', 'UNSPLASH_ACCESS_KEY', set('UNSPLASH_ACCESS_KEY') ? 'set' : 'not set', 'Without it: no photo search; download photos by hand and name them in public/<film>/photos/.');

// ---- print
const mark = {ok: 'ok     ', warn: 'limited', missing: 'MISSING'};
const width = Math.max(...rows.map((r) => r.what.length));
for (const r of rows) {
  const tail = r.level === 'ok' ? '' : `  ${r.cost}`;
  console.log(`${mark[r.level]}  ${r.what.padEnd(width)}  ${r.detail}${tail}`);
}
console.log(broken ? `\n${broken} needed thing${broken > 1 ? 's are' : ' is'} missing.` : '\nEverything the edit needs is here. "limited" lines only affect the step they name.');
process.exit(broken ? 1 : 0);
