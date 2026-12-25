import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {test} from 'node:test';
import {ROOT} from '../tools/cli/lib.mjs';
import {boardProblems, tasteOf, tastes} from '../tools/start/boards.mjs';

const dir = (id, Taste = 'Tin: my own') => ({id, name: id, says: {Taste}});
const good = `import {Ribbon} from '../../../../src/engine/Ribbon';\nimport {F} from '../../theme';\nimport {easeOut} from '../../../../src/engine/motion';\nexport const Key = () => <Ribbon />;`;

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
