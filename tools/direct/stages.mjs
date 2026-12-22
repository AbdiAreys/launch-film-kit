// Pure stage report for the direction sketchbook: where a film stands in the seven direction stages and what to do next.
import {
  averageItems,
  deviceFindings,
  materialFindings,
  parseDevices,
  parseMaterial,
  parseRead,
  parseScore,
  strikes,
} from './direction.mjs';

/** Remove HTML comments while keeping line breaks, so example lines in templates never count as real data. */
export const stripComments = (text) =>
  String(text ?? '').replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));

/** The brand name a film's read.md gives (`- name: ...`), or `fallback`. */
export const brandOf = (readText, fallback) => {
  const m = stripComments(readText).match(/^\s*-\s*name:\s*(.+?)\s*$/m);
  return (m && m[1].replace(/^(["'])([\s\S]*)\1$/, '$2').trim()) || fallback;
};

/** Device ids that have a sketch: a component file in sketch/, or an entry in sketch/index.ts. */
const sketchedIds = (files) => {
  const ids = new Set();
  for (const name of Object.keys(files)) {
    const m = name.match(/^sketch\/([^/]+)\.(?:tsx|ts|jsx|js)$/i);
    if (m && !/^index$/i.test(m[1])) ids.add(m[1]);
  }
  for (const m of stripComments(files['sketch/index.ts']).matchAll(/\bid\s*:\s*['"`]([^'"`]+)['"`]/g)) ids.add(m[1]);
  return ids;
};

/** The pick records in prefs.jsonl: one JSON object a line, anything else ignored. */
const pickRecords = (text) =>
  String(text ?? '').split(/\r?\n/).filter((line) => {
    try {
      const record = JSON.parse(line);
      return record && typeof record === 'object' && !Array.isArray(record);
    } catch {
      return false;
    }
  });

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/**
 * The seven direction stages in order: read, material, average, devices, sketch, pick, score. `files` holds the text of
 * everything in films/<film>/direction/ by its path there; `log` is memory/devices.log.
 * Returns [{stage, state: 'done' | 'todo' | 'blocked', detail, next}].
 */
export function stageReport({files, log = '', film = '', brand = ''}) {
  const filmLabel = film || '<film>';
  const text = (name) => stripComments(files[name]);

  const read = parseRead(text('read.md'));
  const gave = typeof read.gave === 'string' ? read.gave.trim() : '';
  const dial = read.dial;
  const dialOk = dial !== null && Number.isFinite(dial) && dial >= 0 && dial <= 1;
  const readDone = Boolean(gave) && dialOk;

  const material = parseMaterial(text('material.md'));
  const materialErrors = materialFindings(material, {min: 20}).filter((f) => f.level === 'error');
  const materialDone = material.length >= 20 && materialErrors.length === 0;

  const averageText = text('average.md');
  const average = averageItems(averageText);
  const averageDone = average.length >= 10;

  const devices = parseDevices(text('devices.md'));
  const deviceErrors = deviceFindings(devices, material, {brand: brand || brandOf(files['read.md'], film) || undefined}).filter((f) => f.level === 'error');
  const devicesDone = devices.length >= 24 && deviceErrors.length === 0;

  const struck = strikes(devices, averageText, stripComments(log), {firstThree: true, share: 0.5});
  const alive = devices.filter((d) => !struck.has(d.id));
  const sketched = sketchedIds(files);
  const missingStills = alive.filter((d) => !sketched.has(d.still || d.id));
  const sketchDone = missingStills.length === 0;

  const picks = pickRecords(files['prefs.jsonl']);
  const pickDone = picks.length > 0;

  const {invariant} = parseScore(text('score.md'));
  const scoreDone = invariant !== null && invariant.w > 0 && invariant.h > 0;

  const readNext = !gave
    ? 'quote what the user gave; set the dial (0 abstract .. 1 product doing a task); they gave neither a product nor a mood, so ask one question: "feel the brand, or see it work?"'
    : !dialOk
      ? `quote what the user gave ("${gave}"); set the dial (0 abstract .. 1 product doing a task)`
      : '';

  const rows = [
    {
      stage: 'read',
      done: readDone,
      detail: readDone
        ? `gave "${gave}", dial ${dial}${read.fixed ? `, fixed ${read.fixed}` : ''}`
        : `missing ${[!gave ? 'gave' : '', !dialOk ? 'dial 0..1' : ''].filter(Boolean).join(' and ')}`,
      next: readNext,
    },
    {
      stage: 'material',
      done: materialDone,
      detail: `${plural(material.length, 'fact')}, ${plural(materialErrors.length, 'error')}`,
      next:
        'dig: the name taken literally, the mark turned and cropped, real interface strings, numbers, history, one true thing about the viewer, what a named rival cannot claim',
    },
    {
      stage: 'average',
      done: averageDone,
      detail: `${plural(average.length, 'list item')}`,
      next: `npm run direct -- ${filmLabel} --average`,
    },
    {
      stage: 'devices',
      done: devicesDone,
      detail: `${plural(devices.length, 'device')}, ${plural(deviceErrors.length, 'error')}`,
      next: 'write "X is also Y" devices from the material, each citing a rival-false fact; the first three are struck automatically',
    },
    {
      stage: 'sketch',
      done: sketchDone,
      detail:
        `${plural(alive.length, 'living device')}, ${plural(missingStills.length, 'missing still')}` +
        (missingStills.length ? `: ${missingStills.map((d) => d.still || d.id).join(', ')}` : ''),
      next: `npm run sketch -- ${filmLabel}`,
    },
    {
      stage: 'pick',
      done: pickDone,
      detail: `${plural(picks.length, 'pick record')}`,
      next: `a person picks from out/${filmLabel}/sketch/contact.html`,
    },
    {
      stage: 'score',
      done: scoreDone,
      detail: scoreDone
        ? `invariant ${invariant.x}, ${invariant.y}, ${invariant.w}, ${invariant.h}`
        : 'no valid invariant yet',
      next: 'write the invariant region, the thread object, the second reading (0.6..0.7), and cuts per quarter',
    },
  ];

  const out = [];
  let blocker = null;
  for (const row of rows) {
    if (blocker) {
      out.push({stage: row.stage, state: 'blocked', detail: `blocked: ${blocker} is not done`, next: row.next});
    } else if (row.done) {
      out.push({stage: row.stage, state: 'done', detail: row.detail, next: ''});
    } else {
      blocker = row.stage;
      out.push({stage: row.stage, state: 'todo', detail: row.detail, next: row.next});
    }
  }
  return out;
}
