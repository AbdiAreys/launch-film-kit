// npm run ask -- <film> [--name "Product"]: the first command of every film. It makes the page the answers go on and prints the
// questions to put to the person, then says which are still open.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, cli, die, rel} from './lib.mjs';
import {briefField} from './check-rules.mjs';
import {QUESTIONS, answerProblems, nextStep, startOf} from '../start/start.mjs';

const {values: o, positionals: [film]} = cli(
  `
npm run ask -- <film> [--name "Product"]

The first command of every film. Makes films/<film>/brief.md, kit/KIT.md and explore/, and prints the questions to put to the
person, in one message. Write each answer in brief.md in their words, then run it again: it says what is still open.

npm run new, demo, render, master and check stop until the answers, the brand kit, the exploration and a pick are there (docs/start.md).
`,
  {name: {type: 'string'}},
);
if (!film) die('Name the film: npm run ask -- <film> --name "Product"');
if (!/^[a-z][a-z0-9-]{0,30}$/.test(film)) die(`"${film}" is not a usable film name. Use lower-case letters, digits and dashes, starting with a letter (for example: northwind).`);

const dir = path.join(ROOT, 'films', film);
const from = path.join(ROOT, 'templates', 'film');
const name = o.name ?? film[0].toUpperCase() + film.slice(1);
const fill = (text) => text.replaceAll('__NAME__', name).replaceAll('__ID__', film);
const made = [];
for (const file of ['brief.md', 'kit/KIT.md', 'explore/EXPLORE.md', 'explore/boards/index.ts']) {
  const to = path.join(dir, file);
  if (fs.existsSync(to)) continue;
  fs.mkdirSync(path.dirname(to), {recursive: true});
  fs.writeFileSync(to, fill(fs.readFileSync(path.join(from, file), 'utf8')));
  made.push(rel(to));
}
if (made.length) console.log(`made ${made.join(', ')}\n`);

const brief = fs.readFileSync(path.join(dir, 'brief.md'), 'utf8');
if (briefField(brief, 'Direction') === null) die(`${rel(path.join(dir, 'brief.md'))} is from before the questions. Copy "The answers" from templates/film/brief.md into it.`);
const problems = answerProblems(brief);
const open = QUESTIONS.filter((q) => problems.some((p) => p.startsWith(`"${q.field}" has no answer`)));
if (open.length) {
  console.log('Read their site and repository first, and leave out what you can look up. Then send this in one message, with your own guess beside each, and wait for the answer:\n');
  open.forEach((q, i) => console.log(`${i + 1}. ${q.ask}`));
  console.log('');
}
if (problems.length) {
  console.log(`Still open in ${rel(path.join(dir, 'brief.md'))}:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  // the first run made the pages and asked: that is what it is for, and no failure
  process.exit(made.length ? 0 : 1);
}
const s = startOf(film);
console.log(s.stage === 'done' ? `The start of ${film} is done: direction ${s.pick.picked}.` : `Everything is answered. Next: ${nextStep(film, s.stage)}`);
