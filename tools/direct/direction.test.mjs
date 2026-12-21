// Direction parsers and pure rules on small made-up fixtures.
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  deviceFindings,
  materialFindings,
  parseDevices,
  parseLog,
  parseMaterial,
  parseRead,
  parseScore,
  strikes,
} from './direction.mjs';
import {contentWords, HYPE, overlap, STOPWORDS} from './words.mjs';

const materialText = [
  '- M1: The name is a Spanish verb root: cifrar means to encrypt | source: https://dle.rae.es/cifrar | rival: Bitwarden no, its name is English and not a verb',
  '- M2: The mark is the letter C followed by a colon | source: brand/logo.svg | rival: 1Password no, its mark is a keyhole',
  '- M3: The empty-state line reads "escribe una clave" | source: capture:onboarding.png | rival: 1Password no, its empty state says "Add item"',
  '- M4: The mark turns into a colon when rotated | source: docs/turn.md',
].join('\n');
const material = parseMaterial(materialText);

const devicesText = [
  '# Devices',
  '- D1: The mark is also a pair of eyes | cites: M2',
  '- D2: Encrypting is also conjugating a verb | cites: M1',
  '- D3: The empty state is also a locked door | cites: M3',
  '- D4: A colon is also two dots in a row | cites: M2',
].join('\n');
const devices = parseDevices(devicesText);

const averageText = [
  '# Average film',
  'The obvious version is a highlight reel.',
  '- A pair of eyes looks back at the viewer from the mark',
  '- Slow pans over a laptop on a desk',
].join('\n');

const logText = [
  '2026-12-20 | oldfilm | Encrypting is like conjugating a regular verb',
].join('\n');

test('words: stopwords, content words, overlap and hype list', () => {
  for (const w of ['about', 'their', 'film', 'shots', 'screen', 'scene']) assert.ok(STOPWORDS.has(w));
  assert.equal(STOPWORDS.has('colon'), false);
  assert.deepEqual([...contentWords('The colon is also a pair of eyes')].sort(), ['colon', 'eyes', 'pair']);
  assert.deepEqual([...contentWords('El cifrar es señor')].sort(), ['cifrar', 'señor']);
  const o = overlap('The colon is also a pair of eyes', 'A pair of eyes looks back at the viewer from the mark');
  assert.deepEqual(o.shared, ['pair', 'eyes']);
  assert.ok(Math.abs(o.share - 2 / 3) < 1e-9);
  assert.deepEqual(overlap('', 'A pair of eyes'), {shared: [], share: 0});
  assert.equal(overlap('The colon', '').share, 0);
  assert.ok(HYPE.has('cutting-edge'));
  assert.ok(HYPE.has('seamless'));
  assert.equal(HYPE.has('colon'), false);
});

test('read: parses quoted words, dial and fixed', () => {
  const r = parseRead('# Read\n- gave: "show the map"\n- dial: 0.3\n- fixed: the mark\n');
  assert.deepEqual(r, {gave: 'show the map', dial: 0.3, fixed: 'the mark'});
  assert.equal(parseRead('- gave: ""\n').dial, null);
});

test('material parser: id, fact, source, rival note, line; ignores prose', () => {
  assert.equal(material.length, 4);
  assert.deepEqual(material[0], {
    id: 'M1',
    fact: 'The name is a Spanish verb root: cifrar means to encrypt',
    source: 'https://dle.rae.es/cifrar',
    rival: {name: 'Bitwarden', why: 'its name is English and not a verb'},
    line: 1,
  });
  assert.deepEqual(material[1].rival, {name: '1Password', why: 'its mark is a keyhole'});
  assert.equal(material[2].source, 'capture:onboarding.png');
  assert.equal(material[3].rival, null);
  assert.equal(material[3].line, 4);

  const skipped = parseMaterial('\n# Notes\nSome prose line\n- not a fact\n- M7: A fact here | source: docs/a.md\n');
  assert.equal(skipped.length, 1);
  assert.equal(skipped[0].line, 5);
  const noSource = parseMaterial('- M1: A fact with no source | rival: X no, y\n')[0];
  assert.equal(noSource.source, '');
});

test('material findings: twenty good facts pass with zero findings', () => {
  const lines = Array.from(
    {length: 20},
    (_, i) =>
      `- M${i + 1}: Fact number ${i + 1} sits in the product record | source: docs/page-${i + 1}.md | rival: Rival${i + 1} no, it does not`,
  );
  const items = parseMaterial(lines.join('\n'));
  assert.equal(items.length, 20);
  assert.deepEqual(materialFindings(items), []);
});

test('material findings: missing source fails, a sourced fact passes', () => {
  const bad = parseMaterial('- M1: The mark is a letter | rival: Rival no, y\n');
  const findings = materialFindings(bad, {min: 1});
  assert.equal(findings.length, 1);
  assert.equal(findings[0].level, 'error');
  assert.equal(findings[0].rule, 'material-source');
  const good = parseMaterial('- M1: The mark is a letter | source: brand/logo.svg\n');
  assert.deepEqual(materialFindings(good, {min: 1}), []);
});

test('material findings: hype words fail whole-word, case-insensitive, and plain facts pass', () => {
  const bad = parseMaterial('- M1: A seamless and Powerful sync | source: docs/a.md\n')[0];
  const findings = materialFindings([bad], {min: 1});
  assert.equal(findings.length, 2);
  for (const f of findings) {
    assert.equal(f.level, 'error');
    assert.equal(f.rule, 'material-hype');
    assert.ok(f.msg.startsWith('M1: '));
    assert.ok(f.msg.includes('Write what it does, a number or a quote instead.'));
  }
  assert.ok(findings.some((f) => f.msg.includes('"seamless"')));
  assert.ok(findings.some((f) => f.msg.includes('"powerful"')));

  const edge = parseMaterial('- M2: A cutting-edge dock | source: docs/a.md\n')[0];
  assert.ok(materialFindings([edge], {min: 1}).some((f) => f.msg.includes('"cutting-edge"')));

  const smartwatch = parseMaterial('- M3: The smartwatch counts steps | source: docs/a.md\n')[0];
  assert.deepEqual(materialFindings([smartwatch], {min: 1}), []);
  const smart = parseMaterial('- M4: A Smart dock holds tools | source: docs/a.md\n')[0];
  assert.ok(materialFindings([smart], {min: 1}).some((f) => f.rule === 'material-hype' && f.msg.includes('"smart"')));
});

test('material findings: a repeated id fails, distinct ids pass', () => {
  const dup = parseMaterial(
    [
      '- M1: The mark is a letter | source: docs/a.md',
      '- M1: The name is a verb | source: docs/b.md',
    ].join('\n'),
  );
  const findings = materialFindings(dup, {min: 2});
  assert.equal(findings.length, 1);
  assert.equal(findings[0].level, 'error');
  assert.equal(findings[0].rule, 'material-dup');
  const distinct = parseMaterial(
    [
      '- M1: The mark is a letter | source: docs/a.md',
      '- M2: The name is a verb | source: docs/b.md',
    ].join('\n'),
  );
  assert.deepEqual(materialFindings(distinct, {min: 2}), []);
});

test('material findings: under the minimum warns with the digging advice', () => {
  const items = parseMaterial(
    [
      '- M1: The mark is a letter | source: docs/a.md',
      '- M2: The name is a verb | source: docs/b.md',
      '- M3: The line greets the user | source: docs/c.md',
    ].join('\n'),
  );
  const findings = materialFindings(items);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].level, 'warn');
  assert.equal(findings[0].rule, 'material-few');
  assert.equal(
    findings[0].msg,
    '3 facts. Dig to at least 20 before ideas: the name, the mark turned and cropped, real interface strings, numbers, history, one true thing about the person who uses it.',
  );
  assert.deepEqual(materialFindings(items, {min: 3}), []);
});

test('devices parser: sentence, cites, still default and line', () => {
  const parsed = parseDevices(
    [
      '# Devices',
      '- D1: The colon is also a pair of eyes | cites: M2',
      '- D2: Encrypting is also conjugating a verb | cites: M1, M3 | still: D2alt',
    ].join('\n'),
  );
  assert.equal(parsed.length, 2);
  assert.deepEqual(parsed[0], {
    id: 'D1',
    device: 'The colon is also a pair of eyes',
    cites: ['M2'],
    still: 'D1',
    line: 2,
    group: '',
    cut: '',
  });
  assert.deepEqual(parsed[1].cites, ['M1', 'M3']);
  assert.equal(parsed[1].still, 'D2alt');
  assert.equal(parseDevices('- D5: A sentence | cites: \n')[0].cites.length, 0);
});

test('device findings: good devices with real cites, rivals and shared words pass', () => {
  const good = parseDevices('- D1: The colon is also a pair of eyes | cites: M2\n');
  assert.deepEqual(deviceFindings(good, material, {brand: 'cifra'}), []);
  const verb = parseDevices('- D2: Encrypting is also conjugating a verb | cites: M1, M3\n');
  assert.deepEqual(deviceFindings(verb, material, {brand: 'cifra'}), []);
});

test('device findings: an absent cite or no cites fails', () => {
  const absent = parseDevices('- D1: The colon is also a pair of eyes | cites: M9\n');
  const f1 = deviceFindings(absent, material, {brand: 'cifra'});
  assert.ok(f1.some((f) => f.level === 'error' && f.rule === 'device-cite' && f.msg.startsWith('D1: ')));
  assert.ok(f1.every((f) => f.msg.startsWith('D1: ')));

  const none = parseDevices('- D2: The colon is also a pair of eyes\n');
  const f2 = deviceFindings(none, material, {brand: 'cifra'});
  assert.ok(f2.some((f) => f.level === 'error' && f.rule === 'device-cite' && f.msg.startsWith('D2: ')));
});

test('device findings: facts with no rival note fail, facts with one pass', () => {
  const noRival = parseDevices('- D1: The mark is also a colon cap | cites: M4\n');
  const findings = deviceFindings(noRival, material, {brand: 'cifra'});
  assert.equal(findings.length, 1);
  assert.equal(findings[0].level, 'error');
  assert.equal(findings[0].rule, 'device-rival');
  assert.ok(findings[0].msg.startsWith('D1: '));
  assert.ok(findings[0].msg.includes('a rival could make this film too; cite a fact that is false for a named rival.'));

  const rival = parseDevices('- D2: The mark is also a colon cap | cites: M2\n');
  assert.deepEqual(deviceFindings(rival, material, {brand: 'cifra'}), []);
});

test('device findings: brand stuffing fails, a device using the fact words passes', () => {
  const stuffed = parseDevices('- D1: Cifra is also cifra | cites: M2\n');
  const f1 = deviceFindings(stuffed, material, {brand: 'cifra'});
  assert.equal(f1.length, 1);
  assert.equal(f1[0].level, 'error');
  assert.equal(f1[0].rule, 'device-name-only');
  assert.ok(f1[0].msg.startsWith('D1: '));
  assert.ok(f1[0].msg.includes('say what the name or mark is, in the words the cited fact uses.'));

  const real = parseDevices('- D2: The colon is also a pair of eyes | cites: M2\n');
  assert.deepEqual(deviceFindings(real, material, {brand: 'cifra'}), []);
});

test('strikes: the first three are struck, a fresh fourth is kept', () => {
  const struck = strikes(devices, averageText, logText);
  assert.equal(struck.get('D1'), 'first three ideas');
  assert.equal(struck.get('D2'), 'first three ideas');
  assert.equal(struck.get('D3'), 'first three ideas');
  assert.equal(struck.has('D4'), false);
  // D2 also matches the log line, but the first reason wins
  assert.equal(struck.get('D2'), 'first three ideas');
});

test('strikes: a device the director cut is struck with the reason, and first-three still comes first', () => {
  const list = parseDevices(['- D1: One | cites: M1 | cut: dull', '- D2: Two | cites: M1', '- D3: Three | cites: M1', '- D4: Four | cites: M1 | cut: no still can show it', '- D5: Five | cites: M1'].join('\n'));
  assert.equal(list[3].cut, 'no still can show it');
  assert.equal(list[4].cut, '');
  const struck = strikes(list, '', '');
  assert.equal(struck.get('D1'), 'first three ideas');
  assert.equal(struck.get('D4'), 'cut: no still can show it');
  assert.equal(struck.has('D5'), false);
});

test('strikes: a device matching an average item is struck with that item named', () => {
  const one = parseDevices('- D1: The mark is also a pair of eyes | cites: M2\n');
  const struck = strikes(one, averageText, '', {firstThree: false});
  assert.equal(struck.get('D1'), 'matches the obvious film: "A pair of eyes looks back at the viewer from the mark"');
});

test('strikes: a device matching a log line is struck with the old film named', () => {
  const one = parseDevices('- D1: Encrypting is also conjugating a verb | cites: M1\n');
  const struck = strikes(one, '', logText, {firstThree: false});
  assert.equal(struck.get('D1'), 'used before in oldfilm');
});

test('strikes: fresh devices, one shared word, and a higher share threshold are kept', () => {
  const fresh = strikes(devices, averageText, logText, {firstThree: false});
  assert.equal(fresh.has('D3'), false);
  assert.equal(fresh.has('D4'), false);
  assert.equal(fresh.get('D1'), 'matches the obvious film: "A pair of eyes looks back at the viewer from the mark"');
  assert.equal(fresh.get('D2'), 'used before in oldfilm');

  const oneWord = parseDevices('- D1: The colon is also a pair | cites: M2\n');
  assert.equal(strikes(oneWord, '- A pair looks back', '', {firstThree: false}).has('D1'), false);

  const turn = parseDevices('- D1: The mark is also a pair of open eyes | cites: M2\n');
  assert.equal(strikes(turn, averageText, '', {firstThree: false, share: 0.8}).has('D1'), false);
  assert.equal(strikes(turn, averageText, '', {firstThree: false, share: 0.75}).has('D1'), true);
});

test('log parser: date, film and device sentence; ignores other lines', () => {
  const log = parseLog(
    [
      '# Devices log',
      '',
      '2026-12-20 | oldfilm | Encrypting is also conjugating a verb',
      'not a log line',
      '2026-12-21 | other | The colon is also a pair of eyes',
    ].join('\n'),
  );
  assert.deepEqual(log, [
    {date: '2026-12-20', film: 'oldfilm', device: 'Encrypting is also conjugating a verb'},
    {date: '2026-12-21', film: 'other', device: 'The colon is also a pair of eyes'},
  ]);
  assert.deepEqual(parseLog(''), []);
});

test('score parser: a valid score reads all fields', () => {
  const score = parseScore(
    [
      '# Score',
      '- invariant: 0.42, 0.38, 0.16, 0.24',
      '- thread: the C: tile',
      '- second reading: 0.63',
      '- cuts per quarter: 3, 3, 1, 0.5',
    ].join('\n'),
  );
  assert.deepEqual(score, {
    invariant: {x: 0.42, y: 0.38, w: 0.16, h: 0.24},
    thread: 'the C: tile',
    secondReading: 0.63,
    cutsPerQuarter: [3, 3, 1, 0.5],
  });
  const edge = parseScore('- invariant: 0.5, 0.5, 0.5, 0.5\n');
  assert.deepEqual(edge.invariant, {x: 0.5, y: 0.5, w: 0.5, h: 0.5});
});

test('score parser: invalid or missing invariants become null, other fields still parse', () => {
  const bad = [
    '- invariant: 0.4, 0.4, 0.7, 0.1', // x + w > 1
    '- invariant: 0.1, 0.8, 0.2, 0.3', // y + h > 1
    '- invariant: -0.1, 0.2, 0.3, 0.3', // out of range
    '- invariant: 1.1, 0.1, 0.1, 0.1', // out of range
    '- invariant: 0.1, 0.2, 0.3', // only three numbers
    '- invariant: 0.1, 0.2, 0.3, nope', // not numbers
    '- invariant: 0.2, 0.5, 0.9, 0.5', // too wide
  ];
  for (const line of bad) {
    const score = parseScore(`# Score\n${line}\n- thread: the C: tile\n- cuts per quarter: 2, 0\n`);
    assert.equal(score.invariant, null, line);
    assert.equal(score.thread, 'the C: tile');
    assert.deepEqual(score.cutsPerQuarter, [2, 0]);
  }
  const missing = parseScore('# Score\n- second reading: 0.4\n');
  assert.equal(missing.invariant, null);
  assert.equal(missing.secondReading, 0.4);
  assert.deepEqual(missing.cutsPerQuarter, []);
  assert.equal(parseScore('- second reading: nope\n').secondReading, null);
});

test('strikes the first three of each writer when devices.md has writer headings', () => {
  const text = [
    '## writer a',
    '- D1: one | cites: M1',
    '- D2: two | cites: M1',
    '- D3: three | cites: M1',
    '- D4: four | cites: M1',
    '## writer b',
    '- D5: five | cites: M1',
    '- D6: six | cites: M1',
    '- D7: seven | cites: M1',
    '- D8: eight | cites: M1',
  ].join('\n');
  const devices = parseDevices(text);
  assert.equal(devices[4].group, 'writer b');
  const s = strikes(devices, '', '');
  assert.deepEqual([...s.keys()], ['D1', 'D2', 'D3', 'D5', 'D6', 'D7']);
});
