// The instructions are code here: an agent follows them word for word. So a broken link, a command that does not exist or a skill
// that a harness would refuse to load fails the build.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {ROOT} from '../tools/cli/lib.mjs';

const SKILLS = path.join(ROOT, '.agents', 'skills');
const read = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const skills = fs.readdirSync(SKILLS);
const pages = [
  'README.md', 'AGENTS.md', 'CREDITS.md', 'CHANGELOG.md', 'films/hourfold/README.md',
  ...fs.readdirSync(path.join(ROOT, 'docs')).filter((f) => f.endsWith('.md')).map((f) => `docs/${f}`),
  ...skills.map((s) => `.agents/skills/${s}/SKILL.md`),
  ...['GUIDE.md', 'references/directing.md', 'references/effects.md', 'references/launch.md', 'references/tools.md', 'references/type-and-vfx.md'].map((f) => `.agents/skills/make-launch-film/cinetic/${f}`),
];

test('skills: loadable by Codex, ChatGPT and Antigravity', () => {
  for (const s of skills) {
    const text = read(SKILLS, s, 'SKILL.md');
    const head = /^---\nname: (.+)\ndescription: (.+)\n---\n/.exec(text.replaceAll('\r\n', '\n'));
    assert.ok(head, `${s}: frontmatter is name, then a one-line description`);
    assert.equal(head[1], s, `${s}: the name is the folder's name`);
    assert.ok(head[2].length <= 1024, `${s}: the description has at most 1,024 characters`);
    assert.match(head[2], /Use when/, `${s}: the description says when to use it`);
    assert.match(head[2], /Don't use for/, `${s}: the description says when not to`);
    assert.ok(Buffer.byteLength(text) < 24000 && text.split('\n').length < 500, `${s}: under 24,000 bytes and 500 lines`);
  }
});

test('docs: every link to a file leads somewhere', () => {
  for (const page of pages) {
    for (const [, target] of read(ROOT, page).matchAll(/\]\(([^)#\s]+)[^)]*\)/g)) {
      if (/^[a-z]+:/.test(target)) continue;
      assert.ok(fs.existsSync(path.join(ROOT, path.dirname(page), decodeURI(target))), `${page} links to ${target}`);
    }
  }
});

test('docs: every npm command exists', () => {
  const {scripts} = JSON.parse(read(ROOT, 'package.json'));
  for (const page of pages) {
    for (const [, name] of read(ROOT, page).matchAll(/npm run ([a-z0-9][a-z0-9-]*)/g)) assert.ok(scripts[name], `${page} uses npm run ${name}`);
  }
});
