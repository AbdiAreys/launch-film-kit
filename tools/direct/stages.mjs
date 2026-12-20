// Pure stage report for the direction sketchbook: where a film stands in the seven direction stages and what to do next.
import {
  deviceFindings,
  materialFindings,
  parseDevices,
  parseMaterial,
  parseRead,
  parseScore,
  strikes as computeStrikes,
} from './direction.mjs';

/** Remove HTML comments while keeping line breaks, so example lines in templates never count as real data. */
export const stripComments = (text) =>
  String(text ?? '').replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));

/** Normalize a files map to forward-slash keys and string-or-null values. */
const fileEntries = (files) => {
  const map = new Map();
  if (!files || typeof files !== 'object') return map;
  for (const [key, value] of Object.entries(files)) {
    const normalized = String(key).replace(/\\/g, '/');
    map.set(normalized, value == null ? null : typeof value === 'string' ? value : String(value));
  }
  return map;
};

/** A direction file by base name, also matching keys that include a folder prefix. */
const fileOf = (files, name) => {
  if (files.has(name)) return files.get(name);
  const suffix = '/' + name;
  for (const [key, value] of files) if (key.endsWith(suffix)) return value;
  return null;
};

const unquote = (value) => String(value ?? '').trim().replace(/^(["'])([\s\S]*)\1$/, '$2').trim();

const averageItems = (text) => {
  const out = [];
  for (const line of String(text ?? '').split(/\r?\n/)) {
    const m = line.match(/^\s*-\s+(.*)$/);
    const item = m ? m[1].trim() : '';
    if (item) out.push(item);
  }
  return out;
};

const materialItems = (value, files) => {
  if (Array.isArray(value)) return value;
  if (value && typeof value === 'object' && Array.isArray(value.items)) return value.items;
  if (typeof value === 'string') return parseMaterial(stripComments(value));
  return parseMaterial(stripComments(fileOf(files, 'material.md') ?? ''));
};

const deviceItems = (value, files) => {
  if (Array.isArray(value)) return value;
  if (value && typeof value === 'object' && Array.isArray(value.items)) return value.items;
  if (typeof value === 'string') return parseDevices(stripComments(value));
  return parseDevices(stripComments(fileOf(files, 'devices.md') ?? ''));
};

const logTextOf = (log, files) => {
  if (typeof log === 'string') return stripComments(log);
  if (Array.isArray(log)) {
    return log
      .map((entry) => {
        if (typeof entry === 'string') return entry;
        if (entry && typeof entry === 'object') return `${entry.date ?? ''} | ${entry.film ?? ''} | ${entry.device ?? ''}`;
        return '';
      })
      .join('\n');
  }
  if (log && typeof log === 'object' && typeof log.text === 'string') return stripComments(log.text);
  const fromFiles = fileOf(files, 'devices.log');
  return fromFiles ? stripComments(fromFiles) : '';
};

/** Turn a strike Map, Set, list or plain object into the set of struck device ids. */
const struckSetOf = (value) => {
  const struck = new Set();
  const add = (id, reason = true) => {
    if (id && reason !== false && reason !== null && reason !== undefined) struck.add(String(id));
  };
  if (value instanceof Map) {
    for (const [id, reason] of value) add(id, reason);
  } else if (value instanceof Set) {
    for (const id of value) add(id, true);
  } else if (Array.isArray(value)) {
    for (const entry of value) {
      if (Array.isArray(entry)) add(entry[0], entry.length > 1 ? entry[1] : true);
      else if (typeof entry === 'string') add(entry, true);
      else if (entry && typeof entry === 'object' && entry.id != null) add(entry.id, entry.reason ?? true);
    }
  } else if (typeof value === 'string') {
    for (const line of value.split(/\r?\n/)) {
      const id = line.trim();
      if (id) add(id, true);
    }
  } else if (value && typeof value === 'object') {
    for (const [id, reason] of Object.entries(value)) add(id, reason);
  }
  return struck;
};

/** Component ids that have a still file or are registered in sketch/index.ts. */
const sketchStillsOf = (files) => {
  const stills = new Set();
  for (const [key, value] of files) {
    if (value === null || value === undefined) continue;
    const inSketch = key.match(/(?:^|\/)sketch\/([^/]+)\.(?:tsx|ts|jsx|js)$/i);
    if (inSketch && !/^index$/i.test(inSketch[1])) stills.add(inSketch[1]);
    else {
      const loose = key.match(/^([^/]+)\.(?:tsx|jsx)$/i);
      if (loose && !/^index$/i.test(loose[1])) stills.add(loose[1]);
    }
  }
  let indexText = fileOf(files, 'sketch/index.ts');
  if (indexText == null) {
    for (const [key, value] of files) {
      if (value == null) continue;
      if (/(?:^|\/)sketch\/index\.ts$/i.test(key)) {
        indexText = value;
        break;
      }
    }
  }
  if (typeof indexText === 'string') {
    const stripped = stripComments(indexText);
    for (const m of stripped.matchAll(/\bid\s*:\s*['"`]([^'"`]+)['"`]/g)) stills.add(m[1]);
  }
  return stills;
};

/** True when prefs.jsonl or a supplied list has at least one pick record. */
const pickRecordsOf = (value) => {
  if (value === null || value === undefined) return [];
  if (Array.isArray(value)) return value.filter((entry) => entry !== null && entry !== undefined && entry !== '');
  if (typeof value === 'string') {
    const records = [];
    for (const line of value.split(/\r?\n/)) {
      const raw = line.trim();
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) records.push(parsed);
      } catch {
        // not a record line
      }
    }
    return records;
  }
  if (typeof value === 'number') return value > 0 ? [{count: value}] : [];
  if (typeof value === 'object') {
    if (Array.isArray(value.records)) return value.records.filter(Boolean);
    return Object.keys(value).length ? [value] : [];
  }
  return [];
};

const scoreOf = (value, files) => {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    if ('invariant' in value || 'thread' in value || 'secondReading' in value || 'cutsPerQuarter' in value) return value;
    if (typeof value.text === 'string') return parseScore(stripComments(value.text));
  }
  if (typeof value === 'string') return parseScore(stripComments(value));
  return parseScore(stripComments(fileOf(files, 'score.md') ?? ''));
};

const validInvariant = (invariant) => {
  if (!invariant || typeof invariant !== 'object') return null;
  const {x, y, w, h} = invariant;
  if (![x, y, w, h].every((n) => typeof n === 'number' && Number.isFinite(n))) return null;
  const inside = (n) => n >= 0 && n <= 1;
  if (!inside(x) || !inside(y) || !inside(w) || !inside(h)) return null;
  if (w <= 0 || h <= 0) return null;
  if (x + w > 1 + 1e-9 || y + h > 1 + 1e-9) return null;
  return {x, y, w, h};
};

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/**
 * Report the seven direction stages: read, material, average, devices, sketch, pick, score.
 * Returns [{stage, state: 'done' | 'todo' | 'blocked', detail, next}] in order.
 */
export function stageReport(input = {}) {
  const {
    files: rawFiles,
    material: materialInput,
    devices: devicesInput,
    strikes: strikesInput,
    log: logInput,
    picks: picksInput,
    score: scoreInput,
    brand: brandInput,
    film,
  } = input;

  const files = fileEntries(rawFiles);
  const filmLabel = film ? String(film) : '<film>';

  const readText = stripComments(fileOf(files, 'read.md') ?? '');
  const read = parseRead(readText);
  const gave = typeof read.gave === 'string' ? read.gave.trim() : '';
  const dial = read.dial;
  const dialOk = dial !== null && Number.isFinite(dial) && dial >= 0 && dial <= 1;
  const readDone = Boolean(gave) && dialOk;

  const nameMatch = readText.match(/^\s*-\s*name:\s*(.+?)\s*$/m);
  const brand = brandInput != null && brandInput !== '' ? String(brandInput) : nameMatch ? unquote(nameMatch[1]) || String(film ?? '') : String(film ?? '');

  const material = materialItems(materialInput, files);
  const materialFound = materialFindings(material, {min: 20});
  const materialErrors = materialFound.filter((f) => f.level === 'error');
  const materialDone = material.length >= 20 && materialErrors.length === 0;

  const averageText = stripComments(fileOf(files, 'average.md') ?? '');
  const average = averageItems(averageText);
  const averageDone = average.length >= 10;

  const devices = deviceItems(devicesInput, files);
  const deviceFound = deviceFindings(devices, material, {brand: brand || undefined});
  const deviceErrors = deviceFound.filter((f) => f.level === 'error');
  const devicesDone = devices.length >= 24 && deviceErrors.length === 0;

  const struck =
    strikesInput !== undefined && strikesInput !== null
      ? struckSetOf(strikesInput)
      : struckSetOf(computeStrikes(devices, averageText, logTextOf(logInput, files), {firstThree: true, share: 0.5}));
  const alive = devices.filter((d) => !struck.has(d.id));
  const stills = sketchStillsOf(files);
  const missingStills = alive.filter((d) => !stills.has(d.still || d.id));
  const sketchDone = missingStills.length === 0;

  const picksValue = picksInput !== undefined ? picksInput : fileOf(files, 'prefs.jsonl');
  const picks = pickRecordsOf(picksValue);
  const pickDone = picks.length > 0;

  const score = scoreOf(scoreInput, files);
  const invariant = validInvariant(score.invariant);
  const scoreDone = invariant !== null;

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
      detail: invariant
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
