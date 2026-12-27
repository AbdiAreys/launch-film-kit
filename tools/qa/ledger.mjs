// The review ledger: every finding a reviewer raised and what happened to it. Plain data in, a new ledger out.
import {areaOf} from './replies.mjs';

const SEVERITY_RANK = {must: 0, should: 1};
const BROKEN = ['covered', 'frozen', 'flash', 'cut-off', 'unreadable', 'misspelt', 'shaking', 'pasted', 'broken', 'untrue', 'sound-missing'];
const clone = (x) => structuredClone(x);
const asIds = (ids) => (Array.isArray(ids) ? ids : [ids]);

export const emptyLedger = () => ({version: 1, rounds: [], findings: [], owner: []});

const addSeen = (finding, round) => {
  if (!finding.seen.includes(round)) finding.seen.push(round);
};

/** Add confirmed findings. Matches an old one by area and kind within 0.8 s; a line of the standard is one finding wherever in the film it is. */
export const addFindings = (ledger, round, list) => {
  const out = clone(ledger);
  let nextId = out.findings.reduce((max, f) => Math.max(max, f.id), 0) + 1;
  for (const item of list ?? []) {
    const area = item.area ?? areaOf(item.kind);
    const kind = item.kind;
    const t = item.t;
    let match = null;
    let best = Infinity;
    for (const old of out.findings) {
      if (old.area !== area || old.kind !== kind) continue;
      const gap = area === 'standard' ? 0 : Math.abs(old.t - t);
      if (gap <= 0.8 + 1e-9 && gap < best) {
        match = old;
        best = gap;
      }
    }
    if (!match) {
      out.findings.push({
        id: nextId++,
        round,
        t,
        kind,
        area,
        severity: item.severity ?? 'should',
        what: item.what ?? '',
        fix: item.fix ?? '',
        status: 'open',
        note: '',
        seen: [round],
      });
      continue;
    }
    addSeen(match, round);
    if (match.status === 'closed') {
      match.status = 'open';
      match.note = `came back in round ${round}`;
    } else if (match.status === 'refused') {
      match.status = 'owner';
      const tail = `a second reviewer saw it too, in round ${round}`;
      match.note = match.note ? `${match.note}; ${tail}` : tail;
    } else if (match.status === 'owner') {
      // the owner alone settles it; only the sighting is recorded
    } else {
      if (match.status === 'claimed') match.note = `still there in round ${round}`;
      match.status = 'open';
    }
  }
  return out;
};

/** The maker says these findings are fixed. `at` (seconds) moves their time to the re-cut. */
export const claimFixed = (ledger, ids, note, {at} = {}) => {
  const out = clone(ledger);
  for (const id of asIds(ids)) {
    const f = out.findings.find((x) => x.id === id);
    if (!f) throw new Error(`There is no finding ${id} in the ledger.`);
    if (f.status !== 'open') throw new Error(`Finding ${id} is ${f.status}, not open, so it cannot be claimed fixed.`);
    f.status = 'claimed';
    f.note = typeof note === 'string' ? note : String(note ?? '');
    if (at !== undefined && at !== null) f.t = at;
  }
  return out;
};

/** The maker disagrees with these open findings and gives a reason. Broken must findings cannot be refused. */
export const refuse = (ledger, ids, why) => {
  const reason = typeof why === 'string' ? why.trim() : '';
  if (reason.length < 12) throw new Error('Say why in at least 12 characters; a refusal needs a reason.');
  const out = clone(ledger);
  for (const id of asIds(ids)) {
    const f = out.findings.find((x) => x.id === id);
    if (!f) throw new Error(`There is no finding ${id} in the ledger.`);
    if (f.severity === 'must' && BROKEN.includes(f.kind)) {
      throw new Error(`Finding ${id} is a broken thing (${f.kind}) and cannot be argued away; fix it.`);
    }
    if (f.status !== 'open') throw new Error(`Finding ${id} is ${f.status}, not open, so there is nothing to refuse.`);
    f.status = 'refused';
    f.note = reason;
  }
  return out;
};

/** The findings a fresh checker should look at again. */
export const toRecheck = (ledger) =>
  ledger.findings.filter((f) => f.status === 'open' || f.status === 'claimed').map((f) => clone(f));

/** Apply a fresh checker's answers: yes keeps it open, no closes it, unsure leaves it as it was. */
export const applyRecheck = (ledger, round, answers = {}) => {
  const out = clone(ledger);
  for (const f of out.findings) {
    if (f.status !== 'open' && f.status !== 'claimed') continue;
    const a = answers[f.id];
    if (a === 'yes') {
      f.status = 'open';
      f.note = `still there in round ${round}`;
    } else if (a === 'no') {
      f.status = 'closed';
      f.note = `gone in round ${round}`;
    }
  }
  return out;
};

/** How many lines have to be great before a film is shown: one for both reviewers, the rest for at least one of them. Which ones is up to the film. */
export const GREATS = 2;
/** What a film is graded beside until it holds its own there. */
export const EXAMPLE = "the kit's example";
/** Has the last cut held its own beside the kit's example? Either it was graded beside it and not both reviewers would rather have the example, or it is no worse than a cut that did. */
export const heldUp = (rounds) => {
  let best = false;
  let now = false;
  for (const r of rounds) {
    now = (r.against === EXAMPLE || best) && r.better !== 'other';
    if (r.best) best = now;
  }
  return now;
};
const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Where the film stands, and what to do first. */
export const verdict = (ledger, {sha, measured} = {}) => {
  const rounds = ledger.rounds ?? [];
  const findings = ledger.findings ?? [];
  const active = findings.filter((f) => f.status === 'open' || f.status === 'claimed');
  const next = active
    .map((f) => ({f, seen: Array.isArray(f.seen) ? f.seen.length : 0}))
    .sort((a, b) => (SEVERITY_RANK[a.f.severity] ?? 1) - (SEVERITY_RANK[b.f.severity] ?? 1) || b.seen - a.seen || a.f.t - b.f.t)
    .map((x) => clone(x.f));
  if (!rounds.length) return {state: 'none', reasons: ['Nobody has reviewed this film yet.'], next};
  const last = rounds[rounds.length - 1];
  if (last.sha !== sha) return {state: 'stale', reasons: ['The film changed after the last review.'], next};
  if (last.trusted?.picture === false) return {state: 'untrusted', reasons: ['The reviewers did not look at everything, or missed the faults planted to test them. Nothing they said counts.'], next};
  const compared = rounds.filter((r) => r.better).slice(-3);
  if (compared.length === 3 && compared.every((r) => !r.best)) {
    return {state: 'stuck', reasons: ['Three cuts in a row are no better than the best one. More polish will not do it. Go back to the best cut and change the idea, or ask the owner.'], next};
  }
  const must = active.filter((f) => f.severity === 'must');
  const settle = findings.filter((f) => f.status === 'owner');
  if (!must.length && settle.length) return {state: 'owner', reasons: [`${count(settle.length, 'finding needs', 'findings need')} the owner to settle.`], next};
  const reasons = [];
  const faults = must.filter((f) => f.area !== 'standard').length;
  const lines = must.filter((f) => f.area === 'standard').map((f) => f.kind);
  if (faults) reasons.push(`${count(faults, 'fault')} that a stranger would notice.`);
  if (lines.length) reasons.push(`Not yet: ${lines.join(', ')}.`);
  const great = [...(last.great ?? []), ...(last.greatForOne ?? [])];
  if (!last.great?.length || great.length < GREATS) reasons.push(`${last.great?.length ? `Only ${last.great.join(', ')} is` : 'Nothing is'} great yet. A film with no faults and nothing great is forgotten.`);
  if (last.better === 'other' && !last.best && last.against !== EXAMPLE) reasons.push('The best cut so far is still an earlier one.');
  else if (!heldUp(rounds)) reasons.push("It has not held its own beside the kit's example. That is the least a film here has to do.");
  const measures = Object.entries(measured ?? {});
  const failed = measures.filter(([, v]) => v === false).map(([k]) => k);
  if (failed.length) reasons.push(`npm run ${failed.join(', npm run ')} does not pass.`);
  if (last.early && !great.length) return {state: 'restart', reasons: ['Nobody called one thing in it great. Do not polish it and do not build the rest: throw the idea out and start from another one.'], next};
  if (last.early) return {state: 'early', reasons: ['This was an early look at the idea and the feel. Nobody has looked for faults.', ...reasons], next};
  if (reasons.length) return {state: 'again', reasons, next};
  const ready = [`Great: ${last.great.join(', ')}. Show it. Only the owner can say that it is good.`];
  if (last.trusted?.sound === false) ready.push('Nobody can vouch for the sound: the reviewer missed the faults planted in it. Let a person listen before it goes anywhere.');
  else if (last.ears !== 'listened') ready.push('The sound was read from pictures, not heard. Let a person listen before it goes anywhere.');
  for (const [name, v] of measures) if (v === null) ready.push(`npm run ${name} was not run.`);
  if (active.length) ready.push(`${count(active.length, 'smaller finding is', 'smaller findings are')} still open.`);
  return {state: 'ready', reasons: ready, next};
};

const LINES = {
  none: 'NOT REVIEWED',
  stale: 'REVIEW IS OLD',
  untrusted: 'REVIEW DOES NOT COUNT',
  early: 'EARLY LOOK',
  restart: 'START AGAIN',
  stuck: 'STUCK',
  owner: 'ASK THE OWNER',
  again: 'GO AGAIN',
  ready: 'READY TO SHOW',
};

/** A short label for a verdict state. */
export const stateLine = (state) => LINES[state] ?? '';
