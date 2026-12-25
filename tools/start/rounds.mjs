// Rounds: what somebody said about a version, and the version they said it about. Kept beside the film, so that nothing that was said gets
// lost between two versions, and the next one can be put next to the last.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from '../cli/lib.mjs';

const fileOf = (film, root) => path.join(root, 'films', film, 'rounds.md');
const HEAD = (film) => `# Rounds: ${film}\n\nEach version, what was said about it in their words, and what became of every point. \`npm run round\` writes the headings. A point is open until its line says what was changed, and where to see it.\n`;

/** [{n, about, words, points: [{said, done}]}], oldest first. */
export const parseRounds = (text = '') =>
  text.split(/^## /m).slice(1).map((part) => {
    const [head, ...lines] = part.split(/\r?\n/);
    const m = /^Round (\d+), (the exploration|the film)/.exec(head);
    return {
      n: Number(m?.[1] ?? 0),
      about: m?.[2] === 'the exploration' ? 'explore' : 'film',
      words: lines.find((l) => l.startsWith('> '))?.slice(2).trim() ?? '',
      points: lines.filter((l) => /^\| (?!Point|---)/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim())).filter((c) => c[0]).map(([said, done = '']) => ({said, done})),
    };
  });
export const roundsOf = (film, root = ROOT) => (fs.existsSync(fileOf(film, root)) ? parseRounds(fs.readFileSync(fileOf(film, root), 'utf8')) : []);

/** The points nobody has answered yet, over all rounds. */
export const openPoints = (rounds) => rounds.flatMap((r) => (r.points.length ? r.points.filter((p) => !p.done).map((p) => `round ${r.n}: ${p.said}`) : [`round ${r.n}: "${r.words.slice(0, 60)}" is not split into points yet`]));

/** Their words cut into points, one a line: at line breaks, full stops and semicolons. The agent splits what is left. */
export const pointsIn = (words) => words.split(/\n+|(?<=[.!?;])\s+/).map((s) => s.replace(/[;|]/g, ' ').trim()).filter((s) => /\w/.test(s));

/** Adds a round and returns its number. */
export const addRound = (film, {about, words, by = 'owner', at = new Date()}, root = ROOT) => {
  const file = fileOf(film, root);
  const n = (roundsOf(film, root).at(-1)?.n ?? 0) + 1;
  const body = `\n## Round ${n}, ${about === 'explore' ? 'the exploration' : 'the film'}, ${at.toISOString().slice(0, 10)}, ${by}\n\n> ${words.replace(/\s*\n\s*/g, ' / ')}\n\n| Point | What was changed, and where to see it |\n| --- | --- |\n${pointsIn(words).map((p) => `| ${p} |  |`).join('\n')}\n`;
  fs.appendFileSync(file, `${fs.existsSync(file) ? '' : HEAD(film)}${body}`);
  return n;
};
