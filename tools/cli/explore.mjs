// npm run explore -- <film> [--only A] [--pick B --words "..."]: the brand exploration. Draws the boards of every direction in
// films/<film>/explore/EXPLORE.md, puts them on one page for the person, and writes down which one they picked.
import fs from 'node:fs';
import path from 'node:path';
import {CHROMIUM, FRAME_TIMEOUT, ROOT, cli, die, needDeps, readJson, rel} from './lib.mjs';
import {briefField} from './check-rules.mjs';
import {contactSheet} from './media.mjs';
import {esc} from '../direct/sheet.mjs';
import {boardFindings} from './balance.mjs';
import {WORDS_TAG} from '../../src/engine/words.ts';
import {BOARDS, SAYS, nextStep, startOf} from '../start/start.mjs';
import {starterPictures} from './new.mjs';
import {changes, stillness} from '../start/moves.mjs';
import {boardIndex, boardProblemsOf, brokenBoards, starterOf, starters} from '../start/boards.mjs';

const {values: o, positionals: [film]} = cli(
  `
npm run explore -- <film> --start A=low-sun,B=nap
npm run explore -- <film> [--only A,B] [--pick B --words "what they said"] [--mix "the ground of A"] [--alone] [--read]

Three or more directions a film could take, as pictures, before the film is designed. Each is written in films/<film>/explore/EXPLORE.md and
has three boards in explore/boards/: A-key, A-use and A-move (docs/start.md).

With nothing else it says what is missing, or draws every board to out/<film>/explore/ with sheet.jpg and page.html, to show to the person.
  --start    copies a finished scene of a taste into boards/<letter>.tsx, to build this product's three boards from. Ready:
             ${starters().join(', ') || 'none yet'}
  --only     draw the boards of these directions again
  --pick     what the person chose. --words is what they said about it, in their words, and --mix what they want from another one
  --read     only read the code of the boards and say what makes them look like nobody designed them. Draws nothing and needs no install
  --alone    you chose, because they told you to run without them. It works only when brief.md says "Answered by: assumed", and the film
             has to be sent with the page, so that they can still change their mind
`,
  {start: {type: 'string'}, only: {type: 'string'}, pick: {type: 'string'}, words: {type: 'string'}, mix: {type: 'string'}, alone: {type: 'boolean'}, read: {type: 'boolean'}},
);
if (!film) die('Name the film: npm run explore -- <film>');
const dir = path.join(ROOT, 'films', film, 'explore');
if (o.start) {
  const boardsDir = path.join(dir, 'boards');
  if (!fs.existsSync(path.join(ROOT, 'films', film, 'brief.md'))) die(`Ask first: npm run ask -- ${film}`);
  fs.mkdirSync(boardsDir, {recursive: true});
  for (const pair of o.start.split(',')) {
    const [id, slug] = pair.split('=').map((x) => x?.trim());
    if (!/^[A-F]$/.test(id) || !slug) die(`"${pair}" is not a letter and a taste: --start A=low-sun,B=nap`);
    const from = starterOf(slug) ?? die(`There is no scene for "${slug}". Ready: ${starters().join(', ')}.`);
    const to = path.join(boardsDir, `${id}.tsx`);
    if (fs.existsSync(to)) die(`${rel(to)} is already there. Move it away first if you want the scene instead.`);
    fs.writeFileSync(to, fs.readFileSync(from, 'utf8').replaceAll('__ID__', film));
    if (/\/photos\//.test(fs.readFileSync(from, 'utf8'))) starterPictures(ROOT, film);
    console.log(`${rel(to)}: the scene of ${slug}. Everything marked PLACEHOLDER is somebody else's product.`);
  }
  fs.writeFileSync(path.join(boardsDir, 'index.ts'), boardIndex(fs.readdirSync(boardsDir).filter((f) => /^[A-F]\.tsx$/.test(f)).map((f) => f[0]).sort()));
  // the boards need a typeface before the film has chosen one
  const fontsFile = path.join(ROOT, 'films', film, 'fonts.json');
  if (!fs.existsSync(fontsFile)) {
    const {ui} = readJson(path.join(ROOT, 'templates', 'film', 'shapes', 'screen', 'fonts.json')).fonts;
    const at = path.join(ROOT, 'public', film, 'fonts');
    fs.mkdirSync(at, {recursive: true});
    for (const name of [...ui.files.map((x) => x.file), `${ui.id}-LICENSE.txt`]) fs.copyFileSync(path.join(ROOT, 'assets', 'fonts', 'starter', name), path.join(at, name));
    fs.writeFileSync(fontsFile, `${JSON.stringify({fonts: {voice: ui}}, null, 2)}\n`);
    console.log(`films/${film}/fonts.json: ${ui.family} until you choose (npm run fonts -- suggest ...).`);
  }
  console.log('Now change what stands in each scene, how it is framed and what happens in it, until nobody could tell which scene it was.');
  process.exit(0);
}
const out = path.join(ROOT, 'out', film, 'explore');
const state = startOf(film);
const stop = () => die(`${state.problems.map((p) => `  - ${p}`).join('\n')}\nNext: ${nextStep(film, state.stage)}`);
if (['answers', 'kit'].includes(state.stage)) stop();
if (state.stage === 'explore') {
  die(`films/${film}/explore/EXPLORE.md:\n${state.problems.map((p) => `  - ${p}`).join('\n')}\nEvery direction says: ${SAYS.join(', ').toLowerCase()}. How to write one: docs/start.md.`);
}
const {directions} = state;
const briefFile = path.join(ROOT, 'films', film, 'brief.md');

if (o.pick) {
  const id = o.pick.toUpperCase();
  if (state.stage === 'boards') stop();
  const chosen = directions.find((d) => d.id === id) ?? die(`There is no direction "${o.pick}". There is: ${directions.map((d) => `${d.id} (${d.name})`).join(', ')}.`);
  const brief = fs.readFileSync(briefFile, 'utf8');
  const assumed = /^assumed/i.test(briefField(brief, 'Answered by') ?? '');
  if (o.alone && !assumed) die('The person answered the questions, so they are here. Show them the page and let them pick.');
  if (!o.alone && assumed && !o.words) die('brief.md says they told you to run without them. Pick with --alone, or with their words if they came back.');
  if (!o.words) die('Say why with --words: what the person said, or with --alone your own reason.');
  const pick = {at: new Date().toISOString(), picked: id, name: chosen.name, by: o.alone ? 'agent' : 'owner', words: o.words, move: readJson(path.join(dir, 'shown.json')).frames?.[id] ?? 90, ...(o.mix ? {mix: o.mix} : {}), rejected: directions.filter((d) => d !== chosen).map((d) => ({id: d.id, name: d.name, idea: d.says.Idea}))};
  fs.writeFileSync(path.join(dir, 'pick.json'), `${JSON.stringify(pick, null, 2)}\n`);
  // the brief says what the rest of the kit reads
  const look = /^\w+/.exec(chosen.says.Look)[0];
  fs.writeFileSync(briefFile, brief.replace(/^\*\*Look:\*\*.*$/m, () => `**Look:** ${look}`));
  console.log(`${film}: ${id}, ${chosen.name}, picked by the ${pick.by}.${o.mix ? ` With ${o.mix}.` : ''}\nbrief.md now says Look: ${look}.\nNext: npm run new -- ${film}. The film starts as these boards, and every shot is held against them (npm run round -- ${film}).`);
  if (o.alone) console.log(`Send out/${film}/explore/ with the film, and say that you chose.`);
  process.exit(0);
}

const weak = [...(await brokenBoards(film)), ...boardProblemsOf(film, directions)];
if (weak.length) die(`The boards of ${film} are not ready to draw:\n${weak.map((p) => `  - ${p}`).join('\n')}\nOpen two examples and see how theirs are made (npm run examples). A line that breaks one of these for a reason ends with "// on purpose: the reason".`);
if (o.read) {
  console.log(`${film}: nothing in the code of the boards gives them away. Now look at the pictures.`);
  process.exit(0);
}

needDeps();
const only = o.only?.toUpperCase().split(',').map((s) => s.trim());
const {bundleFilm, renderVideo} = await import('./remotion.mjs');
const {getCompositions, openBrowser, renderStill} = await import('@remotion/renderer');
const serveUrl = await bundleFilm(film);
const browser = await openBrowser('chrome', {chromiumOptions: CHROMIUM});
fs.mkdirSync(out, {recursive: true});
const shownFile = path.join(dir, 'shown.json');
const boards = fs.existsSync(shownFile) ? readJson(shownFile).boards : {};
const lengths = (fs.existsSync(shownFile) ? readJson(shownFile).frames : null) ?? {};
const lost = [];
const places = [];
const slow = [];
try {
  const comps = new Map((await getCompositions(serveUrl, {puppeteerInstance: browser, chromiumOptions: CHROMIUM})).map((c) => [c.id, c]));
  for (const d of directions) {
    if (only && !only.includes(d.id)) continue;
    boards[d.id] = [];
    const read = [];
    for (const b of BOARDS) {
      const composition = comps.get(`${film}-board-${d.id}-${b}`);
      if (!composition) {
        lost.push(`${d.id}-${b}`);
        continue;
      }
      const moves = composition.durationInFrames > 1;
      if (b === 'move' && !moves) {
        lost.push(`${d.id}-move (it stands still: give it frames)`);
        continue;
      }
      await renderStill({serveUrl, composition: {...composition, props: {...composition.props, words: true}}, inputProps: {words: true}, onBrowserLog: ({text}) => {
        const at = text.indexOf(WORDS_TAG);
        if (at >= 0) read.push({board: b, words: JSON.parse(text.slice(at + WORDS_TAG.length)).words});
      }, frame: Math.floor(composition.durationInFrames * 0.6), output: path.join(out, `${d.id}-${b}.jpg`), imageFormat: 'jpeg', jpegQuality: 92, overwrite: true, puppeteerInstance: browser, chromiumOptions: CHROMIUM, timeoutInMilliseconds: FRAME_TIMEOUT});
      if (moves) await renderVideo({serveUrl, composition, out: path.join(out, `${d.id}-${b}.mp4`), scale: 2 / 3, crf: 20, browser, label: `${d.id}-${b} `});
      boards[d.id].push(b);
      if (b === 'move') {
        lengths[d.id] = composition.durationInFrames;
        slow.push(...stillness(changes(path.join(out, `${d.id}-move.mp4`)), composition.fps).map((s) => `${d.id}-move: ${s}`));
      }
      console.log(`  ${d.id}-${b}`);
    }
    places.push(...boardFindings(d.id, read));
  }
} finally {
  await browser.close({silent: true});
}
fs.writeFileSync(shownFile, `${JSON.stringify({at: new Date().toISOString(), boards, frames: lengths}, null, 2)}\n`);

const files = directions.flatMap((d) => BOARDS.map((b) => path.join(out, `${d.id}-${b}.jpg`))).filter((f) => fs.existsSync(f));
if (files.length) {
  const wrong = contactSheet(files, path.join(out, 'sheet.jpg'), 3);
  if (wrong) console.log(wrong);
}
const row = (d) => `<section><h2>${d.id}. ${esc(d.name)}</h2><p>${esc(d.says.Idea)}</p><div class="row">${BOARDS.map((b) => {
  const moving = fs.existsSync(path.join(out, `${d.id}-${b}.mp4`));
  return moving ? `<video src="${d.id}-${b}.mp4" poster="${d.id}-${b}.jpg" autoplay muted loop playsinline controls></video>` : `<img src="${d.id}-${b}.jpg" alt="${d.id} ${b}">`;
}).join('')}</div><dl>${SAYS.filter((s) => s !== 'Idea').map((s) => `<div><dt>${s}</dt><dd>${esc(d.says[s])}</dd></div>`).join('')}</dl></section>`;
fs.writeFileSync(
  path.join(out, 'page.html'),
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(film)}: which way?</title><style>
body{margin:0 auto;max-width:1500px;padding:32px 24px;background:#fff;color:#141414;font:16px/1.5 system-ui,sans-serif}
section{padding:28px 0 36px;border-top:1px solid #ddd}h2{font-size:22px;font-weight:500;margin:0 0 4px}p{margin:0 0 16px;max-width:70ch}
.row{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}img,video{width:100%;display:block;background:#111;aspect-ratio:16/9}
dl{display:grid;grid-template-columns:repeat(3,1fr);gap:10px 24px;margin:18px 0 0;font-size:14px}dt{color:#666}dd{margin:0}@media(max-width:800px){.row,dl{grid-template-columns:1fr}}
</style><body>${directions.map(row).join('')}</body></html>`,
);
console.log(`${rel(out)}/page.html and sheet.jpg: ${files.length} boards.`);
if (lost.length) die(`No board for ${lost.join(', ')}. Add ${lost.length === 1 ? 'it' : 'them'} to films/${film}/explore/boards/index.ts.`);
if (places.length) console.log(`Where the words stand (docs/balance.md):\n${places.map((p) => `  - ${p}`).join('\n')}`);
if (slow.length) console.log(`How the moves go, measured:\n${slow.map((s) => `  - ${s}`).join('\n')}`);
console.log(`Look at every one yourself first. Then ${nextStep(film, 'pick')}`);
