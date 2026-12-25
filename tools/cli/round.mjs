// npm run round -- <film>: one more round. It keeps the version somebody talked about, writes down what they said, and afterwards puts the
// approved boards, the last version and the new one on one picture.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, cli, die, readJson, rel, run} from './lib.mjs';
import {contactSheet, videoInfo} from './media.mjs';
import {addRound, openPoints, roundsOf} from '../start/rounds.mjs';

const {values: o, positionals} = cli(
  `
npm run round -- <film> --words "what they said about this version"
npm run round -- <film>

A film gets good in rounds. With --words: keeps the version they saw (the boards until a direction is picked, the film after that) in
out/<film>/rounds/, and writes their words into films/<film>/rounds.md, a line for each point. Answer every point there: what you changed and
where to see it. npm run check names the ones that are open.
Without --words, after the next render: out/<film>/round.jpg. The approved boards on top, then the last version, then this one.

--words   what was said, as it was said. Several points are fine
--self    the words are your own, after looking at every frame, and nobody else's
`,
  {words: {type: 'string'}, self: {type: 'boolean'}},
);
const film = positionals[0] ?? die('Name the film: npm run round -- <film>');
const out = path.join(ROOT, 'out', film);
const kept = path.join(out, 'rounds');
if (!fs.existsSync(path.join(ROOT, 'films', film))) die(`There is no films/${film}.`);
const made = fs.existsSync(path.join(ROOT, 'films', film, 'index.ts'));
const boards = path.join(out, 'explore');
const newest = () => ['film.mp4', 'demo.mp4'].map((f) => path.join(out, f)).filter((f) => fs.existsSync(f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];

if (o.words) {
  if (made && !newest()) die(`Nothing to talk about yet: npm run demo -- ${film}`);
  if (!made && !fs.existsSync(boards)) die(`Nothing to talk about yet: npm run explore -- ${film}`);
  const n = addRound(film, {about: made ? 'film' : 'explore', words: o.words, by: o.self ? 'the agent' : 'owner'});
  fs.mkdirSync(kept, {recursive: true});
  if (made) fs.copyFileSync(newest(), path.join(kept, `${n}.mp4`));
  else {
    fs.cpSync(boards, path.join(kept, `${n}-explore`), {recursive: true});
    fs.cpSync(path.join(ROOT, 'films', film, 'explore', 'boards'), path.join(kept, `${n}-boards`), {recursive: true});
  }
  console.log(`Round ${n} is in films/${film}/rounds.md, and the version they saw in ${rel(kept)}/.\nSplit what was said into points if one line holds two. Look for what is behind it: one remark about a word is often about every word (docs/08-review-loop.md#what-they-said-and-what-they-meant).\nThen change it, ${made ? `npm run demo -- ${film}` : `npm run explore -- ${film}`}, and npm run round -- ${film} to see both.`);
  process.exit(0);
}

const rounds = roundsOf(film);
const strip = (file, to) => {
  const info = videoInfo(file) ?? die(`${rel(file)} cannot be read.`);
  const every = Math.floor(info.frames / 6);
  if (run('ffmpeg', ['-v', 'error', '-y', '-i', file, '-an', '-vf', `select='eq(mod(n-${Math.floor(every / 2)},${every}),0)*gte(n,${Math.floor(every / 2)})',scale=480:-2,tile=6x1:padding=4`, '-frames:v', '1', '-q:v', '3', to]) !== 0) die('ffmpeg could not make the picture.');
  return to;
};
fs.mkdirSync(kept, {recursive: true});
const rows = [];
if (made) {
  const pickFile = path.join(ROOT, 'films', film, 'explore', 'pick.json');
  const picked = fs.existsSync(pickFile) && readJson(pickFile).picked;
  const approved = picked ? ['key', 'use', 'move'].map((b) => path.join(boards, `${picked}-${b}.jpg`)).filter((f) => fs.existsSync(f)) : [];
  if (approved.length) {
    const sheet = path.join(kept, 'approved.jpg');
    const wrong = contactSheet(approved, sheet, 3);
    if (wrong) die(wrong);
    rows.push(['what was approved', sheet]);
  }
  const last = rounds.filter((r) => r.about === 'film').map((r) => path.join(kept, `${r.n}.mp4`)).filter((f) => fs.existsSync(f)).at(-1);
  if (last) rows.push([`round ${path.basename(last, '.mp4')}`, strip(last, path.join(kept, 'last.jpg'))]);
  rows.push(['now', strip(newest() ?? die(`No render yet: npm run demo -- ${film}`), path.join(kept, 'now.jpg'))]);
} else {
  const last = rounds.map((r) => path.join(kept, `${r.n}-explore`, 'sheet.jpg')).filter((f) => fs.existsSync(f)).at(-1);
  if (last) rows.push(['the last boards', last]);
  const now = path.join(boards, 'sheet.jpg');
  rows.push(['now', fs.existsSync(now) ? now : die(`No boards yet: npm run explore -- ${film}`)]);
}
const sheet = path.join(out, 'round.jpg');
const wrong = contactSheet(rows.map((r) => r[1]), sheet, 1);
if (wrong) die(wrong);
console.log(`${rel(sheet)}, from the top: ${rows.map((r) => r[0]).join(', ')}.\nIs this still the film they approved? Is every row better than the one above it, and where is it worse?`);
const open = openPoints(rounds);
if (open.length) console.log(`Not answered yet in films/${film}/rounds.md:\n${open.map((p) => `  - ${p}`).join('\n')}`);
