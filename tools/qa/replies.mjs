// Reading a reviewer model's reply: plain text in, plain data out. No files, network or ffmpeg.
import {parseTime} from '../study/lib.mjs';

/** The ten lines of docs/standard.md, which a film is graded on. A test holds the two together. */
export const LINES = ['idea', 'product', 'flow', 'motion', 'pace', 'native', 'look', 'sound', 'feeling', 'surprise'];

/** What gives away a frame that nobody chose. A reviewer who sees only still frames marks them (tools/qa/prompts/design.md); docs/pictures/taste.md is how not to get them. */
export const TELLS = {
  bars: 'words on plain coloured bars, panels or cards, and the bars are the layout',
  beside: 'a cut-out or an object on a plain ground with words beside it, like a slide',
  table: 'a list, a table or a dashboard with small labels',
  'one-voice': 'one heavy sans, one size, one left edge, as in the frame before',
  centred: 'a line in the middle with a smaller line under it',
  glow: 'near-black with a glow, a grid, dust, glass or a gradient',
  lost: 'small things in the middle of a frame that is otherwise empty, and nothing answers them',
  wallpaper: 'a photograph that is only there to fill the frame, or one that is sharp behind a screen, a panel or small words and is read with them',
  badge: 'one shape or logo laid on the middle of a picture that has no place for it: take it away, and nothing is missing. A sun in a sky or a hub in a wheel is not one',
  pasted: 'things from different worlds put on top of each other: another light, another grain, a hard edge',
  editorial: 'cream paper, black and one warm orange or red, an italic serif for the clever word, spaced capitals in a typewriter face, pills: the look of every second landing page',
  furniture: 'page numbers, counters like 01 / 05, timecodes, corner brackets, progress bars, small capitals over a headline',
  decoration: 'marks, lines or labels that only look technical or pretty, and that nobody would miss',
};

export const KINDS = {
  picture: ['covered', 'cut-off', 'unreadable', 'misspelt', 'frozen', 'flash', 'jump', 'shaking', 'pasted', 'broken', 'untrue'],
  sound: ['sound-missing', 'sound-wrong', 'sound-late', 'sound-loud'],
  standard: LINES,
};

export const SEVERITIES = ['must', 'should'];

/** The area (picture, sound, standard) a kind belongs to, or null when the kind is unknown. */
export const areaOf = (kind) => {
  for (const [area, kinds] of Object.entries(KINDS)) if (kinds.includes(kind)) return area;
  return null;
};

/** Where the JSON value starting at `start` ends, respecting strings and escapes. `cut` is true when the text runs out first. */
const scanValue = (s, start) => {
  const stack = [];
  let inStr = false;
  let esc = false;
  for (let i = start; i < s.length; i++) {
    const ch = s[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') {
      inStr = true;
      continue;
    }
    if (ch === '{') stack.push('}');
    else if (ch === '[') stack.push(']');
    else if (ch === '}' || ch === ']') {
      if (stack.pop() !== ch) return {end: -1, cut: false};
      if (!stack.length) return {end: i, cut: false};
    }
  }
  return {end: -1, cut: true};
};

/** The last parseable top-level JSON object or array in a reply, or null. Prose and fences around it are ignored. */
export const jsonIn = (text) => {
  const s = String(text ?? '');
  let last = null;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch !== '{' && ch !== '[') continue;
    const {end, cut} = scanValue(s, i);
    if (end < 0) {
      // a reply that stops in the middle of JSON has nothing usable inside it
      if (cut) break;
      continue;
    }
    try {
      const parsed = JSON.parse(s.slice(i, end + 1));
      if (parsed && typeof parsed === 'object') last = parsed;
      i = end;
    } catch {
      // prose can hold braces too; step past this one and keep looking
    }
  }
  return last;
};

const noJson = 'the reply has no JSON';

/** Findings from a reviewer reply, with bad entries dropped and listed in problems. */
export const readFindings = (text, {duration = 0} = {}) => {
  const parsed = jsonIn(text);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {findings: [], problems: [noJson]};
  }
  const raw = Array.isArray(parsed.findings) ? parsed.findings : [];
  const findings = [];
  const problems = [];
  raw.forEach((x, i) => {
    const at = i + 1;
    if (!x || typeof x !== 'object') {
      problems.push(`finding ${at}: it is not an object`);
      return;
    }
    const t = parseTime(x.t);
    if (t === null || !Number.isFinite(t) || t < 0 || t > duration + 0.5) {
      problems.push(`finding ${at}: t is missing or outside the film`);
      return;
    }
    const kind = typeof x.kind === 'string' ? x.kind : '';
    const area = areaOf(kind);
    if (!area) {
      problems.push(`finding ${at}: unknown kind "${kind}"`);
      return;
    }
    const what = typeof x.what === 'string' ? x.what.trim() : '';
    if (what.length < 12) {
      problems.push(`finding ${at}: what is shorter than 12 characters`);
      return;
    }
    if (findings.length >= 25) return;
    findings.push({
      t: Math.round(t * 10) / 10,
      kind,
      area,
      severity: SEVERITIES.includes(x.severity) ? x.severity : 'should',
      what,
      fix: typeof x.fix === 'string' ? x.fix : '',
    });
  });
  return {findings, problems};
};

/** One answer per id: the model's reply where it has one, 'unsure' where it does not. */
export const readChecks = (text, ids) => {
  const parsed = jsonIn(text);
  const list = ids ?? [];
  const answers = {};
  for (const id of list) answers[id] = {seen: 'unsure', note: ''};
  const problems = [];
  if (!parsed || typeof parsed !== 'object') {
    problems.push(noJson);
    return {answers, problems};
  }
  const rows = Array.isArray(parsed.answers) ? parsed.answers : [];
  for (const row of rows) {
    if (!row || typeof row !== 'object' || !Object.prototype.hasOwnProperty.call(answers, row.id)) continue;
    const seen = row.seen === 'yes' || row.seen === 'no' || row.seen === 'unsure' ? row.seen : 'unsure';
    answers[row.id] = {seen, note: typeof row.note === 'string' ? row.note : ''};
  }
  return {answers, problems};
};

const GRADES = ['great', 'good', 'not yet', 'not heard'];
/** More than this many `great` in one film is politeness: those after the fourth count as `good`. */
export const MOST_GREAT = 4;
/** The lines that stop a film while both reviewers call them `not yet`. The others say where it could go: waiting is measured by `npm run bar`, and a film can be right without a tear. */
export const HOLDS = ['idea', 'product', 'flow', 'motion', 'native', 'look', 'sound'];
/** Of those, the lines where one reviewer is enough. Nobody ever gave the film our owner approved a `not yet` for one of these; for `motion` and `native` one of them did. */
export const ONE_IS_ENOUGH = ['idea', 'product', 'flow', 'look'];
const moment = (x) => (x && typeof x === 'object' && typeof x.what === 'string' && x.what.trim() ? {t: parseTime(x.t) ?? null, what: x.what.trim()} : null);

/** What the reviewer says it was told before it began, or '' when nothing. */
export const toldIn = (text) => {
  const said = String(jsonIn(text)?.told ?? '').trim();
  return /^(nothing|none|no|n\/a|-)?[.\s]*$/i.test(said) ? '' : said;
};

/** Sheet codes in a look or listen reply: {file: code}. */
export const codesIn = (text) => {
  const log = jsonIn(text)?.log;
  return Object.fromEntries((Array.isArray(log) ? log : []).filter((x) => x && typeof x.sheet === 'string').map((x) => [x.sheet.split(/[\\/]/).pop(), String(x.code ?? '').toUpperCase()]));
};

/** A film is explained by its picture when at least this share of its lines is done on screen, and it never leaves its product for longer than this. */
export const DONE_SHARE = 0.6;
export const AWAY_SECONDS = 6;
/** A texture is an accent for this long in a whole film. Longer, and it is the theme (docs/pictures/level.md, "Art or flat, never a texture"). */
export const TEXTURE_SECONDS = 6;

/** What a reviewer saw do each line of a film, and the longest stretch without the product. `why` says what is wrong, or is ''. */
export const shownIn = (x) => {
  const lines = (Array.isArray(x?.lines) ? x.lines : []).filter((l) => typeof l?.line === 'string' && l.line.trim())
    .map((l) => ({t: parseTime(l.t) ?? null, line: l.line.trim(), done: /^\W*(nothing|none|no|not done|empty|n\/a)?\W*$/i.test(String(l.done ?? '')) ? '' : String(l.done).trim()}));
  const away = (Array.isArray(x?.away) ? x.away : []).map((a) => ({from: parseTime(a?.from), to: parseTime(a?.to), what: String(a?.what ?? '').trim()}))
    .filter((a) => a.from !== null && a.to !== null && a.to > a.from).sort((a, b) => b.to - b.from - (a.to - a.from));
  const said = lines.filter((l) => !l.done);
  const why = [
    lines.length >= 3 && lines.length - said.length < DONE_SHARE * lines.length ? `${said.length} of its ${lines.length} lines are said and nothing does them: ${said.map((l) => `"${l.line}"`).join(', ')}` : '',
    away[0] && away[0].to - away[0].from > AWAY_SECONDS ? `${(away[0].to - away[0].from).toFixed(0)} seconds without the product, from ${away[0].from.toFixed(1)} s${away[0].what ? ` (${away[0].what})` : ''}` : '',
  ].filter(Boolean).join('. ');
  return {lines, said, away, why};
};

/** Where a reviewer read the words wrong or missed them. It moves no grade: it is work for the next cut. */
export const misreadIn = (x) => (Array.isArray(x?.misread) ? x.misread : []).map((m) => ({t: parseTime(m?.t) ?? null, reads: String(m?.reads ?? '').trim(), means: String(m?.means ?? '').trim()})).filter((m) => m.reads || m.means);

/** How long the ground, the words or the product's screen look made of a material, counting a second once however many of them do. `why` says what is wrong, or is ''. */
export const texturesIn = (x) => {
  const list = (Array.isArray(x?.textures) ? x.textures : []).map((a) => ({from: parseTime(a?.from), to: parseTime(a?.to), what: String(a?.what ?? '').trim()}))
    .filter((a) => a.from !== null && a.to !== null && a.to > a.from).sort((a, b) => a.from - b.from);
  let seconds = 0;
  let end = -1;
  for (const a of list) {
    seconds += Math.max(0, a.to - Math.max(a.from, end));
    end = Math.max(end, a.to);
  }
  const what = [...new Set(list.map((a) => a.what).filter(Boolean))].slice(0, 4).join(', ');
  return {list, seconds, why: seconds > TEXTURE_SECONDS ? `A texture is its theme for ${seconds.toFixed(0)} seconds${what ? ` (${what})` : ''}` : ''};
};

/** A reviewer's grades for films A and B. A film whose theme is a texture is `not yet` on `look`. A film that is explained by its words and not by its picture is `not yet` on `product`, and never the better one beside a film that shows its product, whatever the reviewer thought of it. */
export const readGrades = (text) => {
  const parsed = jsonIn(text);
  const problems = [];
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {better: 'same', why: '', codes: {A: [], B: []}, A: null, B: null, problems: [noJson]};
  const film = (letter) => {
    const x = parsed[letter];
    if (!x || typeof x !== 'object') {
      problems.push(`film ${letter} was not graded`);
      return null;
    }
    const grades = {};
    let greats = 0;
    for (const line of LINES) {
      const g = x.grades?.[line];
      let grade = String(g?.grade ?? g ?? '').trim().toLowerCase();
      if (!GRADES.includes(grade)) {
        problems.push(`film ${letter}: no grade for ${line}`);
        grade = null;
      }
      if (grade === 'great' && ++greats > MOST_GREAT) grade = 'good';
      grades[line] = {grade, t: parseTime(g?.t) ?? null, why: String(g?.why ?? '').trim(), lift: String(g?.lift ?? '').trim()};
    }
    const shown = shownIn(x);
    if (!shown.lines.length) problems.push(`film ${letter}: its lines were not listed`);
    if (shown.why && ['great', 'good'].includes(grades.product.grade)) {
      grades.product = {...grades.product, grade: 'not yet', why: `${shown.why}. ${grades.product.why}`.trim(), lift: grades.product.lift || 'Let the picture do what each line says, or cut the line (docs/pictures/explain.md)'};
    }
    if (!Array.isArray(x.textures)) problems.push(`film ${letter}: its textures were not listed`);
    const textures = texturesIn(x);
    if (textures.why && ['great', 'good'].includes(grades.look.grade)) {
      grades.look = {...grades.look, grade: 'not yet', why: `${textures.why}. ${grades.look.why}`.trim(), lift: 'Choose art or flat motion for the look, and keep a texture for one thing at a time (docs/pictures/level.md)'};
    }
    return {shown, textures, misread: misreadIn(x), sells: String(x.sells ?? '').trim(), clearAt: parseTime(x.clear_at) ?? null, leaveAt: parseTime(x.leave_at) ?? null, keep: moment(x.keep), bigger: moment(x.bigger), grades};
  };
  const codes = Object.fromEntries(['A', 'B'].map((l) => [l, (Array.isArray(parsed.codes?.[l]) ? parsed.codes[l] : []).map((c) => String(c).toUpperCase())]));
  const [A, B] = [film('A'), film('B')];
  const liked = ['A', 'B'].includes(parsed.better) ? parsed.better : 'same';
  const better = A && B && !A.shown.why !== !B.shown.why ? (A.shown.why ? 'B' : 'A') : liked;
  return {better, liked, why: String(parsed.why ?? ''), codes, A, B, problems};
};

/** Two reviewers' grades of one film. `views` is [{film, better}] with `better` already said as this, other or same. Only what both see counts. */
export const combineGrades = (views) => {
  const lines = {};
  for (const line of LINES) lines[line] = views.map((v) => v.film.grades[line]);
  const all = (line, grade) => views.length > 1 && lines[line].every((g) => g.grade === grade);
  const notYet = LINES.filter((l) => all(l, 'not yet'));
  const great = LINES.filter((l) => all(l, 'great'));
  const greatForOne = LINES.filter((l) => !great.includes(l) && !notYet.includes(l) && lines[l].some((g) => g.grade === 'great'));
  const doubts = LINES.filter((l) => !notYet.includes(l) && lines[l].some((g) => g.grade === 'not yet'));
  const said = views.map((v) => v.better);
  const better = said.includes('this') && said.includes('other') ? 'split' : said.includes('this') ? 'this' : said.includes('other') ? 'other' : 'same';
  return {lines, notYet, great, greatForOne, doubts, better, keep: views.map((v) => v.film.keep).filter(Boolean), bigger: views.map((v) => v.film.bigger).filter(Boolean)};
};

/** What the reviewers call `not yet`, as findings: both of them, or one of them on a line where one is enough. Only the lines in HOLDS stop the film. */
export const lineFindings = (g) => [...g.notYet, ...(g.doubts ?? []).filter((l) => ONE_IS_ENOUGH.includes(l))].map((l) => {
  const [x, y] = g.lines[l].filter((v) => v.grade === 'not yet');
  return {t: x.t ?? y?.t ?? 0, kind: l, area: 'standard', severity: HOLDS.includes(l) ? 'must' : 'should', what: [x.why, y?.why].filter(Boolean).join(' / '), fix: [x.lift, y?.lift].filter(Boolean).join(' / ')};
});

/** A reply to tools/qa/prompts/design.md: what two films look like, frame by frame, from still pictures alone. */
export const readDesign = (text) => {
  const parsed = jsonIn(text);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {better: 'same', gap: 'none', lacks: '', codes: {A: '', B: ''}, A: null, B: null, problems: [noJson]};
  const problems = [];
  const film = (letter) => {
    const x = parsed[letter];
    if (!x || !Array.isArray(x.frames) || !x.frames.length) {
      problems.push(`the frames of ${letter} were not listed`);
      return null;
    }
    const frames = x.frames.map((f, i) => ({n: Number(f?.n) || i + 1, layout: String(f?.layout ?? '').trim(), fills: String(f?.fills ?? '').trim(), tells: (Array.isArray(f?.tells) ? f.tells : []).map((t) => String(t).trim().toLowerCase()).filter((t) => t in TELLS)}));
    return {average: /^y/i.test(String(x.average ?? '')), template: /^y/i.test(String(x.template ?? '')), places: Number(x.places) || null, why: String(x.why ?? '').trim(), frames};
  };
  const codes = Object.fromEntries(['A', 'B'].map((l) => [l, String(parsed.codes?.[l] ?? '').toUpperCase()]));
  return {better: ['A', 'B'].includes(parsed.better) ? parsed.better : 'same', gap: ['some', 'class'].includes(parsed.gap) ? parsed.gap : 'none', lacks: String(parsed.lacks ?? '').trim(), codes, A: film('A'), B: film('B'), problems};
};

/** As large a part of the frames as may carry a mark of the average, when both reviewers see it in the same frame. The two films their owner likes had it in 4 and 5 of twelve, the one called sloppy in 9. */
const AVERAGE_FRAMES = 7 / 12;
/**
 * Two reviewers on the look of one film. `views` is [{film, better, gap, lacks}], `better` said as this, other or same. It is designed unless both say that it is what most would have made, or that it is
 * a class below, or most of its frames carry a mark of the average for both of them. A film may lose against the example and still be designed. With `worlds`, the least number of places it has to show, it
 * is also stopped when both could swap its main thing for another, or both count fewer places: one design "with different animals" was made again and again, and each time it met every number.
 */
export const combineDesign = (views, {worlds = 0} = {}) => {
  const [a, b] = views.map((v) => v.film);
  const marked = (b?.frames ?? []).filter((f) => f.tells.length && a.frames.some((g) => g.n === f.n && g.tells.length)).map((f) => f.n);
  const count = {};
  for (const f of [...a.frames, ...(b?.frames ?? [])]) for (const t of f.tells) count[t] = (count[t] ?? 0) + 1;
  const most = Object.entries(count).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([t]) => TELLS[t]);
  const reasons = [];
  if (views.length > 1 && views.every((v) => v.film.average)) reasons.push('both say most designers, or most programs, would have made it like this');
  if (views.length > 1 && views.every((v) => v.better === 'other' && v.gap === 'class')) reasons.push('both say it is a class below the example');
  if (worlds && views.length > 1 && views.every((v) => v.film.template)) reasons.push('both could put another thing in its place and keep the design, so it is a template');
  if (worlds && views.length > 1 && views.every((v) => v.film.places && v.film.places < worlds)) reasons.push(`both see only ${Math.max(...views.map((v) => v.film.places))} different places in it, and it needs ${worlds}`);
  if (marked.length > a.frames.length * AVERAGE_FRAMES) reasons.push(`${marked.length} of ${a.frames.length} frames carry a mark of the average, most often: ${most.join('; ')}`);
  return {ok: !reasons.length, reasons, marked, most, lacks: views.filter((v) => v.better !== 'this').map((v) => v.lacks).filter(Boolean), better: views.map((v) => v.better)};
};
