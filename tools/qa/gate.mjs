// Where a film stands, asked by the commands that make a file somebody could send: `demo` and `render` say it, `master` stops on it.
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, readJson, renderFor} from '../cli/lib.mjs';
import {fingerprint} from '../cli/master-plan.mjs';
import {emptyLedger, stateLine, verdict} from './ledger.mjs';

const ledgerFile = (film, root) => path.join(root, 'films', film, 'qa.json');
const sha = (file) => createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 16);
const ledgerOf = (film, root) => (fs.existsSync(ledgerFile(film, root)) ? readJson(ledgerFile(film, root)) : emptyLedger());

/** What a film is made from, picture and mix, in one line. The same on every machine. */
export const sourceOf = (film, root = ROOT) => {
  const dir = path.join(root, 'public', film, 'audio');
  const mix = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^mix\./.test(f)).sort()[0] : null;
  return `${fingerprint(root, film)}-${mix ? sha(path.join(dir, mix)) : 'silent'}`;
};

/** The verdict on the film as it is now: the last review counts only while nothing it looked at has changed. */
export const standing = (film, root = ROOT) => {
  const ledger = ledgerOf(film, root);
  const last = ledger.rounds.at(-1);
  const render = last && !last.source ? renderFor(film, root) : null;
  const same = last && (last.source ? last.source === sourceOf(film, root) : render && sha(render) === last.sha);
  const v = verdict(ledger, {sha: same ? last.sha : 'changed', measured: last?.measured});
  return {...v, ready: v.state === 'ready'};
};

/** One line for whoever just made a file. */
export const standingLine = (film, root = ROOT) => {
  const s = standing(film, root);
  return s.ready ? `${stateLine(s.state)}: ${s.reasons[0]}` : `A cut, not a finished film. ${stateLine(s.state)}: ${s.reasons[0]} Say so if you send it.`;
};

/** The owner takes the film as it is. Their words are kept, and stand above every review. */
export const ownerTakes = (film, words, root = ROOT) => {
  const ledger = ledgerOf(film, root);
  ledger.owner.push({date: new Date().toISOString().slice(0, 10), words});
  fs.writeFileSync(ledgerFile(film, root), `${JSON.stringify(ledger, null, 1)}\n`);
};
