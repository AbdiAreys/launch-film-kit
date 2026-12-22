// Split a music take into drums, bass, vocals and other, to take a hook out or thin a section. Spends credits, only with --yes.
//   node tools/sound/stems.mjs <film> <take number or audio file> [--variation id] [--format mp3_48000_192] [--dry-run] [--yes]
// Writes out/<film>/sound/takes/music/<take>-stems/. Stems can come back a few ms late: line them up against the take
// before mixing them with it (conform.py works on a stem like on any track).
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {basename, extname, join, resolve} from 'node:path';
import {flags, spend} from './eleven.mjs';
import {die, helpFor, loadFilm, paths, rel} from './film.mjs';

helpFor(import.meta.url);
const a = flags(process.argv.slice(2), {variation: String, format: String, yes: Boolean, 'dry-run': Boolean});
const film = await loadFilm(a._[0]);
const dir = join(paths(film.film).takes, 'music');
const which = a._[1] ?? die('Say which take: its number, or an audio file');
const numbered = existsSync(dir) ? readdirSync(dir).find((f) => f.startsWith(`take-${which}.`) && !f.endsWith('.json')) : undefined;
const file = /^\d+$/.test(which) ? numbered && join(dir, numbered) : resolve(which);
if (!file || !existsSync(file)) die(`No such take: ${which}`);
const out = join(dir, `${basename(file, extname(file))}-stems`);
const form = new FormData();
form.append('file', new Blob([readFileSync(file)]), basename(file));
if (a.variation) form.append('stem_variation_id', a.variation);
await spend({
  what: `Stems of ${rel(file)}`, estimate: null, basis: "the run reports what it cost", yes: a.yes, dryRun: a['dry-run'],
  jobs: [{
    label: 'stems', path: '/v1/music/stem-separation', query: {output_format: a.format ?? 'mp3_48000_192'}, form,
    save: ({bytes}) => {
      mkdirSync(out, {recursive: true});
      writeFileSync(join(out, 'stems.zip'), bytes);
      execFileSync('uv', ['run', '--no-project', 'python', '-c', 'import sys, zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])', join(out, 'stems.zip'), out]);
    },
  }],
});
