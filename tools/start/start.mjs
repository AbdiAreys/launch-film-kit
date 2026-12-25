// The start of a film: what the person said, and the brand exploration they picked from. Nothing here draws or asks; it reads the
// files and says what is still missing. `npm run new`, `demo`, `render`, `master` and `check` all stop on that list, so a film
// cannot be designed before somebody has been asked how it should feel and has chosen a picture of it.
import fs from 'node:fs';
import path from 'node:path';
import {thingsIn} from '../direct/cards.mjs';
import {ROOT, die} from '../cli/lib.mjs';
import {briefField} from '../cli/check-rules.mjs';

/** The four ways a film can lean. docs/directions.md has what each one changes. */
export const LEANS = {
  surreal: 'Strange on purpose. One impossible thing shown plainly, real footage and pictures, a dream with the product in it',
  practical: 'The product does its job for somebody. Their real day, the real screen, nothing that needs explaining',
  motion: 'The movement is the film. Shapes, letters and pieces of the product keep turning into one another',
  tech: 'Built by engineers and proud of it. Exact, dark or white, the machine at work, seen very close',
};
/** The look that goes with each, until the exploration says otherwise. */
export const LOOK_OF = {surreal: 'collage', practical: 'tech', motion: 'colour', tech: 'tech'};

/** What the person is asked. `field` is the line in brief.md that holds the answer. */
export const QUESTIONS = [
  {field: 'Direction', ask: `How should it feel? Pick one, or a main one and a second:\n${Object.entries(LEANS).map(([k, v]) => `   - ${k}: ${v}.`).join('\n')}`},
  {field: 'Must say', ask: 'If a viewer remembers one thing, what is it? And which numbers or promises may be on screen?'},
  {field: 'Films they love', ask: 'Is there a film you love, and what exactly do you love in it? None is a fine answer: then point at one or two of our examples, or leave it to me (npm run examples).'},
  {field: 'Never', ask: 'What do you never want to see or hear? Looks, words, colours, clichés.'},
  {field: 'Brand assets', ask: 'What do you have? Logo, brand guide, fonts, a mascot, product screens, footage, a login I can use.'},
  {field: 'Audience', ask: 'Who is it for, and where will they see it?'},
  {field: 'Format', ask: 'Wide, tall or square? How long? When do you need it?'},
  {field: 'Voice-over', ask: 'Should somebody speak? A news anchor, a calm narrator, a film-trailer voice, you, or nobody.'},
  {field: 'Music', ask: 'Acoustic, electronic, hype, or something you already have?'},
];

const BLANK = /^(|not asked yet\.?|none yet\.?|tbd|todo|\?+|\(fill in\))$/i;
const said = (brief, field) => briefField(brief, field) ?? '';

/** The leans named in an answer, main one first: "surreal, then tech" gives ['surreal', 'tech']. What stands in brackets is a reason, not a lean. */
export const leansIn = (text = '') => [...String(text).replace(/\([^)]*\)?/g, ' ').toLowerCase().matchAll(/\b(surreal|practical|motion|tech)/g)].map((m) => m[1]).filter((x, i, all) => all.indexOf(x) === i);

/** What is wrong with the answers in brief.md. */
export const answerProblems = (brief) => {
  const out = QUESTIONS.filter((q) => BLANK.test(said(brief, q.field))).map((q) => `"${q.field}" has no answer`);
  const leans = leansIn(said(brief, 'Direction'));
  if (!BLANK.test(said(brief, 'Direction'))) {
    if (!leans.length) out.push(`"Direction" names none of ${Object.keys(LEANS).join(', ')}`);
    if (leans.length > 2) out.push('"Direction" names more than two. A film that leans every way leans nowhere: ask which one leads');
  }
  const by = said(brief, 'Answered by').toLowerCase();
  if (!/^(owner|assumed)\b/.test(by)) out.push('"Answered by" must say owner, or assumed when they told you to run without them');
  if (said(brief, 'In their words').replace(/["'“”]/g, '').trim().length < 6) out.push(/^assumed/.test(by) ? '"In their words" must quote where they told you to go on without them' : '"In their words" must quote their answer about how the film should feel');
  return out;
};

/** Reads explore/EXPLORE.md: `## A. Name`, then `- **Idea:** ...` lines. */
export const parseExplore = (text = '') => {
  const list = [];
  for (const line of String(text).replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)) {
    const head = /^## ([A-F])\. ?(.*)$/.exec(line);
    if (head) list.push({id: head[1], name: head[2].trim(), says: {}});
    const says = /^- \*\*([^:*]+):\*\* ?(.*)$/.exec(line);
    if (says && list.length) list.at(-1).says[says[1]] = says[2].trim();
  }
  return list;
};
export const SAYS = ['Leans', 'Look', 'Taste', 'Idea', 'In use', 'Ground', 'Type', 'Colour', 'Balance', 'Made of', 'Moves by', 'Sound', 'Only ours', 'Risk'];
/** The pictures every direction needs: the one people would send to a friend, the product doing its job, and a few seconds that move. */
export const BOARDS = ['key', 'use', 'move'];

const same = (a, b) => a && b && a.toLowerCase().replace(/\W+/g, ' ').trim() === b.toLowerCase().replace(/\W+/g, ' ').trim();

export const exploreProblems = (directions) => {
  const out = [];
  if (directions.length < 3) out.push(`${directions.length} direction${directions.length === 1 ? '' : 's'} written. Three is the least: with one, nobody chose anything`);
  for (const d of directions) {
    const bare = SAYS.filter((s) => BLANK.test(d.says[s] ?? ''));
    if (!d.name || BLANK.test(d.name)) out.push(`${d.id} has no name`);
    if (bare.length) out.push(`${d.id} does not say: ${bare.join(', ').toLowerCase()}`);
    if (d.says.Leans && !leansIn(d.says.Leans).length) out.push(`${d.id} leans no way: write ${Object.keys(LEANS).join(', ')}`);
    if (d.says.Look && !/^(tech|collage|colour)\b/.test(d.says.Look)) out.push(`${d.id}: Look is tech, collage or colour`);
  }
  for (const [i, a] of directions.entries())
    for (const b of directions.slice(i + 1)) {
      const alike = ['Taste', 'Idea', 'In use', 'Ground', 'Moves by'].filter((s) => same(a.says[s], b.says[s]));
      if (alike.length) out.push(`${a.id} and ${b.id} have the same ${alike.join(', ').toLowerCase()}. Two versions of one direction are one direction`);
    }
  return out;
};

const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');
const json = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null);

/** Where a film's start stands: {stage, problems}. `stage` is the first one that is not done: answers, kit, explore, boards, pick, or done. */
export const startOf = (film, root = ROOT) => {
  const dir = path.join(root, 'films', film);
  const brief = read(path.join(dir, 'brief.md'));
  if (!brief) return {stage: 'answers', problems: ['nobody has been asked anything: there is no brief.md']};
  const answers = answerProblems(brief);
  if (answers.length) return {stage: 'answers', problems: answers};
  const kit = read(path.join(dir, 'kit', 'KIT.md'));
  const holes = [...kit.replace(/<!--[\s\S]*?-->/g, '').matchAll(/^## (.+)\n+\(fill in\)/gm)].map((m) => m[1]);
  if (!kit || holes.length) return {stage: 'kit', problems: [kit ? `kit/KIT.md is empty under: ${holes.join('; ')}` : 'there is no kit/KIT.md: gather what the brand already has']};
  const page = read(path.join(dir, 'explore', 'EXPLORE.md'));
  const directions = parseExplore(page);
  const written = exploreProblems(directions);
  if (BLANK.test(/^- \*\*The average:\*\* ?(.*)$/m.exec(page)?.[1].trim() ?? '')) written.unshift('"The average" is empty: write down the film everybody would make, so that you can leave it (docs/taste.md)');
  if (thingsIn(brief).length < 4) written.unshift('brief.md names fewer than four things under "What the film shows". The directions are made of them');
  if (written.length) return {stage: 'explore', problems: written, directions};
  const shown = json(path.join(dir, 'explore', 'shown.json'))?.boards ?? {};
  const missing = directions.flatMap((d) => BOARDS.filter((b) => !shown[d.id]?.includes(b)).map((b) => `${d.id}-${b}`));
  if (missing.length) return {stage: 'boards', problems: [`no picture yet of ${missing.join(', ')}`], directions};
  const pick = json(path.join(dir, 'explore', 'pick.json'));
  if (!pick || !directions.some((d) => d.id === pick.picked)) return {stage: 'pick', problems: ['nobody has picked a direction'], directions};
  return {stage: 'done', problems: [], directions, pick};
};

const NEXT = {
  answers: (f) => `npm run ask -- ${f}`,
  kit: (f) => `films/${f}/kit/KIT.md, with docs/brand.md open`,
  explore: (f) => `npm run explore -- ${f}`,
  boards: (f) => `npm run explore -- ${f}`,
  pick: (f) => `show out/${f}/explore/ to the person, then npm run explore -- ${f} --pick <letter> --words "what they said"`,
};
export const nextStep = (film, stage) => NEXT[stage]?.(film) ?? '';

/** Films nobody has to be asked about: the kit's own examples, and any whose brief is from before this rule and has no Direction line. zz- films are scratch, for tests. */
export const exempt = (film, root = ROOT) => {
  if (film.startsWith('zz-') || film === 'press' || fs.existsSync(path.join(root, 'films', film, 'example.json'))) return true;
  const brief = read(path.join(root, 'films', film, 'brief.md'));
  return Boolean(brief) && briefField(brief, 'Direction') === null;
};

/** Stops a command until the start is done. `fresh` is for `npm run new`, where a brief from before the rule is no excuse. */
export const needStart = (film, {root = ROOT, fresh = false} = {}) => {
  if (fresh ? film.startsWith('zz-') : exempt(film, root)) return;
  const {stage, problems} = startOf(film, root);
  if (stage === 'done') return;
  die(`Not yet. A film is designed after the person has been asked and has picked a direction (docs/start.md).\n${problems.map((p) => `  - ${p}`).join('\n')}\nNext: ${nextStep(film, stage)}`);
};
