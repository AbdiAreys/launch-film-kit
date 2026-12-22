// An agent's first move with a command it does not know is --help. That must explain the command and do nothing else.
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {ROOT} from '../tools/cli/lib.mjs';

const {scripts} = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const commands = Object.entries(scripts).flatMap(([name, line]) => {
  const script = /^node (tools\/cli\/[\w-]+\.mjs)$/.exec(line)?.[1];
  return script ? [[name, script]] : [];
});

test('every npm command answers --help', {concurrency: 4}, async (t) => {
  assert.ok(commands.length > 20);
  await Promise.all(commands.map(([name, script]) => t.test(name, () => new Promise((done, fail) => {
    execFile(process.execPath, [script, '--help'], {cwd: ROOT, timeout: 60000}, (error, stdout, stderr) => {
      if (error) return fail(new Error(`${name} --help failed: ${stderr || error.message}`));
      if (!stdout.includes(`npm run ${name}`)) return fail(new Error(`${name} --help does not show how to call it:\n${stdout.slice(0, 300)}`));
      done();
    });
  }))));
});
