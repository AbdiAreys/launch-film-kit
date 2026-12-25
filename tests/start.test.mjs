import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {test} from 'node:test';
import {ROOT} from '../tools/cli/lib.mjs';
import {examples, exampleProblems, examplesPage, nearest} from '../tools/start/examples.mjs';
import {BOARDS, QUESTIONS, SAYS, exempt, exploreProblems, leansIn, nextStep, parseExplore, startOf} from '../tools/start/start.mjs';

const page = (list) => `- **The average:** a window on a gradient, Inter, purple, a headline that fades up\n\n${list.map(({id, says}) => `## ${id}. Name ${id}\n\n${SAYS.map((s) => `- **${s}:** ${says?.[s] ?? {Leans: 'practical', Look: 'tech'}[s] ?? `${s} of ${id}`}`).join('\n')}\n`).join('\n')}`;
const three = page([{id: 'A'}, {id: 'B'}, {id: 'C'}]);

test('three directions that differ are fine, and two alike are named', () => {
  assert.deepEqual(exploreProblems(parseExplore(three)), []);
  const alike = page([{id: 'A', says: {Taste: 'nap', Ground: 'Cloth.'}}, {id: 'B', says: {Taste: 'Nap', Ground: 'cloth'}}, {id: 'C'}]);
  assert.match(exploreProblems(parseExplore(alike)).join(), /A and B have the same taste, ground/);
  assert.match(exploreProblems(parseExplore(page([{id: 'A'}]))).join(), /1 direction written/);
});

test('the template asks for everything the checker wants', () => {
  const template = fs.readFileSync(path.join(ROOT, 'templates/film/explore/EXPLORE.md'), 'utf8');
  for (const s of SAYS) assert.equal(template.split(`- **${s}:**`).length, 4, s);
  const brief = fs.readFileSync(path.join(ROOT, 'templates/film/brief.md'), 'utf8');
  for (const q of QUESTIONS) assert.ok(brief.includes(`**${q.field}:**`), q.field);
  const start = fs.readFileSync(path.join(ROOT, 'docs/start.md'), 'utf8');
  for (const b of BOARDS) assert.ok(start.includes(`\`A-${b}\``), b);
});

test('a film goes through answers, kit, explore, boards and pick, in that order', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-start-'));
  const at = (...p) => path.join(root, 'films', 'acme', ...p);
  const put = (file, text) => { fs.mkdirSync(path.dirname(at(file)), {recursive: true}); fs.writeFileSync(at(file), text); };
  const stage = () => startOf('acme', root).stage;
  assert.equal(stage(), 'answers');
  const brief = fs.readFileSync(path.join(ROOT, 'templates/film/brief.md'), 'utf8');
  put('brief.md', brief);
  assert.equal(stage(), 'answers');
  put('brief.md', QUESTIONS.map((q) => `**${q.field}:** ${q.field === 'Direction' ? 'practical' : 'no, leave it to you'}`).join('\n') + '\n**Answered by:** owner\n**In their words:** "calm, like the shop at seven in the morning"\n\n## What the film shows\n\n1. a lid\n2. a shelf\n3. a key\n4. a queue\n');
  assert.equal(stage(), 'kit');
  put('kit/KIT.md', '## Colour\n\nGreen, from the lid.\n');
  assert.equal(stage(), 'explore');
  put('explore/EXPLORE.md', three.replace(/The average:\*\* .*/, 'The average:** '));
  assert.match(startOf('acme', root).problems[0], /The average/);
  put('explore/EXPLORE.md', three);
  assert.equal(stage(), 'boards');
  put('explore/shown.json', JSON.stringify({boards: {A: BOARDS, B: BOARDS, C: BOARDS}}));
  assert.equal(stage(), 'pick');
  put('explore/pick.json', JSON.stringify({picked: 'B'}));
  assert.equal(stage(), 'done');
  for (const s of ['answers', 'kit', 'explore', 'boards', 'pick']) assert.ok(nextStep('acme', s).includes('acme'), s);
  assert.equal(exempt('acme', root), false);
  put('example.json', '{}');
  assert.equal(exempt('acme', root), true);
  fs.rmSync(root, {recursive: true});
});

test('every example says what it is, names a real direction, and is on the page', () => {
  const list = examples();
  assert.ok(list.length);
  for (const e of list) assert.deepEqual(exampleProblems(e), [], e.film);
  assert.equal(fs.readFileSync(path.join(ROOT, 'docs/examples.md'), 'utf8').replaceAll('\r\n', '\n'), examplesPage(list), 'docs/examples.md is behind: npm run examples -- --page');
});

test('the nearest examples lead with the same direction', () => {
  const list = [{film: 'a', direction: 'tech', kind: 'api'}, {film: 'b', direction: 'surreal', kind: 'app'}, {film: 'c', direction: 'practical, motion', kind: 'app'}];
  assert.deepEqual(nearest(list, {direction: 'surreal', kind: 'app'}).map((e) => e.film), ['b', 'c']);
  assert.deepEqual(leansIn('practical, with some motion'), ['practical', 'motion']);
});
