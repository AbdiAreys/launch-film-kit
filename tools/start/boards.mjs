// What the code of the exploration's boards says about them, before anybody looks. A model that is told "design it" often answers with
// boxes that hold text. These are the signs of that, and each has made a real first round fail.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from '../cli/lib.mjs';

const plain = (s = '') => s.toLowerCase().replace(/[^a-z]+/g, ' ').trim();

/** The tastes that are ready: {name, page, code: ['Ribbon', 'stroke']}, read from docs/tastes. */
export const tastes = (root = ROOT) => {
  const dir = path.join(root, 'docs', 'tastes');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => {
    const text = fs.readFileSync(path.join(dir, f), 'utf8');
    return {
      name: /^# ([^:\n]+)/.exec(text)?.[1].trim() ?? f,
      page: `docs/tastes/${f}`,
      code: [...new Set([...text.matchAll(/src\/engine\/(\w+)/g)].map((m) => m[1]))],
    };
  });
};
/** The ready taste a direction names, or null when it has one of its own. */
export const tasteOf = (says = '', list = tastes()) => list.find((t) => plain(says).startsWith(plain(t.name))) ?? null;

const clean = (source) => source.split(/\r?\n/).filter((l) => !/\/\/ on purpose:/.test(l)).join('\n').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:])\/\/.*$/gm, '$1');
const MADE = /<(?:svg|path|canvas|Img|Photo|Clip|Capture|OffthreadVideo)\b|(?:h|createElement)\(\s*['"](?:svg|canvas|path)['"]|getContext\(|staticFile\(/;
const QUIET = ['sketch', 'motion', 'fonts', 'measure', 'grid', 'film', 'fontGate'];
const engineParts = (code) => [...code.matchAll(/src\/engine\/([\w/]+)/g)].map((m) => m[1].split('/').at(-1)).filter((n) => !QUIET.includes(n));

/** The small signs that nobody designed a picture, in the code of a board or a shot. */
export const signs = (code) => {
  const out = [];
  const say = (what) => out.push(what);
  const tilt = [...code.matchAll(/rotate\((-?\d+(?:\.\d+)?)deg\)/g)].find((m) => Math.abs(+m[1]) > 0 && Math.abs(+m[1]) <= 12);
  if (tilt) say(`"${tilt[0]}" tilts something a little to make it lively. Straight, or turned because something turned it`);
  if (/textTransform:\s*['"]uppercase['"]/.test(code) && /letterSpacing:\s*['"]?0*\.?[1-9]/.test(code)) say('small spaced capitals as a label. Say it in the sentence, or leave it out');
  if (/borderRadius:\s*(?:['"]?(?:999+|50vh|100vh|\d{3,}px)|\d{3,}\b)/.test(code)) say('a pill. Give the control the shape it has in the product');
  if (/boxShadow:\s*['"`]0 0 \d{2,}|(?:textShadow|drop-shadow)[^;\n]*\b0 0 \d{2,}/.test(code)) say('a glow. Light comes from something in the picture and falls on something');
  const swap = /\{?\b(?:f|frame)\s*[<>]=?\s*[\w.]+\s*\?\s*(['"`])[^'"`\n]+\1\s*:\s*(['"`])[^'"`\n]*\2/.exec(code);
  if (swap && !/^\{?\w+\s*[<>]=?\s*[\w.]+\s*\?\s*(['"`])(?:#|var|none|visible|hidden|auto|block|url)/.test(swap[0])) say(`"${swap[0].slice(0, 48)}" makes one word blink into another. Show what changes it, and let it move (docs/chains.md)`);
  return out;
};
/** The same for a finished film: `sources` maps path to source text. */
export const signFindings = (sources) => Object.entries(sources ?? {}).filter(([f]) => /\.tsx$/.test(f) && !/[\\/]explore[\\/]/.test(f)).flatMap(([f, s]) => signs(clean(String(s ?? ''))).map((w) => ({level: 'warn', rule: 'nobody-designed-it', msg: `${f}: ${w}. If it is meant, end the line with "// on purpose: the reason".`})));

/** `files` is {'A.tsx': source}. `directions` is what EXPLORE.md says. Gives a list of sentences, each saying what is wrong and what to do. */
export const boardProblems = (files, directions, list = tastes()) => {
  const out = [];
  const named = Object.entries(files).filter(([f]) => /\.tsx?$/.test(f)).map(([f, s]) => [f, clean(s)]);
  const all = named.map(([, s]) => s).join('\n');
  if (!all.trim()) return out;
  for (const d of directions) {
    const own = named.filter(([f]) => new RegExp(`^${d.id}(\\W|[a-z-])`).test(f)).map(([, s]) => s).join('\n');
    if (!own) {
      out.push(`${d.id} has no file of its own. Give each direction one: boards/${d.id}.tsx, and list them all in boards/index.ts`);
      continue;
    }
    const left = named.filter(([f]) => f.startsWith(`${d.id}.`)).reduce((n, [f]) => n + (files[f].match(/\/\/ PLACEHOLDER\b/g) ?? []).length, 0);
    if (left) out.push(`${d.id} still shows ${left} thing${left === 1 ? '' : 's'} from the starter scene. Put this product there and delete each PLACEHOLDER comment`);
    const parts = engineParts(own);
    const taste = tasteOf(d.says.Taste, list);
    if (taste && taste.code.length && !taste.code.some((c) => parts.includes(c))) out.push(`${d.id} says its taste is ${taste.name} and does not use it. Open ${taste.page}: its picture comes from src/engine/${taste.code[0]}, and a CSS box does not give it`);
    else if (!parts.length && !MADE.test(own)) out.push(`${d.id} is made of boxes and text only. Draw the thing itself: a part from docs/parts.md, an SVG path, a canvas, a photograph or footage`);
  }
  for (const [file, code] of named) {
    const say = (what) => out.push(`${file}: ${what}`);
    if (/fontFamily|<text\b/.test(code) && !/filmFonts\(|theme['"]|look['"]|fonts['"]/.test(code)) say('names a font and never loads it, so the picture is in Arial. Take it with npm run fonts -- use, then filmFonts from src/engine/fonts');
    signs(code).forEach(say);
  }
  if (!/ease|spring\(|cubic|Easing|bezier|stretch|\b\w+\s*\*\s*\w+\s*\*\s*\(3/i.test(all)) out.push('nothing in the moving boards eases: every move starts and stops like a machine. Curves are in src/engine/motion.ts');
  return out;
};

/** The finished scene a taste starts from, or null: templates/boards/<taste>.tsx. */
export const starterOf = (slug, root = ROOT) => {
  const file = path.join(root, 'templates', 'boards', `${slug}.tsx`);
  return fs.existsSync(file) ? file : null;
};
export const starters = (root = ROOT) => {
  const dir = path.join(root, 'templates', 'boards');
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.tsx')).map((f) => f.slice(0, -4)).sort() : [];
};
/** boards/index.ts for the directions that have a file. Every file exports Key, Use, Move and frames. */
export const boardIndex = (ids) => `import type {Board} from '../../../../src/engine/sketch';
${ids.map((id) => `import * as ${id} from './${id}';`).join('\n')}

export default [
${ids.map((id) => `  {id: '${id}-key', component: ${id}.Key}, {id: '${id}-use', component: ${id}.Use}, {id: '${id}-move', component: ${id}.Move, frames: ${id}.frames},`).join('\n')}
] satisfies Board[];
`;

/** Where the code of a file cannot be read at all, by TypeScript when it is installed: one line each. */
export const brokenCode = async (files) => {
  const ts = await import('typescript').then((m) => m.default, () => null);
  if (!ts) return [];
  return Object.entries(files)
    .filter(([name]) => /\.tsx?$/.test(name))
    .flatMap(([name, text]) => {
      const source = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, name.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
      return source.parseDiagnostics.slice(0, 3).map((d) => `${name}:${source.getLineAndCharacterOfPosition(d.start).line + 1} is not valid code: ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`);
    });
};

const filesOf = (film, root) => {
  const dir = path.join(root, 'films', film, 'explore', 'boards');
  if (!fs.existsSync(dir)) return {};
  return Object.fromEntries(fs.readdirSync(dir).map((f) => [f, fs.statSync(path.join(dir, f)).isFile() ? fs.readFileSync(path.join(dir, f), 'utf8') : '']));
};
export const brokenBoards = (film, root = ROOT) => brokenCode(filesOf(film, root));

/** The same, from the disk. */
export const boardProblemsOf = (film, directions, root = ROOT) => {
  const files = filesOf(film, root);
  return Object.keys(files).length ? boardProblems(files, directions, tastes(root)) : [];
};
