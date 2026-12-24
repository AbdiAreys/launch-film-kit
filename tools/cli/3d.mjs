// npm run 3d -- [film] [shot...] [--still N] [--hi] [--quick]: renders the film's Blender shots and packs them for the edit.
// Thin on purpose: the harness (tools/blender/common.py) owns the real options, pack.mjs owns the packing.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, blenderOk, cli, die, findBlender, pickFilm, rel, run} from './lib.mjs';
import {canRender3d, readMachine} from './machine.mjs';
import {scan} from './scan.mjs';

const {values: o, positionals} = cli(
  `
npm run 3d -- [film] [shot...] [--still N] [--frames a-b] [--samples N] [--hi] [--quick] [--anyway] [--dry-run]

Runs films/<film>/blender/<shot>.py in Blender (headless) for every shot named, or for every shot script in that folder
when none is named, then packs the frames into public/<film>/3d/ with tools/blender/pack.mjs.

  --still N   one frame of the shot, into out/3d/<film>/stills/ (do this first, and look at it)
  --frames a-b  only these frames of the sequence
  --samples N   samples per pixel (fewer is faster and noisier)
  --hi        the 4K60 render: twice the size, a frame at every half, into <shot>-4k60 (slow; do it last)
  --quick     a look, not a render: half size, few samples
  --anyway    render on a computer that npm run doctor calls too small for it
  --dry-run   print the commands and stop

Blender 4.2 or newer is found on PATH, in the BLENDER variable, or in the usual install places.
`,
  {still: {type: 'string'}, frames: {type: 'string'}, samples: {type: 'string'}, hi: {type: 'boolean'}, quick: {type: 'boolean'}, anyway: {type: 'boolean'}, 'dry-run': {type: 'boolean'}},
);
const {film, rest} = pickFilm(positionals);
const dir = path.join(ROOT, 'films', film, 'blender');
// a shot script calls args(); look.py and other helpers do not
const all = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.py') && /\bargs\(/.test(fs.readFileSync(path.join(dir, f), 'utf8'))).map((f) => f.slice(0, -3)) : [];
if (!all.length) die(`films/${film}/blender/ has no shot scripts yet. A shot script is a .py file that calls args(); start from tools/blender/starter/ (copy it there) and read docs/05-blender.md.`);
const shots = rest.length ? rest : all;
for (const s of shots) if (!all.includes(s)) die(`There is no shot script films/${film}/blender/${s}.py. The shots are: ${all.join(', ')}.`);

const blender = findBlender();
if (!blender && !o['dry-run']) die('Blender is not installed (or not on your PATH). Install 4.2 or newer from https://www.blender.org/download/, or set BLENDER to its path.');
if (blender && !blenderOk(blender.version)) die(`Blender ${blender.version.text} is too old: the shots need 4.2 or newer.`);

const could = canRender3d(readMachine());
if (!could.ok && !o['dry-run'] && !o.anyway) die(`Rendered 3D is an extra, and this computer is too small for it: ${could.why}. Make the shot flat (docs/parts.md); the film loses nothing. --anyway renders it here, slowly.`);

if (o.still !== undefined && shots.length !== 1) die('--still needs one shot: npm run 3d -- <film> <shot> --still <frame>.');
const samples = o.samples ?? (o.quick ? '24' : undefined);
const extra = [
  ...(o.hi ? ['--hi'] : []),
  ...(o.still !== undefined ? ['--still', o.still] : []),
  ...(o.frames ? ['--frames', o.frames] : []),
  ...(samples ? ['--samples', samples] : []),
  ...(o.quick ? ['--pct', '50'] : []),
];
for (const shot of shots) {
  const cmd = [blender?.exe ?? 'blender', '-b', '--factory-startup', '-P', path.join(dir, `${shot}.py`), '--', ...extra];
  const pack = [process.execPath, path.join(ROOT, 'tools', 'blender', 'pack.mjs'), film, o.hi ? `${shot}-4k60` : shot];
  if (o['dry-run']) {
    console.log(cmd.join(' '));
    if (o.still === undefined) console.log(pack.join(' '));
    continue;
  }
  console.log(`\n${shot}: rendering${o.hi ? ' at 4K60' : ''}`);
  if (run(cmd[0], cmd.slice(1), {cwd: ROOT}) !== 0) die(`Blender stopped on ${rel(path.join(dir, `${shot}.py`))}. Its last lines above say why.`);
  if (o.still !== undefined) {
    console.log(`The still is in out/3d/${film}/stills/.`);
    continue;
  }
  if (run(pack[0], pack.slice(1), {cwd: ROOT}) !== 0) die(`Packing ${shot} failed. The render is in out/3d/${film}/${shot}; fix what the lines above say and run tools/blender/pack.mjs again.`);
}
if (!o['dry-run']) scan();
