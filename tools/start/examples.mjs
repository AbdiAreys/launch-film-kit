// The shelf of example films: every film with an example.json. Agents read it to choose well when nobody gave them a reference.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, readJson} from '../cli/lib.mjs';
import {LEANS, leansIn} from './start.mjs';

export const KINDS = ['app', 'tool', 'thing', 'service', 'api', 'place'];
const FIELDS = ['title', 'for', 'direction', 'taste', 'kind', 'seconds', 'learn', 'own'];
/** Where the pictures of an example are, from the root: six moments of it, and the film itself, small. */
export const pictures = (film) => ({strip: `docs/media/examples/${film}.jpg`, film: `docs/media/examples/${film}.mp4`});

export const exampleProblems = (e) => [
  ...FIELDS.filter((f) => e[f] === undefined || e[f] === '' || (Array.isArray(e[f]) && !e[f].length)).map((f) => `"${f}" is empty`),
  ...(e.direction && !leansIn(e.direction).length ? [`"direction" names none of ${Object.keys(LEANS).join(', ')}`] : []),
  ...(e.kind && !KINDS.includes(e.kind) ? [`"kind" is one of ${KINDS.join(', ')}`] : []),
  ...(['learn', 'own'].filter((f) => e[f] !== undefined && !Array.isArray(e[f])).map((f) => `"${f}" is a list`)),
];

export const examples = (root = ROOT) => {
  const dir = path.join(root, 'films');
  return fs.readdirSync(dir).filter((f) => !f.startsWith('zz-') && fs.existsSync(path.join(dir, f, 'example.json'))).sort().map((film) => ({film, ...readJson(path.join(dir, film, 'example.json'))}));
};

const cell = (s) => String(s).replaceAll('|', '\\|');
/** docs/examples.md, whole. A test keeps the page and the files the same. */
export const examplesPage = (list, root = ROOT) => {
  const has = (p) => fs.existsSync(path.join(root, p));
  const link = (p) => p.replace(/^docs\//, '');
  const one = (e) => {
    const pic = pictures(e.film);
    return [
      `## ${e.title}`,
      '',
      ...(has(pic.strip) ? [`![Six moments of ${e.title}](${link(pic.strip)})`, ''] : []),
      `${e.for} **${e.direction}**, ${e.taste === 'none' ? 'no named taste' : fs.existsSync(path.join(root, 'docs', 'tastes', `${e.taste}.md`)) ? `taste [${e.taste}](tastes/${e.taste}.md)` : `taste ${e.taste}`}, ${e.seconds} seconds. ${has(pic.film) ? `[Watch it](${link(pic.film)}). ` : ''}[Source](../films/${e.film}).`,
      '',
      '**Take from it**',
      '',
      ...e.learn.map((l) => `- ${l}`),
      '',
      `**Its own, never yours:** ${e.own.join('; ')}.`,
      '',
    ].join('\n');
  };
  return [
    '# Examples',
    '',
    'Films for products that do not exist. They stand in for the references most people never bring: open the pictures, say what you would take as a principle, and put your own frames beside them. They differ on purpose. **None of them is a template.** A film that looks like one of these has failed',
    '([taste](taste.md)).',
    '',
    '```sh',
    'npm run examples                                  # the list. --direction practical, --kind app, --taste nap',
    'npm run examples -- --beside acme                 # your film above the nearest two, to choose between',
    'npm run stills -- <example> every:4 --sheet 10    # read one closely, and its source beside it',
    '```',
    '',
    '| | For | Direction | Taste | Kind |',
    '| --- | --- | --- | --- | --- |',
    ...list.map((e) => `| [${cell(e.title)}](#${e.title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')}) | ${cell(e.for)} | ${e.direction} | ${e.taste} | ${e.kind} |`),
    '',
    list.map(one).join('\n'),
  ].join('\n').replace(/\n+$/, '\n');
};

/** The examples to hold a film against: the same direction first, then the same kind, and never only near ones. */
export const nearest = (list, {direction = '', kind = ''} = {}, n = 2) => {
  const [lead] = leansIn(direction);
  const score = (e) => (leansIn(e.direction)[0] === lead ? 2 : leansIn(e.direction).includes(lead) ? 1 : 0) + (e.kind === kind ? 1 : 0);
  return [...list].map((e, i) => ({e, s: score(e), i})).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, n).map((x) => x.e);
};
