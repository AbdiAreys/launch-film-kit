import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {ROOT} from '../tools/cli/lib.mjs';
import {fileOf, findPieces, leftOut, loadPieces, nearPieces, pieceFindings} from '../tools/cli/pieces.mjs';

const all = await loadPieces();

test('pieces: every one in the catalogue is in the kit, once', () => {
  assert.equal(all.length, 192);
  assert.equal(new Set(all.map((p) => p.name)).size, all.length);
  for (const p of all) assert.ok(fileOf(p), `${p.name} has no file`);
});

test('pieces: found by their job, their subject, their mood and by words', () => {
  const calm = findPieces(all, {purpose: 'join', mood: 'calm'});
  assert.ok(calm.some((p) => p.name === 'DiveInto') && calm.every((p) => p.purpose.includes('join') && p.mood.includes('calm')));
  assert.ok(findPieces(all, {words: ['camera', 'dives']}).some((p) => p.name === 'DiveInto'));
  assert.equal(findPieces(all, {words: ['no such thing']}).length, 0);
  // an agent asks in a sentence, and an empty answer sends it back to its own head
  assert.ok(nearPieces(all, ['a dot becomes the search caret']).slice(0, 3).some((p) => p.name === 'DotCaret'));
  assert.equal(nearPieces(all, ['zebra']).length, 0);
});

test('pieces: one or two in a film, and none that breaks a rule of this kit', () => {
  const film = (...names) => ({'a.tsx': `import {X} from '../../src/cinetic/kit/library/turns/X';\n${names.map((n) => `<${n} at={3} />`).join('\n')}`});
  assert.deepEqual(pieceFindings(film('DiveInto', 'PickList'), all), []);
  assert.deepEqual(pieceFindings({'a.tsx': '<DiveInto /><GlitchCut /><PickList /><RiseLine />'}, all), [], 'parts of the film that only share a name');
  assert.match(pieceFindings(film('DiveInto', 'PickList', 'RiseLine', 'MorphBox'), all)[0].msg, /4 ready-made pieces/);
  assert.match(pieceFindings(film('GlitchCut'), all)[0].msg, /leaves out: the picture breaks/);
  assert.match(pieceFindings(film('PixelStair', 'BlockBurst'), all)[0].msg, /made of cells or dots/);
  assert.equal(pieceFindings({'a.tsx': "import {DiveInto} from '../../src/cinetic/kit';"}, all)[0].level, 'error');
  const out = all.filter(leftOut);
  assert.ok(out.every((p) => /\w/.test(leftOut(p))) && out.length > 30 && out.length < 60, `${out.length} left out`);
  // every name in the lists is a piece: a wrong one would never be found
  const text = fs.readFileSync(path.join(ROOT, 'tools', 'cli', 'pieces.mjs'), 'utf8');
  const lists = text.slice(text.indexOf('const LEAVE = {'), text.indexOf('/** Pieces whose camera'));
  for (const [, n] of lists.matchAll(/'([A-Z][A-Za-z0-9]+)'/g)) assert.ok(all.some((p) => p.name === n), `${n} is not a piece`);
  // the prop that stops a camera's creep is one the piece really has
  const lands = text.slice(text.indexOf('const LANDS = {'), text.indexOf('/** Why this kit leaves'));
  for (const [, n, prop] of lands.matchAll(/([A-Z][A-Za-z0-9]+): '([a-z]+)=/g)) assert.match(fs.readFileSync(fileOf(all.find((p) => p.name === n)), 'utf8'), new RegExp(`\\b${prop}\\?:`), `${n} has no ${prop}`);
});

test('pieces: no film brings in all of them at once, and the author is credited', () => {
  const walk = (dir) => fs.readdirSync(dir, {withFileTypes: true}).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []));
  for (const f of walk(path.join(ROOT, 'films'))) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /cinetic\/kit(\/library)?'/, `${f} imports the whole library`);
  assert.match(fs.readFileSync(path.join(ROOT, 'CREDITS.md'), 'utf8'), /Leonxlnx/);
  assert.match(fs.readFileSync(path.join(ROOT, 'src', 'cinetic', 'LICENSE.txt'), 'utf8'), /MIT License[\s\S]*Leonxlnx/);
});
