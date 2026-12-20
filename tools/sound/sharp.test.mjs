// The mixer names a sound that is all edge and no weight, and leaves a soft low note alone.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import test from 'node:test';
import {ROOT, which} from '../cli/lib.mjs';

const skip = which('uv') ? false : 'uv is not installed (Python sound tests skipped)';
const py = `
from audio import is_sharp
from foley import make
low = {'layers': [{'make': 'tone', 'from': 98, 'to': 87.3, 'glide': 0.05, 'rise': 0.012, 'fall': 0.25}, {'make': 'felt', 'note': 'F', 'size': 0.8, 'gain': -7}], 'eq': ['lp 1600']}
knock = {'make': 'stone', 'size': 0.3, 'hard': 0.8, 'weight': 0.3, 'grit': 0, 'bounces': 0}
for spec in (low, knock):
    print([bool(is_sharp(make('x', spec, 1, v)[0])) for v in range(3)])
`;

test('is_sharp passes a soft low note and catches stone on stone', {skip}, () => {
  const r = spawnSync(which('uv'), ['run', '--quiet', '--with', 'numpy', '--with', 'scipy', 'python', '-c', py], {cwd: path.join(ROOT, 'tools', 'sound'), encoding: 'utf8'});
  assert.equal(r.stdout.trim().replaceAll('\r', ''), '[False, False, False]\n[True, True, True]', r.stderr);
});
