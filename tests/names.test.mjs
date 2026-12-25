import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {test} from 'node:test';
import {ROOT} from '../tools/cli/lib.mjs';

test('no two files of code differ only in their capitals: Windows and macOS take one for the other', () => {
  const files = execFileSync('git', ['ls-files', '*.ts', '*.tsx', '*.mjs'], {cwd: ROOT, encoding: 'utf8'}).split('\n').filter(Boolean);
  const stems = new Map();
  for (const f of files) {
    // an import leaves the ending out, so Doors.tsx and doors.ts are the same name too
    const stem = path.posix.join(path.posix.dirname(f), path.posix.basename(f).replace(/\.(tsx?|mjs)$/, ''));
    const low = stem.toLowerCase();
    assert.ok(!stems.has(low) || stems.get(low) === stem, `${f} and ${stems.get(low)} differ only in capitals`);
    stems.set(low, stem);
  }
  assert.ok(files.length > 100);
});
