// Stage report on small made-up direction fixtures: order, blocking, each done rule, and zero-item templates.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {parseDevices, parseMaterial, parseRead, parseScore} from './direction.mjs';
import {stageReport} from './stages.mjs';

const TEMPLATES = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'templates', 'film', 'direction');
const STAGES = ['read', 'material', 'average', 'devices', 'sketch', 'pick', 'score'];
const stateOf = (report, stage) => report.find((row) => row.stage === stage)?.state;

const readText = '# Read\n- gave: "make it feel calm"\n- dial: 0.3\n- fixed: the mark\n';

const materialLines = (count, {rival = true} = {}) =>
  Array.from({length: count}, (_, i) => {
    const n = i + 1;
    const fact = n === 1 ? 'The colon turns into a pair of eyes' : `Fact number ${n} sits in the product record`;
    const rivalNote = rival && n === 1 ? ' | rival: 1Password no, its mark is a keyhole' : '';
    return `- M${n}: ${fact} | source: docs/page-${n}.md${rivalNote}`;
  });

const averageText = (count) =>
  ['# Average film', ...Array.from({length: count}, (_, i) => `- obvious shot number ${i + 1}`)].join('\n');

const devicesText = (count, {bad = false} = {}) =>
  Array.from({length: count}, (_, i) => {
    const n = i + 1;
    const cite = bad && n === count ? 'M2' : 'M1';
    const sentence = bad && n === count ? 'A quiet desk sits by the window' : `The colon is also a pair of eyes number ${n}`;
    return `- D${n}: ${sentence} | cites: ${cite}`;
  }).join('\n');

const sketchFiles = (ids) =>
  Object.fromEntries(ids.map((id) => [`sketch/${id}.tsx`, `export const ${id} = () => null;\n`]));

const pickLine = JSON.stringify({
  at: '2026-12-20T10:00:00.000Z',
  film: 'cifra',
  picked: ['D4'],
  rejected: ['D1', 'D2', 'D3'],
  devices: {D4: 'The colon is also a pair of eyes number 4'},
});

const scoreText = '# Score\n- invariant: 0.42, 0.38, 0.16, 0.24\n- thread: the C: tile\n- second reading: 0.63\n- cuts per quarter: 3, 3, 1, 0.5\n';

const fullFiles = () => ({
  'read.md': readText,
  'material.md': materialLines(20).join('\n'),
  'average.md': averageText(10),
  'devices.md': devicesText(24),
  ...sketchFiles(
    Array.from({length: 21}, (_, i) => `D${i + 4}`),
  ),
  'prefs.jsonl': pickLine,
  'score.md': scoreText,
});

test('templates parse to zero items and hold the required sketch export', () => {
  const read = parseRead(fs.readFileSync(path.join(TEMPLATES, 'read.md'), 'utf8'));
  assert.equal(read.gave, '');
  assert.equal(read.dial, null);
  assert.equal(read.fixed, '');
  assert.deepEqual(parseMaterial(fs.readFileSync(path.join(TEMPLATES, 'material.md'), 'utf8')), []);
  assert.deepEqual(parseDevices(fs.readFileSync(path.join(TEMPLATES, 'devices.md'), 'utf8')), []);
  const score = parseScore(fs.readFileSync(path.join(TEMPLATES, 'score.md'), 'utf8'));
  assert.equal(score.invariant, null);
  assert.equal(score.thread, '');
  assert.equal(score.secondReading, null);
  assert.deepEqual(score.cutsPerQuarter, []);
  const average = fs.readFileSync(path.join(TEMPLATES, 'average.md'), 'utf8');
  const fresh = stageReport({files: {'average.md': average}});
  assert.equal(stateOf(fresh, 'average'), 'blocked');
  const index = fs.readFileSync(path.join(TEMPLATES, 'sketch', 'index.ts'), 'utf8');
  assert.ok(index.includes("import type {Sketch} from '../../../../src/engine/sketch';"));
  assert.ok(index.includes('[] satisfies Sketch[]'));
});

test('stages come in order, the first unfinished stage is todo, and later stages are blocked', () => {
  const report = stageReport({files: {}});
  assert.deepEqual(
    report.map((row) => row.stage),
    STAGES,
  );
  assert.deepEqual(
    report.map((row) => row.state),
    ['todo', 'blocked', 'blocked', 'blocked', 'blocked', 'blocked', 'blocked'],
  );
  assert.ok(report[0].next.includes('feel the brand, or see it work?'));
  for (const row of report) {
    assert.equal(typeof row.detail, 'string');
    assert.equal(typeof row.next, 'string');
  }
});

test('read is done only with gave and dial, and its next quotes what was given', () => {
  const noDial = stageReport({files: {'read.md': '- gave: "calm app"\n- fixed: the mark\n'}});
  assert.equal(stateOf(noDial, 'read'), 'todo');
  assert.ok(noDial[0].next.includes('calm app'));
  assert.ok(noDial[0].next.includes('set the dial'));

  const noGave = stageReport({files: {'read.md': '- dial: 0.4\n'}});
  assert.equal(stateOf(noGave, 'read'), 'todo');
  assert.ok(noGave[0].next.includes('feel the brand, or see it work?'));

  const zeroDial = stageReport({files: {'read.md': '- gave: "a name and mood"\n- dial: 0\n'}});
  assert.equal(stateOf(zeroDial, 'read'), 'done');
  assert.equal(stateOf(zeroDial, 'material'), 'todo');
});

test('material is done at 20 sourced facts with no errors', () => {
  const base = {'read.md': readText};
  const nineteen = stageReport({files: {...base, 'material.md': materialLines(19).join('\n')}});
  assert.equal(stateOf(nineteen, 'material'), 'todo');

  const missingSource = materialLines(20);
  missingSource[3] = '- M4: A fact with no source | rival: Rival no, why not';
  const bad = stageReport({files: {...base, 'material.md': missingSource.join('\n')}});
  assert.equal(stateOf(bad, 'material'), 'todo');

  const good = stageReport({files: {...base, 'material.md': materialLines(20).join('\n')}});
  assert.equal(stateOf(good, 'material'), 'done');
  assert.equal(stateOf(good, 'average'), 'todo');
});

test('average is done at 10 list items', () => {
  const base = {
    'read.md': readText,
    'material.md': materialLines(20).join('\n'),
  };
  const nine = stageReport({files: {...base, 'average.md': averageText(9)}});
  assert.equal(stateOf(nine, 'average'), 'todo');

  const ten = stageReport({files: {...base, 'average.md': averageText(10)}});
  assert.equal(stateOf(ten, 'average'), 'done');
  assert.equal(stateOf(ten, 'devices'), 'todo');
  assert.ok(ten.find((row) => row.stage === 'average').next === '');
});

test('devices are done at 24 devices with no errors', () => {
  const base = {
    'read.md': readText,
    'material.md': materialLines(20).join('\n'),
    'average.md': averageText(10),
  };
  const twentyThree = stageReport({files: {...base, 'devices.md': devicesText(23)}});
  assert.equal(stateOf(twentyThree, 'devices'), 'todo');

  const rivalError = stageReport({files: {...base, 'devices.md': devicesText(24, {bad: true})}});
  assert.equal(stateOf(rivalError, 'devices'), 'todo');

  const good = stageReport({files: {...base, 'devices.md': devicesText(24)}});
  assert.equal(stateOf(good, 'devices'), 'done');
  assert.equal(stateOf(good, 'sketch'), 'todo');
  assert.ok(good.find((row) => row.stage === 'sketch').detail.includes('D4'));
});

test('sketch is done when every living device has a still; struck devices need none', () => {
  const base = {
    'read.md': readText,
    'material.md': materialLines(20).join('\n'),
    'average.md': averageText(10),
    'devices.md': devicesText(24),
  };
  const none = stageReport({files: base});
  assert.equal(stateOf(none, 'sketch'), 'todo');

  const missingOne = sketchFiles(Array.from({length: 20}, (_, i) => `D${i + 4}`));
  const short = stageReport({files: {...base, ...missingOne}});
  assert.equal(stateOf(short, 'sketch'), 'todo');
  assert.ok(short.find((row) => row.stage === 'sketch').detail.includes('D24'));

  const withStruckOnly = {...sketchFiles(['D1', 'D2', 'D3'])};
  assert.equal(stateOf(stageReport({files: {...base, ...withStruckOnly}}), 'sketch'), 'todo');

  // D1 to D3 are struck automatically, so stills for D4 to D24 are enough.
  const alive = sketchFiles(Array.from({length: 21}, (_, i) => `D${i + 4}`));
  const done = stageReport({files: {...base, ...alive}});
  assert.equal(stateOf(done, 'sketch'), 'done');
  assert.equal(stateOf(done, 'pick'), 'todo');

  // A sketch/index.ts registration also counts as a still.
  const registered = {
    ...base,
    'sketch/index.ts':
      'export default [' +
      Array.from({length: 21}, (_, i) => `{id: 'D${i + 4}', component: D${i + 4}}`).join(', ') +
      '] satisfies Sketch[];\n',
  };
  assert.equal(stateOf(stageReport({files: registered}), 'sketch'), 'done');
});

test('pick is done when prefs.jsonl has a record', () => {
  const base = {
    'read.md': readText,
    'material.md': materialLines(20).join('\n'),
    'average.md': averageText(10),
    'devices.md': devicesText(24),
    ...sketchFiles(Array.from({length: 21}, (_, i) => `D${i + 4}`)),
  };
  const empty = stageReport({files: {...base, 'prefs.jsonl': '\n  \n'}});
  assert.equal(stateOf(empty, 'pick'), 'todo');
  assert.ok(empty.find((row) => row.stage === 'pick').next.includes('contact.html'));

  const done = stageReport({files: {...base, 'prefs.jsonl': pickLine + '\n'}});
  assert.equal(stateOf(done, 'pick'), 'done');
  assert.equal(stateOf(done, 'score'), 'todo');

  const supplied = stageReport({...base, files: base, picks: [{picked: ['D4']}]});
  assert.equal(stateOf(supplied, 'pick'), 'done');
});

test('score is done when score.md has a valid in-frame invariant', () => {
  const base = {
    'read.md': readText,
    'material.md': materialLines(20).join('\n'),
    'average.md': averageText(10),
    'devices.md': devicesText(24),
    ...sketchFiles(Array.from({length: 21}, (_, i) => `D${i + 4}`)),
    'prefs.jsonl': pickLine,
  };
  for (const line of [
    '- invariant: 0.4, 0.4, 0.7, 0.1',
    '- invariant: -0.1, 0.2, 0.3, 0.3',
    '- invariant: 0.1, 0.2, 0.3',
  ]) {
    const bad = stageReport({files: {...base, 'score.md': `# Score\n${line}\n- thread: the tile\n`}});
    assert.equal(stateOf(bad, 'score'), 'todo', line);
  }
  const good = stageReport({files: {...base, 'score.md': scoreText}});
  assert.equal(stateOf(good, 'score'), 'done');
  assert.ok(good.every((row) => row.state === 'done'));
});

test('a later finished stage is still blocked when an earlier one is not done', () => {
  const files = fullFiles();
  files['read.md'] = '';
  const report = stageReport({files, film: 'cifra'});
  assert.equal(stateOf(report, 'read'), 'todo');
  for (const stage of STAGES.slice(1)) assert.equal(stateOf(report, stage), 'blocked', stage);
  assert.ok(report.slice(1).every((row) => row.detail.startsWith('blocked:')));
});
