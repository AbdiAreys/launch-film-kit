import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {shotsIn} from '../tools/audit/pace.mjs';
import {ROOT} from '../tools/cli/lib.mjs';

test('pace: names the shots a window falls in, not the ones it only touches', () => {
  const shots = {b: {from: 60, to: 120}, a: {from: 0, to: 60}, c: {from: 120, to: 180}};
  assert.deepEqual(shotsIn(shots, 30, 60), ['a']);
  assert.deepEqual(shotsIn(shots, 50, 130), ['a', 'b', 'c']);
  assert.deepEqual(shotsIn({}, 0, 30), []);
});

test('cinetic: bundled whole inside the film skill, with its licence, and not hidden from git', () => {
  const dir = path.join(ROOT, '.agents', 'skills', 'make-launch-film', 'cinetic');
  for (const f of ['LICENSE.txt', 'GUIDE.md', 'assets/review.html', 'references/catalog.json', 'references/effects.md', 'references/launch.md', 'references/type-and-vfx.md', 'scripts/fx.py', 'scripts/tempo.py', 'scripts/study.py']) assert.ok(fs.existsSync(path.join(dir, f)), f);
  assert.match(fs.readFileSync(path.join(dir, 'LICENSE.txt'), 'utf8'), /MIT License/);
  assert.ok(!fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8').split(/\r?\n/).includes('references/'), 'a bare references/ would ignore the skill\'s own guides');
});
