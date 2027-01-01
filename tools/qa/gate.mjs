// Where a film stands, asked by the commands that make a file somebody could send: `demo` and `render` say it, and stop on a long film without a proof; `master` stops on all of it.
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {ideaFindings, staged, stageFindings} from '../cli/check-rules.mjs';
import {ROOT, die, readJson, renderFor} from '../cli/lib.mjs';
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

/** The longest film that may be drawn before a short one has been called good, in seconds. Two cold films were sent as forty rough seconds in half an hour. The two that were liked at first sight
 * began as seven finished ones, in the same half hour. */
export const PROOF = 14;
/** The films that come with the kit: they were judged before there was a gate. */
export const SHIPPED = ['slowlane', 'bygone', 'chameleon', 'rooster', 'press', 'moons', 'dot', 'hourfold'];
/** A screen film or an act film ("**Look:** product" or "act") proves itself in twelve stills, not in a graded cut: the person who asked for it looks at them before anything moves. */
const isProduct = (film, root) => {
  const brief = path.join(root, 'films', film, 'brief.md');
  return fs.existsSync(brief) && staged(fs.readFileSync(brief, 'utf8'));
};
const stills = (film, root) => {
  const dir = path.join(root, 'out', film, 'stills');
  return fs.existsSync(path.join(dir, 'sheet.jpg')) && fs.readdirSync(dir).filter((n) => /^\d{5}\.(jpg|png)$/.test(n)).length >= 12;
};
/** What two new reviewers have to agree on before the rest is built: something is great, and neither the look nor the movement is `not yet`. */
export const holds = (r) => r.trusted?.picture !== false && r.great?.length > 0 && !['look', 'motion', 'flow'].some((l) => (r.notYet ?? []).includes(l));

/** Has somebody else seen a short proof of this film and found it good? {ok, why}. The owner's word opens it too. */
export const proof = (film, root = ROOT) => {
  if (SHIPPED.includes(film)) return {ok: true, why: ''};
  const {rounds, owner} = ledgerOf(film, root);
  if (owner.length) return {ok: true, why: 'The owner has seen it.'};
  if (rounds.some(holds)) return {ok: true, why: 'Its proof holds.'};
  if (isProduct(film, root)) {
    const brief = fs.readFileSync(path.join(root, 'films', film, 'brief.md'), 'utf8');
    const ideas = ideaFindings(brief);
    if (ideas.length) return {ok: false, plan: true, why: ideas.map((x) => x.msg).join(' ')};
    if (!stills(film, root)) return {ok: false, why: `There is no sheet of twelve stills of it yet in out/${film}/stills. Stills that were drawn with --out lie somewhere else and do not count.`};
    const plan = stageFindings(brief);
    return plan.length ? {ok: false, plan: true, why: plan.map((x) => x.msg).join(' ')} : {ok: true, why: 'Its twelve stills are there, and its brief says what stays in every change.'};
  }
  const last = rounds.at(-1);
  if (!last) return {ok: false, why: 'Nobody but you has seen a proof of it.'};
  if (last.trusted?.picture === false) return {ok: false, why: 'The last reviewers did not look at everything, so what they said does not count.'};
  const weak = ['look', 'motion', 'flow'].filter((l) => (last.notYet ?? []).includes(l));
  return {ok: false, why: `The last proof does not hold. ${last.great?.length ? '' : 'Both reviewers found nothing great in it. '}${weak.length ? `Not yet: ${weak.join(', ')}.` : ''}`.trim()};
};

/** Stops a long render of a film whose short proof nobody has called good. Everything somebody has to know to go on is in the message, because by now the pages may be long forgotten. */
export const needProof = (film, seconds, root = ROOT) => {
  const p = proof(film, root);
  if (p.ok || seconds <= PROOF) return;
  if (p.plan) die(`This would be ${seconds.toFixed(1)} s of ${film}. ${p.why}\n\nWhat a film is gets decided here, before a move is written. No round after this one has saved a weak idea, or scenes that are swapped for each other.`);
  if (isProduct(film, root)) die(`This would be ${seconds.toFixed(1)} s of ${film}. ${p.why} Nothing long is drawn before them, because a weak picture does not get better when it moves:

  npm run stills -- ${film} <twelve frames> --sheet 3

Look at each at full size, make every one again that you would not put on the company's website, and show the sheet to the person who asked for the film.`);
  die(`This would be ${seconds.toFixed(1)} s of ${film}. ${p.why} Nothing longer than ${PROOF} s is drawn until a short proof is good: the same half hour buys seven finished seconds or forty rough ones.

  1. The pictures first, then one shape, its colours, one frame, eight seconds: docs/pictures/taste.md, step by step.
  2. npm run demo -- ${film} --from <shot> --to <shot>      ${PROOF} s or less
  3. npm run qa -- ${film} --early                          two new reviewers. Something in it is great, and look, motion and flow hold

Has the owner seen the proof and asked for the rest? Keep their own words: npm run qa -- ${film} --owner "..."`);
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
