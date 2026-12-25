import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {test} from 'node:test';
import {ROOT} from '../tools/cli/lib.mjs';
import {brokenCode, boardIndex, boardProblems, signs, starterOf, starters, tasteOf, tastes} from '../tools/start/boards.mjs';

const dir = (id, Taste = 'Tin: my own') => ({id, name: id, says: {Taste}});
const good = `import {Ribbon} from '../../../../src/engine/Ribbon';\nimport {F} from '../../theme';\nimport {easeOut} from '../../../../src/engine/motion';\nexport const LOOK: Look = {};\nexport const Key = () => <Ribbon />;`;

test('every ready taste is found by its name and has code that exists', () => {
  const list = tastes();
  assert.ok(list.length >= 5);
  for (const t of list) {
    assert.ok(t.code.length, t.name);
    for (const c of t.code) assert.ok(['.ts', '.tsx'].some((x) => fs.existsSync(path.join(ROOT, 'src/engine', c + x))), `${t.page}: ${c}`);
    assert.equal(tasteOf(`${t.name} — with a few words`, list)?.name, t.name);
  }
  assert.equal(tasteOf('Carbon copy', list), null);
});

test('boards that use the kit are left alone', () => {
  assert.deepEqual(boardProblems({'A.tsx': good, 'index.ts': ''}, [dir('A', 'One line. Thick')]), []);
});

test('a taste that is named and not used, boxes with text, and a missing file are named', () => {
  const box = `import {ease} from 'x/theme';\nexport const Key = () => <div style={{background: '#fff'}}>Invoice</div>;`;
  const said = boardProblems({'A.tsx': box, 'B.tsx': box}, [dir('A', 'Low sun, long'), dir('B'), dir('C')]).join('\n');
  assert.match(said, /A says its taste is Low sun and does not use it/);
  assert.match(said, /B is made of boxes and text only/);
  assert.match(said, /C has no file of its own/);
});

test('the small signs are named, and a reason lets one through', () => {
  const signs = `${good}
const s = {fontFamily: 'Gabarito', transform: 'rotate(-2deg)'};
const l = {letterSpacing: 3, textTransform: 'uppercase'};
const p = {borderRadius: 999};
const g = {boxShadow: '0 0 60px #40f'};
const w = f > 54 ? 'Paid' : 'Sent';`;
  const said = boardProblems({'A.tsx': signs.replace("import {F} from '../../theme';\n", '')}, [dir('A')]);
  for (const x of [/never loads it/, /tilts/, /spaced capitals/, /a pill/, /a glow/, /blink/]) assert.ok(said.some((l) => x.test(l)), String(x));
  assert.deepEqual(boardProblems({'A.tsx': `${good}\nconst s = {transform: 'rotate(-2deg)'}; // on purpose: the hand leans on it`}, [dir('A')]), []);
  assert.deepEqual(boardProblems({'A.tsx': `${good}\nconst c = f > 54 ? '#fff' : '#000';`}, [dir('A')]), []);
});

test('a starter scene is a whole board file, belongs to a taste, and has to be made your own', () => {
  for (const slug of starters()) {
    const text = fs.readFileSync(starterOf(slug), 'utf8');
    assert.ok(fs.existsSync(path.join(ROOT, 'docs/tastes', `${slug}.md`)) || slug === 'collage', slug);
    for (const x of ['Key', 'Use', 'Move', 'frames', 'LOOK']) assert.match(text, new RegExp(`export (?:const|function) ${x}\\b`), `${slug}: ${x}`);
    assert.match(text, /filmFonts\('__ID__'/, slug);
    assert.ok((text.match(/\/\/ PLACEHOLDER\b/g) ?? []).length, slug);
    assert.deepEqual(signs(text), [], slug);
  }
  assert.match(boardProblems({'A.tsx': `${good}\nconst SAY = 'Hello'; // PLACEHOLDER`}, [dir('A')]).join(), /A still shows 1 thing from the starter scene/);
  assert.match(boardIndex(['A', 'C']), /import \* as C from '.\/C';[\s\S]*C-move', component: C.Move, frames: C.frames/);
});

test('code that cannot be read is named with its file and line', async (t) => {
  if (!(await import('typescript').then(() => true, () => false))) return t.skip('TypeScript is not installed');
  assert.deepEqual(await brokenCode({'A.tsx': 'export const Key = () => <svg><path d="M0 0" /></svg>;', 'read.md': '(('}), []);
  assert.match((await brokenCode({'B.tsx': 'const a = 1;\nconst b = f(1, [2);'})).join(), /^B\.tsx:2 is not valid code: /);
});
