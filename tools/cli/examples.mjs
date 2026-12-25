// npm run examples: the shelf of example films, what each one teaches, and your own film beside them.
import fs from 'node:fs';
import path from 'node:path';
import {examples, exampleProblems, examplesPage, nearest, pictures} from '../start/examples.mjs';
import {briefField} from './check-rules.mjs';
import {ROOT, cli, die, rel, run, videoTarget} from './lib.mjs';
import {contactSheet, videoInfo} from './media.mjs';

const {values: o} = cli(
  `
npm run examples -- [--direction practical] [--kind app] [--taste nap]
npm run examples -- --beside <film> [--with name,name]
npm run examples -- --picture <example>

The example films in this kit, for products that do not exist: what each is for, what another film can take from it, and its picture.

  --beside    puts six moments of your film's newest render (or of any video) above the same from two examples: out/<film>/beside.jpg.
              Open it and answer one question: which row would you keep, and what do the others lack?
  --with      choose which examples to put beside it
  --page      writes docs/examples.md again from the example.json files
  --picture   makes the picture and the small copy of an example from its newest render, and writes docs/examples.md again
`,
  {direction: {type: 'string'}, kind: {type: 'string'}, taste: {type: 'string'}, beside: {type: 'string'}, with: {type: 'string'}, picture: {type: 'string'}, page: {type: 'boolean'}},
);
const all = examples();

/** Six moments of a film on one picture, three across: never the first or the last frame. */
const strip = (file, to) => {
  const info = videoInfo(file) ?? die(`${file} cannot be read.`);
  const every = Math.floor(info.frames / 6);
  fs.mkdirSync(path.dirname(to), {recursive: true});
  if (run('ffmpeg', ['-v', 'error', '-y', '-i', file, '-an', '-vf', `select='eq(mod(n-${Math.floor(every / 2)},${every}),0)*gte(n,${Math.floor(every / 2)})',scale=640:-2,tile=3x2:padding=4`, '-frames:v', '1', '-q:v', '3', to]) !== 0) die('ffmpeg could not make the picture.');
};

const writePage = () => fs.writeFileSync(path.join(ROOT, 'docs', 'examples.md'), examplesPage(all));
if (o.page) {
  writePage();
  console.log('docs/examples.md');
  process.exit(0);
}

if (o.picture) {
  const e = all.find((x) => x.film === o.picture) ?? die(`films/${o.picture}/ has no example.json.`);
  const wrong = exampleProblems(e);
  if (wrong.length) die(`films/${e.film}/example.json: ${wrong.join('; ')}`);
  const {file} = videoTarget(e.film);
  const to = pictures(e.film);
  strip(file, path.join(ROOT, to.strip));
  if (run('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vf', 'fps=30,scale=960:-2', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', path.join(ROOT, to.film)]) !== 0) die('ffmpeg could not make the small copy.');
  writePage();
  console.log(`${to.strip}, ${to.film} (${(fs.statSync(path.join(ROOT, to.film)).size / 1e6).toFixed(1)} MB) and docs/examples.md`);
  process.exit(0);
}

if (o.beside) {
  const {name, film, file} = videoTarget(o.beside);
  const page = film && path.join(ROOT, 'films', film, 'brief.md');
  const direction = page && fs.existsSync(page) ? (briefField(fs.readFileSync(page, 'utf8'), 'Direction') ?? '') : (o.direction ?? '');
  const shown = all.filter((e) => e.film !== film && fs.existsSync(path.join(ROOT, pictures(e.film).strip)));
  const chosen = o.with ? o.with.split(',').map((n) => shown.find((e) => e.film === n.trim()) ?? die(`There is no example "${n}" with a picture. There is: ${shown.map((e) => e.film).join(', ')}.`)) : nearest(shown, {direction, kind: o.kind});
  if (!chosen.length) die('No example has a picture yet.');
  const dir = path.join(ROOT, 'out', name);
  strip(file, path.join(dir, 'moments.jpg'));
  const sheet = path.join(dir, 'beside.jpg');
  const wrong = contactSheet([path.join(dir, 'moments.jpg'), ...chosen.map((e) => path.join(ROOT, pictures(e.film).strip))], sheet, 1);
  if (wrong) die(wrong);
  console.log(`${rel(sheet)}: ${name} in the first two rows, then ${chosen.map((e) => e.title).join(', then ')}.\nIf you could keep one film's pictures, whose? Say in one sentence what the others lack. If yours loses, fix that one thing and look again (docs/taste.md).`);
  process.exit(0);
}

const wanted = all.filter((e) => ['direction', 'kind', 'taste'].every((k) => !o[k] || String(e[k]).includes(o[k])));
if (!wanted.length) die(`No example like that. There are ${all.length}: npm run examples`);
for (const e of wanted) {
  const pic = pictures(e.film).strip;
  console.log(`${e.film}: ${e.title}. ${e.for}\n  ${e.direction}, ${e.kind}, taste ${e.taste}, ${e.seconds} s${fs.existsSync(path.join(ROOT, pic)) ? `, ${pic}` : ''}\n${e.learn.map((l) => `  - ${l}`).join('\n')}\n`);
}
console.log('Open the pictures of the nearest one and of two that are nothing like your product. Take principles, never pictures (docs/taste.md).');
