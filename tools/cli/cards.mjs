// npm run cards -- <film>: deals idea cards to the things a film shows, and remembers which cards were used or turned down.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, cli, die, readJson, rel} from './lib.mjs';
import {cardLine, cardText, deal, dealText, readLog, thingsIn} from '../direct/cards.mjs';

const {values: o, positionals: p} = cli(
  `
npm run cards -- <film> [--again] [--use 12,40] [--no 7 --note "<why>"] [--show 12]

Deals three idea cards to each thing under "What the film shows" in films/<film>/brief.md: a join, a way to draw or letter it, a way to tell or
sound it. Each card says why the move works, how fast it goes and how it goes wrong. Two gaps nobody has tried come with them.
Writes films/<film>/cards.md.

--again deals a new round. --use records the cards the film was made with, so no later film is dealt them.
--no records cards the owner turned down, with the reason: they never come back. Both go into memory/cards.log.
--show prints cards by number and changes nothing.
`,
  {again: {type: 'boolean', default: false}, use: {type: 'string'}, no: {type: 'string'}, note: {type: 'string'}, show: {type: 'string'}},
);

const {cards, gaps} = readJson(path.join(ROOT, 'assets', 'cards', 'cards.json'));
const byId = new Map([...cards, ...gaps].map((c) => [String(c.id), c]));
const ids = (text) => {
  const list = text.split(/[ ,]+/).filter(Boolean).map((s) => s.toUpperCase());
  const wrong = list.filter((id) => !byId.has(id));
  if (!list.length || wrong.length) die(list.length ? `There is no card ${wrong.join(', ')}.` : 'Name the cards by number, for example 12,40.');
  return list;
};

if (o.show !== undefined) {
  console.log(ids(o.show).map((id) => cardText(byId.get(id))).join('\n\n'));
  process.exit(0);
}

const film = p[0];
if (!film) die('Name the film: npm run cards -- <film>');
const dir = path.join(ROOT, 'films', film);
if (!/^[a-z0-9][a-z0-9-]*$/i.test(film) || !fs.existsSync(dir)) die(`films/${film} is not there. Make it first: npm run new -- ${film}`);
const logFile = path.join(ROOT, 'memory', 'cards.log');
const logText = fs.existsSync(logFile) ? fs.readFileSync(logFile, 'utf8') : '';

if (o.use !== undefined || o.no !== undefined) {
  const date = new Date().toISOString().slice(0, 10);
  const lines = [...(o.use === undefined ? [] : ids(o.use).map((id) => ({id, verdict: 'used'}))), ...(o.no === undefined ? [] : ids(o.no).map((id) => ({id, verdict: 'no'})))];
  const known = readLog(logText);
  const fresh = lines.filter((l) => !known.some((k) => k.film === film && k.id === l.id && k.verdict === l.verdict));
  fs.mkdirSync(path.dirname(logFile), {recursive: true});
  if (fresh.length) fs.appendFileSync(logFile, `${logText && !logText.endsWith('\n') ? '\n' : ''}${fresh.map((l) => cardLine({...l, date, film, note: o.note})).join('\n')}\n`);
  console.log(`${rel(logFile)}: ${fresh.length} new line${fresh.length === 1 ? '' : 's'}${fresh.length < lines.length ? `, ${lines.length - fresh.length} already there` : ''}.`);
  process.exit(0);
}

const briefFile = path.join(dir, 'brief.md');
const things = thingsIn(fs.existsSync(briefFile) ? fs.readFileSync(briefFile, 'utf8') : '');
if (!things.length) die(`${rel(briefFile)} lists nothing under "What the film shows". Write six to ten specific things there first: the cards are dealt to them.`);
const file = path.join(dir, 'cards.md');
const last = fs.existsSync(file) ? Number(/^# .*: deal (\d+)/.exec(fs.readFileSync(file, 'utf8'))?.[1] ?? 0) : 0;
if (last && !o.again) {
  console.log(`${rel(file)} already holds deal ${last}. A new one, over it: npm run cards -- ${film} --again`);
  process.exit(0);
}
const log = readLog(logText);
const round = last + 1;
const dealt = deal({cards, gaps, things, log, film, round});
fs.writeFileSync(file, dealText({film, round, ...dealt, no: log.filter((l) => l.verdict === 'no')}));
for (const h of dealt.hands) console.log(`${h.thing}\n  ${h.cards.map((c) => `${c.id} ${c.name}`).join('\n  ')}`);
console.log(`Nobody tried\n  ${dealt.gaps.map((c) => `${c.id} ${c.name}`).join('\n  ')}`);
console.log(`\nwrote ${rel(file)} (deal ${round}). Next: ten chains in brief.md (docs/chains.md), then the join plan. When the film is finished: npm run cards -- ${film} --use <numbers>`);
