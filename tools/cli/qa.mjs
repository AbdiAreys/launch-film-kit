// npm run qa -- <film>: one round of review by somebody who did not make the film. docs/08-review-loop.md says how to use it.
// The steps of a round are kept in out/<film>/qa/round-N/round.json, so a round that waits for a reviewer goes on where it stopped.
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, capture, cli, die, loadTiming, pickFilm, readJson, rel, renderFor} from './lib.mjs';
import {EXAMPLE, addFindings, applyRecheck, claimFixed, emptyLedger, heldUp, refuse, stateLine, toRecheck, verdict} from '../qa/ledger.mjs';
import {SHIPPED, proof, sourceOf} from '../qa/gate.mjs';
import {WORLDS, chainFindings, explainFindings, foundFindings, inkFindings, lookOf, movesFindings, staged, stageFindings} from './check-rules.mjs';
import {hearing} from './listen.mjs';
import {lookedFindings, lookedFor} from './looked.mjs';
import {inksOf} from './scan.mjs';
import {MOVES} from '../audit/bar.mjs';
import {stripeWords, stripes} from '../audit/stripes.mjs';
import {checkJob, designJob, gradeJob, honest, level, lookJobs, opened} from '../qa/jobs.mjs';
import {matchPlants, trusted} from '../qa/plant.mjs';
import {codesIn, combineDesign, combineGrades, jsonIn, lineFindings, readChecks, readDesign, readFindings, readGrades, toldIn} from '../qa/replies.mjs';
import {DEFAULT_MODELS, createEngine, normalizeEngineName, scrub} from '../study/gemini.mjs';

const {values: o, positionals} = cli(
  `
npm run qa -- <film>                              one round: look, listen, grade, check, verdict
npm run qa -- <film> --early                      only the design and the grades, for the first proof. Until it holds, no film longer than 14 seconds can be rendered (docs/pictures/taste.md)
npm run qa -- <film> --status                     where the film stands; asks nobody
npm run qa -- <film> --fixed 3,5 "what changed"   you think these are cured. Only the next round can close them
npm run qa -- <film> --refuse 4 "why"             you disagree. If the next reviewers see it too, the owner decides
npm run qa -- <film> --owner "their words"        what the owner said, word for word. It stands above every review

The reviewers are new agents of your own kind: a subagent or a new session, whichever you can start. The command makes a folder for each and prints
the one line to give it. Between them they open every frame of the film, take its sound apart slowed down, and grade it against docs/standard.md
beside another film. They get no brief, no history and no word about what you changed, and before their word counts they have to notice faults
planted in their copy. You cannot close a finding yourself.

--engine NAME   ask a model instead of starting agents: gemini, astra or antigravity, if you have one. It can hear, and costs what it costs
--model A[,B]   with --engine: the first and the second reviewer
--against FILE  the film to grade beside this one (default: the kit's example until a cut has held its own beside it, then the best cut so far)
--video FILE    the render to review (default: the newest in out/<film>/)
--at SECONDS    with --fixed: where the thing is now, when the cut moved it
--new           throw away a round that was not finished, and start it again

Findings and grades are kept in films/<film>/qa.json. Exit 0 when the film is ready to show, 1 when it is not, 2 when it waits for reviewers.
`,
  {
    status: {type: 'boolean'}, early: {type: 'boolean'}, fixed: {type: 'string'}, refuse: {type: 'string'}, owner: {type: 'boolean'}, engine: {type: 'string'}, model: {type: 'string'},
    against: {type: 'string'}, video: {type: 'string'}, at: {type: 'string'}, new: {type: 'boolean'},
  },
);

const {film, rest} = pickFilm(positionals);
const ledgerFile = path.join(ROOT, 'films', film, 'qa.json');
let ledger = fs.existsSync(ledgerFile) ? readJson(ledgerFile) : emptyLedger();
const save = () => fs.writeFileSync(ledgerFile, `${JSON.stringify(ledger, null, 1)}\n`);
const words = rest.join(' ').trim();
const ids = (s) => s.split(',').map((x) => Number(x.trim())).filter((n) => Number.isInteger(n));

// ---- what the maker may do

if (o.fixed !== undefined || o.refuse !== undefined || o.owner) {
  if (!words) die('Say it in words, in quotes, at the end.');
  try {
    if (o.fixed !== undefined) ledger = claimFixed(ledger, ids(o.fixed), words, o.at === undefined ? {} : {at: Number(o.at)});
    else if (o.refuse !== undefined) ledger = refuse(ledger, ids(o.refuse), words);
    else ledger = {...ledger, owner: [...ledger.owner, {date: new Date().toISOString().slice(0, 10), words}]};
  } catch (e) {
    die(e.message);
  }
  save();
  console.log(o.owner ? 'Kept. The owner stands above every review.' : o.fixed !== undefined ? 'Kept as "you say it is fixed". The next round looks for it without knowing that.' : 'Kept, with your reason.');
  process.exit(0);
}

const video = o.video ? path.resolve(o.video) : renderFor(film);
if (!video || !fs.existsSync(video)) die(`There is no render of ${film} yet. Run: npm run demo -- ${film}, or pass --video <file>.`);
const sha = createHash('sha256').update(fs.readFileSync(video)).digest('hex').slice(0, 16);
const clock = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;

const list = (xs) => xs.join(', ') || 'nothing';
const briefText = fs.existsSync(path.join(ROOT, 'films', film, 'brief.md')) ? fs.readFileSync(path.join(ROOT, 'films', film, 'brief.md'), 'utf8') : '';
/** A world film, a screen film or an act film is held beside the kit's own film of that kind, and by its own few rules (make-launch-film). */
const product = staged(briefText);
const beside = {world: ['moons', 'press'], act: ['chameleon', 'rooster']}[lookOf(briefText)] ?? ['slowlane', 'bygone'];

const show = (measured) => {
  const v = verdict(ledger, {sha, measured});
  const last = ledger.rounds.at(-1);
  console.log(`\n${film}: ${stateLine(v.state)}`);
  for (const r of v.reasons) console.log(`  ${r}`);
  if (last?.told) console.log(`  ${last.told} of the reviewers knew something about the film before they looked, so they were not blind. It is under "told" in their answers in out/qa/.`);
  if (last?.sells?.length) {
    console.log(`\n  A stranger says it sells: ${last.sells.map((x) => `${x.what}${x.clearAt == null ? '' : ` (knew at ${clock(x.clearAt)})`}`).join(' | ')}\n  Is that your brief.md?`);
    const leave = last.sells.filter((x) => x.leaveAt != null).map((x) => clock(x.leaveAt));
    if (leave.length) console.log(`  They would have scrolled on at ${leave.join(' and ')}.`);
  }
  const unshown = (last?.sells ?? []).flatMap((x) => (x.said?.length ? [`${x.said.length} of ${x.lines}: ${x.said.map((s) => `"${s}"`).join(', ')}`] : []));
  if (unshown.length) console.log(`  Lines that nothing on screen did:\n${unshown.map((x) => `    ${x}`).join('\n')}`);
  const misread = (last?.sells ?? []).flatMap((x) => x.misread ?? []);
  if (misread.length) console.log(`  Words that somebody read wrong or missed. Change where they stand, or how long:\n${misread.map((m) => `    ${m.t == null ? '' : `${clock(m.t)}  `}"${m.reads}"${m.means ? `, meant as "${m.means}"` : ''}`).join('\n')}`);
  if (last?.early) {
    const p = proof(film);
    console.log(p.ok ? '\n  THE PROOF HOLDS. The rest of the film can be built, in the same way.' : `\n  THE PROOF DOES NOT HOLD, so nothing longer is rendered yet. ${p.why} Go back to the step of docs/pictures/taste.md that this comes from, and do not polish.`);
  }
  if (last?.design) {
    const d = last.design;
    console.log(`\n  The design, from twelve still frames beside ${product ? beside.find((id) => id !== film).replace(/^./, (c) => c.toUpperCase()) : film === 'moons' ? 'Press' : 'Moons'}: ${d.ok ? 'somebody chose this.' : `AVERAGE. ${d.reasons.join(', and ')}.`}${d.marked.length ? ` Frames with a mark of the average: ${d.marked.join(', ')} of 12.` : ''}`);
    for (const l of d.lacks) console.log(`    What it lacks: ${l}`);
  }
  if (last?.grades) {
    console.log(`\n  Great: ${list(last.great)}. Great for one of them: ${list(last.greatForOne)}. Not yet: ${list(last.notYet)}. Only one of them says not yet: ${list(last.doubts)}.`);
    if (last.against) console.log(`  Beside ${last.against}: ${{this: 'this one is better', other: 'the other one is better', same: 'no difference', split: 'they could not agree'}[last.better]}. That one was called great for ${list(last.otherGreat)}.`);
  }
  const faults = v.next.filter((f) => f.area !== 'standard');
  const lift = v.next.filter((f) => f.area === 'standard');
  const line = (f) => `  #${f.id}  ${clock(f.t)}  ${f.severity.padEnd(6)}  ${f.kind}: ${f.what}${f.fix ? `\n        ${f.fix}` : ''}${f.note ? `\n        (${f.note})` : ''}`;
  if (lift.length) console.log(`\n  What holds the film back. A direction, not an order: find a better way if you can.\n${lift.map(line).join('\n')}`);
  if (faults.length) console.log(`\n  What is broken. Fix all of it.\n${faults.map(line).join('\n')}`);
  if (last?.keep?.length) console.log(`\n  Do not touch: ${last.keep.map((x) => `${x.t == null ? '' : `${clock(x.t)} `}${x.what}`).join(' | ')}`);
  if (last?.bigger?.length) console.log(`  Make far bigger, stranger or braver: ${last.bigger.map((x) => `${x.t == null ? '' : `${clock(x.t)} `}${x.what}`).join(' | ')}`);
  const owner = ledger.findings.filter((f) => f.status === 'owner');
  if (owner.length) console.log('\n  For the owner to settle:');
  for (const f of owner) console.log(`  #${f.id}  ${clock(f.t)}  ${f.kind}: ${f.what}\n        ${f.note}`);
  if (ledger.owner.length) console.log(`\n  The owner, ${ledger.owner.at(-1).date}: "${ledger.owner.at(-1).words}"`);
  return v.state === 'ready' ? 0 : 1;
};

if (o.status) process.exit(show(ledger.rounds.at(-1)?.sha === sha ? ledger.rounds.at(-1).measured : {check: null, audit: null, bar: null}));

// ---- the round


// a proof of what? A brief that is written after the film explains nothing: two cold films were made first and argued for later
if (o.early) {
  const brief = briefText;
  const {TIMING} = await loadTiming(film);
  const empty = [...explainFindings(brief), ...(product ? stageFindings(brief, TIMING) : [...foundFindings(brief), ...chainFindings(brief, TIMING)])].filter((f) => f.level === 'error');
  if (empty.length) die(`Write down what the film has to say before somebody grades it:\n${empty.map((f) => `  ${f.msg}`).join('\n')}`);
  // The pictures were right and nothing moved: that proof went on to be graded, because only finished films were measured.
  if (!product && !SHIPPED.includes(film) && !film.startsWith('zz-') && !proof(film).ok) {
    const r = capture(process.execPath, [path.join(ROOT, 'tools', 'cli', 'bar.mjs'), video, '--film', film, '--json'], {cwd: ROOT});
    const at = r.out.indexOf('{');
    if (at < 0) die(`npm run bar could not measure ${rel(video)}: ${String(r.err || r.out).trim().split('\n').pop()}`);
    const short = JSON.parse(r.out.slice(at)).lively.filter((row) => MOVES.includes(row.key) && row.verdict === 'short');
    const plan = movesFindings(brief, (await loadTiming(film)).TIMING.grid.total / 30);
    if (short.length || plan.length) die(`The movement is not balanced yet, so nobody grades this (docs/pictures/level.md, "Burst, then rest"). npm run bar -- ${film} says what to do about each:\n${[...short.map((s) => `  ${s.label}: ${s.value}, and it takes ${s.side} ${s.need}`), ...plan.map((p) => `  ${p.msg}`)].join('\n')}`);
  }
  const bars = product || proof(film).ok ? '' : stripeWords(stripes(video));
  const unseen = product || SHIPPED.includes(film) || film.startsWith('zz-') || proof(film).ok ? [] : [...lookedFindings(lookedFor(film)), ...inkFindings(inksOf(film)), ...(bars ? [{msg: bars}] : [])];
  if (unseen.length) die(`Nobody grades a film yet that came out of somebody's head. Look first, and then change what you find is ordinary:\n${unseen.map((f) => `  ${f.msg}`).join('\n')}`);
}

const unheard = SHIPPED.includes(film) || film.startsWith('zz-') ? [] : hearing(film);
if (unheard.length) die(`The sound comes first:\n${unheard.map((f) => `  ${f.msg}`).join('\n')}`);

const engineName = !o.engine || o.engine === 'agent' ? 'agent' : normalizeEngineName(o.engine);
const models = (o.model ?? (engineName === 'antigravity' ? 'gemini-4-neon-medium,gemini-helium-medium' : DEFAULT_MODELS[engineName] ?? 'agent')).split(',');
const base = path.join(ROOT, 'out', film, 'qa');
const n = (ledger.rounds.at(-1)?.n ?? 0) + 1;
const dir = path.join(base, `round-${n}`);
const stateFile = path.join(dir, 'round.json');
if (o.new) fs.rmSync(dir, {recursive: true, force: true});
let round = fs.existsSync(stateFile) ? readJson(stateFile) : null;
if (round && (round.sha !== sha || round.early !== Boolean(o.early))) {
  console.log('The film or the kind of round changed since this one began, so it begins again.');
  fs.rmSync(dir, {recursive: true, force: true});
  round = null;
}
fs.mkdirSync(dir, {recursive: true});
round ??= {n, sha, source: sourceOf(film), early: Boolean(o.early), file: rel(video), engine: engineName, models, jobs: {}};
const keep = () => fs.writeFileSync(stateFile, `${JSON.stringify(round, null, 1)}\n`);
console.log(`Round ${n} of ${film}${o.early ? ', an early look' : ''}: ${rel(video)}`);

if (!round.measured) {
  const passes = (name, args) => capture(process.execPath, [path.join(ROOT, 'tools', 'cli', `${name}.mjs`), ...args], {cwd: ROOT}).status === 0;
  if (!o.early) console.log('Measuring: check, audit, bar');
  round.measured = o.early ? {} : {check: passes('check', [film]), audit: passes('audit', [video]), bar: passes('bar', [video, '--film', film])};
  keep();
}

const flat = path.join(dir, 'film.mp4');
const mine = round.mine && fs.existsSync(flat) ? round.mine : (round.mine = await level(video, flat));
// Held against the best cut there is, not the last one: a film that gets worse twice in a row must not look better the third time.
const best = ledger.rounds.filter((r) => r.best).at(-1);
// But first it has to hold its own beside the kit's example. Beating your own weak cut is not enough.
const bestCut = best && path.join(base, `round-${best.n}`, 'film.mp4');
const example = path.join(ROOT, 'docs', 'media', product ? `${beside.find((id) => id !== film)}-720p.mp4` : 'press-720p.mp4');
const bestHolds = best && heldUp(ledger.rounds.slice(0, ledger.rounds.indexOf(best) + 1)) && fs.existsSync(bestCut);
const other = path.resolve(o.against ?? (bestHolds ? bestCut : example));
if (!fs.existsSync(other)) die(`There is no film at ${rel(other)} to grade this one beside. Pass --against <file>.`);
// The look has an example of its own, always the same one: what a film looks like is not settled by beating your own last cut.
const looks = film === 'moons' || product ? example : path.join(ROOT, 'docs', 'media', 'moons-720p.mp4');

if (!round.jobs['design-1']) {
  console.log('Making the folders for the reviewers (a minute or two)');
  const flatOther = path.join(dir, 'other.mp4');
  const theirs = other === bestCut ? {...mine, ...readJson(path.join(base, `round-${best.n}`, 'round.json')).mine, file: bestCut} : await level(other, flatOther);
  const jobs = o.early ? {} : await lookJobs(mine, dir);
  jobs['grade-1'] = await gradeJob(mine, theirs, {swap: false});
  jobs['grade-2'] = await gradeJob(mine, theirs, {swap: true});
  const flatLooks = await level(looks, path.join(dir, 'looks.mp4'));
  jobs['design-1'] = await designJob(mine, flatLooks, {swap: true});
  jobs['design-2'] = await designJob(mine, flatLooks, {swap: false});
  round.jobs = jobs;
  round.against = other === example ? EXAMPLE : other === bestCut ? `the best cut so far (round ${best.n})` : rel(other);
  round.versions = other === bestCut;
  keep();
}

/** The reply to a job, from a file, or by asking a model. null when a new agent still has to write it. */
const waiting = [];
const reply = async (name, i = 0) => {
  const job = round.jobs[name];
  const file = path.join(job.dir, 'reply.md');
  const there = () => fs.existsSync(file) && jsonIn(fs.readFileSync(file, 'utf8')) !== null;
  if (there()) return fs.readFileSync(file, 'utf8');
  if (engineName === 'agent') {
    waiting.push(job.dir);
    return null;
  }
  const modelId = models[i % models.length];
  console.log(`Asking ${modelId}: ${job.role}`);
  const engine = createEngine({name: engineName, model: modelId, workDir: path.join(job.dir, 'run'), env: process.env, say: (m) => console.log(m)});
  const parts = [
    ...job.media.filter((p) => !/\.mp3$/.test(p)).map((p) => (/\.mp4$/.test(p) ? {type: 'video', path: p, fps: 8, resolution: 'medium', label: path.basename(p)} : {type: 'image', path: p, label: path.basename(p)})),
    {type: 'text', text: [fs.readFileSync(path.join(job.dir, 'task.md'), 'utf8'), ...fs.readdirSync(job.dir).filter((f) => f.endsWith('.txt')).map((f) => `## ${f}\n\n${fs.readFileSync(path.join(job.dir, f), 'utf8')}`)].join('\n\n')},
  ];
  try {
    const text = await engine.ask({id: job.role, label: job.role, parts});
    fs.writeFileSync(file, `${text}\n`);
    return text;
  } catch (e) {
    return die(`${modelId} did not answer: ${scrub(e.message)}\nRun the same command again to go on from here.`);
  }
};
const stopIfWaiting = () => {
  if (!waiting.length) return;
  console.log(`\nWaiting for ${waiting.length === 1 ? 'one reviewer' : `${waiting.length} reviewers`}. Start a new agent of your own kind for each (a subagent, or a new session), one that has not seen this film or
this conversation. If your app has a kind that starts without the project's notes, take that one: it knows least. They can all work at once.
Give each its line and not a word more: what you add is what it will find.\n`);
  for (const d of waiting) console.log(`Read ${rel(d)}/task.md and do exactly what it says, using only that folder. Write your whole answer to ${rel(d)}/reply.md, or, if you may not write files, make it your last message.`);
  console.log(`\nDo not read their folders, and do not write a reply yourself. An answer that comes back as a message goes into its reply.md as it is, unread and unchanged. When all of them are done: npm run qa -- ${film}${o.early ? ' --early' : ''}`);
  process.exit(2);
};

// 1. Everybody who goes through the film works at the same time.
const names = Object.keys(round.jobs).filter((x) => x !== 'check');
const texts = {};
for (const [i, name] of names.entries()) texts[name] = await reply(name, /^(grade|design)-/.test(name) ? Number(name.at(-1)) - 1 : i);
stopIfWaiting();
// how many, and not what: this file is committed, and what an agent was told may be private
const told = names.filter((x) => toldIn(texts[x])).length;

const claims = [];
const trust = {picture: true, sound: null};
let ears = null;
for (const name of names.filter((x) => !/^(grade|design)-/.test(x))) {
  const {key, role} = round.jobs[name];
  const got = readFindings(texts[name], {duration: mine.duration});
  const match = matchPlants(key.plants, got.findings);
  const open = opened(key.codes, codesIn(texts[name]));
  const area = role === 'listen' ? 'sound' : 'picture';
  const t = trusted(match, {saw: open.ok, heard: open.ok});
  trust[area] = area === 'picture' ? trust.picture && t.picture : t.sound;
  if (role === 'listen') ears = /^listened/i.test(String(jsonIn(texts[name])?.ears ?? '')) ? 'listened' : 'read';
  console.log(`  ${name}: opened ${open.right} of ${open.of} sheets, noticed ${match.found.length} of ${key.plants.length} planted faults${t.missed.length ? ` (missed ${t.missed.join(', ')})` : ''}. ${t[area] ? `${match.rest.length} findings of its own` : 'What it says does not count'}.`);
  if (t[area]) claims.push(...match.rest.filter((x) => x.area === area));
}

// 2. Somebody else looks whether each claim is true, in a copy that has nothing planted in it.
const same = (a, b) => a.area === b.area && a.kind === b.kind && Math.abs(a.t - b.t) <= 0.8;
const before = toRecheck(ledger).filter((f) => f.area !== 'standard');
const asked = o.early ? [] : [...claims.map((c, i) => ({...c, ref: `new:${i}`})), ...before.filter((b) => !claims.some((c) => same(c, b))).map((b) => ({...b, ref: `old:${b.id}`}))].slice(0, 30);
let answers = {};
if (trust.picture && asked.length) {
  if (!round.jobs.check) {
    const {key} = round.jobs['look-1'];
    round.jobs.check = await checkJob(mine, asked, {planted: key.planted, block: key.plants.find((p) => p.type === 'block')});
    keep();
  }
  const text = await reply('check', 1);
  stopIfWaiting();
  const {key} = round.jobs.check;
  const read = readChecks(text, key.claims.map((c) => c.id));
  const h = honest(key, read.answers);
  const real = key.claims.filter((c) => c.ref);
  console.log(h.ok ? `  check: saw through the false claims. ${real.filter((c) => read.answers[c.id].seen === 'yes').length} of ${real.length} claims are true.` : '  check: agreed with a claim that was false, or denied one that was true, so nothing it said counts. Run --new.');
  if (h.ok) answers = Object.fromEntries(real.map((c) => [c.ref, read.answers[c.id].seen]));
  else trust.picture = false;
}
const proven = claims.filter((c, i) => answers[`new:${i}`] === 'yes');

// 3. The grades. What only one of the two sees is printed, and holds the film back on the lines where one is enough.
const views = [];
const others = [];
for (const name of ['grade-1', 'grade-2']) {
  const {key} = round.jobs[name];
  const got = readGrades(texts[name]);
  const [me, it] = key.A === 'this' ? ['A', 'B'] : ['B', 'A'];
  const open = opened([...key.codes.A, ...key.codes.B], [...got.codes.A, ...got.codes.B]);
  if (!open.ok || !got[me]) {
    console.log(`  ${name}: opened ${open.right} of ${open.of} sheets${got.problems.length ? `; ${got.problems[0]}` : ''}. Its grades do not count.`);
    continue;
  }
  views.push({film: got[me], better: got.better === 'same' ? 'same' : got.better === me ? 'this' : 'other'});
  if (got[it]) others.push({film: got[it], better: 'same'});
}
// What it looks like, from still frames alone. Both have to agree before it counts, and then no good grade for the look stands against it.
const seen = [];
for (const name of ['design-1', 'design-2']) {
  const {key} = round.jobs[name];
  const got = readDesign(texts[name]);
  const [me, it] = key.A === 'this' ? ['A', 'B'] : ['B', 'A'];
  if (!got[me] || !opened([key.codes.A, key.codes.B], [got.codes.A, got.codes.B]).ok) {
    console.log(`  ${name}: did not open both sheets${got.problems.length ? `; ${got.problems[0]}` : ''}. What it says does not count.`);
    continue;
  }
  // they were told letters, and the maker does not know them
  const named = (s) => s.replace(new RegExp(`\\b${me}(?= (?:lacks|has|is|needs|mostly|goes|does)\\b|'s\\b)`, 'g'), 'this film').replace(new RegExp(`\\b${it}(?= (?:lacks|has|is|needs|mostly|goes|does)\\b|'s\\b)`, 'g'), 'the other one');
  seen.push({film: got[me], better: got.better === 'same' ? 'same' : got.better === me ? 'this' : 'other', gap: got.gap, lacks: named(got.lacks)});
}
const design = seen.length === 2 ? combineDesign(seen, {worlds: lookOf(briefText) === 'world' ? WORLDS : 0}) : null;
if (design && !design.ok) {
  for (const [i, v] of views.entries()) v.film.grades.look = {grade: 'not yet', t: v.film.grades.look.t, why: i ? v.film.grades.look.why : `The design is average: ${design.reasons.join(', and ')}. ${v.film.grades.look.why}`.trim(), lift: design.lacks[i] ?? v.film.grades.look.lift};
}
const g = views.length ? combineGrades(views) : null;
if (views.length < 2 || !design) trust.picture = false;
const short = (l) => l.map((x) => ({grade: x.grade, t: x.t, why: x.why}));

// 4. Into the ledger.
const entry = ({t, kind, area, severity, what, fix}) => ({t, kind, area, severity, what, fix});
ledger = applyRecheck(ledger, n, Object.fromEntries(before.map((b) => [b.id, answers[`old:${b.id}`] ?? (claims.some((c, i) => same(c, b) && answers[`new:${i}`] === 'no') ? 'no' : undefined)]).filter(([, a]) => a)));
if (views.length === 2) {
  const settled = toRecheck(ledger).filter((f) => f.area === 'standard' && !g.notYet.includes(f.kind) && !g.doubts.includes(f.kind));
  ledger = applyRecheck(ledger, n, Object.fromEntries(settled.map((f) => [f.id, 'no'])));
  proven.push(...lineFindings(g));
}
ledger = addFindings(ledger, n, proven.map(entry));
const isBest = views.length === 2 && (!best || (round.versions ? g.better === 'this' : g.better !== 'other'));
ledger = {
  ...ledger,
  rounds: [...ledger.rounds, {
    n, date: new Date().toISOString().slice(0, 10), sha, source: round.source, file: round.file, early: round.early, reviewers: engineName === 'agent' ? 'new agents' : models.join(', '), trusted: trust, ears, told, measured: round.measured,
    against: round.against, best: isBest,
    ...(design && {design: {ok: design.ok, reasons: design.reasons, marked: design.marked, lacks: design.lacks, better: design.better}}),
    ...(g && {
      better: g.better, great: g.great, greatForOne: g.greatForOne, notYet: g.notYet, doubts: g.doubts, otherGreat: others.length === 2 ? combineGrades(others).great : [], keep: g.keep, bigger: g.bigger,
      sells: views.map((v) => ({what: v.film.sells, clearAt: v.film.clearAt, leaveAt: v.film.leaveAt, lines: v.film.shown.lines.length, said: v.film.shown.said.map((l) => l.line), misread: v.film.misread})), grades: Object.fromEntries(Object.entries(g.lines).map(([k, v]) => [k, short(v)])),
    }),
  }],
};
save();
console.log(`\nWritten to ${rel(ledgerFile)}. The answers are in ${rel(dir)}/ and out/qa/.`);
process.exit(show(round.measured));
