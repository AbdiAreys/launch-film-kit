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
  'README.md', 'AGENTS.md', 'CREDITS.md', 'CHANGELOG.md', 'films/hourfold/README.md', 'films/moons/README.md',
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
    assert.ok(!/: /.test(head[2]) && !/ #/.test(head[2]), `${s}: a ": " or " #" in an unquoted description is not valid YAML`);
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

/** A heading's anchor as GitHub makes it. */
const anchor = (heading) => heading.trim().toLowerCase().replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/ /g, '-');

test('docs: every link to a heading finds it', () => {
  for (const page of pages) {
    for (const [, target, hash] of read(ROOT, page).matchAll(/\]\(([^)#\s:]*)#([^)\s]+)\)/g)) {
      const file = target ? path.join(path.dirname(page), decodeURI(target)) : page;
      if (!file.endsWith('.md')) continue;
      const body = read(ROOT, file).replace(/^```[\s\S]*?^```/gm, '');
      const anchors = [...body.matchAll(/^#+ (.+)$/gm)].map(([, h]) => anchor(h));
      assert.ok(anchors.includes(hash), `${page} links to ${file}#${hash}, which has no such heading`);
    }
  }
});

test('docs: every script in tools/ that a page names exists', () => {
  for (const page of pages.filter((p) => !p.includes('/cinetic/'))) {
    for (const [name] of read(ROOT, page).matchAll(/\btools\/[\w./-]+\.(?:mjs|py|sh)\b/g)) assert.ok(fs.existsSync(path.join(ROOT, name)), `${page} names ${name}`);
  }
});

test('docs: AGENTS.md lists every command', () => {
  const {scripts} = JSON.parse(read(ROOT, 'package.json'));
  const table = read(ROOT, 'AGENTS.md').split('## Commands')[1].split('\n## ')[0];
  for (const name of Object.keys(scripts)) assert.ok(table.includes(`\`${name}\``) || table.includes(`npm ${name}`), `AGENTS.md does not list ${name}`);
});

test('docs: every npm command exists', () => {
  const {scripts} = JSON.parse(read(ROOT, 'package.json'));
  for (const page of pages) {
    for (const [, name] of read(ROOT, page).matchAll(/npm run ([a-z0-9][a-z0-9-]*)/g)) assert.ok(scripts[name], `${page} uses npm run ${name}`);
  }
});

test('docs: AGENTS.md is right about how much there is to read before the first frame', () => {
  const part = read(ROOT, 'AGENTS.md').split('## Read these first')[1].split('Before you show')[0];
  const files = new Set([...part.matchAll(/\]\(([\w./-]+\.md)[)#]/g)].map(([, f]) => f).filter((f) => !/tech|worlds|plates|flashes/.test(f)));
  const said = part.match(/about (\d+) KB in all, and the pages of the two example films, (\d+) KB/).slice(1).map(Number);
  const size = (list) => list.reduce((n, f) => n + fs.statSync(path.join(ROOT, f)).size, 0) / 1000;
  assert.ok(Math.abs(size([...files]) - said[0]) < 6, `the pages are ${size([...files]).toFixed(0)} KB, not ${said[0]}`);
  assert.ok(Math.abs(size(['films/press/README.md', 'films/moons/README.md']) - said[1]) < 3, 'the pages of the two films');
});
