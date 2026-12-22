// Parsers and findings for the direction sketchbook: read, material, devices, score, log. Pure functions, no file IO.

import {contentWords, HYPE, overlap} from './words.mjs';

const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const numberOrNull = (s) => {
  const t = String(s ?? '').trim();
  return t !== '' && Number.isFinite(Number(t)) ? Number(t) : null;
};

/** Keys of `- key: value` lines, lowercase, trimmed. */
const keyFields = (text) => {
  const out = {};
  for (const raw of String(text ?? '').split(/\r?\n/)) {
    const m = raw.match(/^\s*-\s*([^:]+?)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].trim().toLowerCase().replace(/\s+/g, ' ');
    out[key] = m[2].trim();
  }
  return out;
};

/** Human fields of read.md. */
export const parseRead = (text) => {
  const f = keyFields(text);
  let gave = f.gave ?? '';
  const quoted = gave.match(/^(["'])([\s\S]*)\1$/);
  if (quoted) gave = quoted[2];
  return {
    gave,
    dial: numberOrNull(f.dial),
    fixed: f.fixed ?? '',
  };
};

/** Facts of material.md: id, fact, source, rival note, 1-based line. */
export const parseMaterial = (text) => {
  const out = [];
  const lines = String(text ?? '').split(/\r?\n/);
  lines.forEach((raw, i) => {
    const m = raw.match(/^\s*-\s*(M\d+)\s*:\s*(.*)$/i);
    if (!m) return;
    const id = m[1];
    const parts = m[2].split('|').map((s) => s.trim());
    const fact = parts[0] ?? '';
    let source = '';
    let rival = null;
    for (const field of parts.slice(1)) {
      const at = field.indexOf(':');
      if (at < 0) continue;
      const key = field.slice(0, at).trim().toLowerCase();
      const value = field.slice(at + 1).trim();
      if (key === 'source') source = value;
      else if (key === 'rival') {
        const rm = value.match(/^(.+?)\s+no,\s*(.*)$/i);
        if (rm) rival = {name: rm[1].trim(), why: rm[2].trim()};
      }
    }
    out.push({id, fact, source, rival, line: i + 1});
  });
  return out;
};

const hypeIn = (text) => {
  const re = new RegExp(
    `(?<![\\p{L}\\p{N}])(${[...HYPE].map(escapeRe).join('|')})(?![\\p{L}\\p{N}])`,
    'giu',
  );
  return [...new Set([...String(text ?? '').matchAll(re)].map((m) => m[0].toLowerCase()))];
};

/** Rules on the material list: sources, hype, duplicate ids, and enough facts to dig. */
export const materialFindings = (items, {min = 20} = {}) => {
  const findings = [];
  const seen = new Set();
  for (const item of items ?? []) {
    if (!item.source || !String(item.source).trim()) {
      findings.push({
        level: 'error',
        rule: 'material-source',
        msg: `${item.id}: no source. Add a URL, a path, capture:<file> or owner:<what they said>.`,
      });
    }
    for (const word of hypeIn(item.fact)) {
      findings.push({
        level: 'error',
        rule: 'material-hype',
        msg: `${item.id}: "${word}" is hype. Write what it does, a number or a quote instead.`,
      });
    }
    if (seen.has(item.id)) {
      findings.push({
        level: 'error',
        rule: 'material-dup',
        msg: `${item.id}: repeated id. One fact per id.`,
      });
    }
    seen.add(item.id);
  }
  const n = (items ?? []).length;
  if (n < min) {
    findings.push({
      level: 'warn',
      rule: 'material-few',
      msg: `${n} facts. Dig to at least ${min} before ideas: the name, the mark turned and cropped, real interface strings, numbers, history, one true thing about the person who uses it.`,
    });
  }
  return findings;
};

/** Devices of devices.md: id, sentence, cited material ids, still id, why the director cut it (if so), 1-based line. */
export const parseDevices = (text) => {
  const out = [];
  const lines = String(text ?? '').split(/\r?\n/);
  // A `## heading` names the writer of the devices under it; with several writers, each one's first three die.
  let group = '';
  lines.forEach((raw, i) => {
    const h = raw.match(/^\s*##\s+(.+?)\s*$/);
    if (h) {
      group = h[1];
      return;
    }
    const m = raw.match(/^\s*-\s*(D\d+)\s*:\s*(.*)$/i);
    if (!m) return;
    const id = m[1];
    const parts = m[2].split('|').map((s) => s.trim());
    const device = parts[0] ?? '';
    let cites = [];
    let still = '';
    let cut = '';
    for (const field of parts.slice(1)) {
      const at = field.indexOf(':');
      if (at < 0) continue;
      const key = field.slice(0, at).trim().toLowerCase();
      const value = field.slice(at + 1).trim();
      if (key === 'cites') cites = value.split(/[,\s]+/).map((s) => s.trim()).filter(Boolean);
      else if (key === 'still') still = value;
      else if (key === 'cut') cut = value;
    }
    out.push({id, device, cites, still: still || id, line: i + 1, group, cut});
  });
  return out;
};

/** Rules on the devices: real cites, a rival note, and no idea resting on the name alone. */
export const deviceFindings = (devices, material, {brand} = {}) => {
  const findings = [];
  const byId = new Map();
  for (const item of material ?? []) if (!byId.has(item.id)) byId.set(item.id, item);
  const brandRe = brand ? new RegExp(escapeRe(brand), 'giu') : null;
  for (const d of devices ?? []) {
    const cites = Array.isArray(d.cites) ? d.cites : [];
    if (!cites.length) {
      findings.push({
        level: 'error',
        rule: 'device-cite',
        msg: `${d.id}: no cites. Name the material fact this idea rests on.`,
      });
    }
    for (const cite of cites) {
      if (!byId.has(cite)) {
        findings.push({
          level: 'error',
          rule: 'device-cite',
          msg: `${d.id}: cites ${cite}, which is not a material id.`,
        });
      }
    }
    const facts = cites.map((id) => byId.get(id)).filter(Boolean);
    if (!facts.length) continue;
    if (!facts.some((f) => f.rival)) {
      findings.push({
        level: 'error',
        rule: 'device-rival',
        msg: `${d.id}: a rival could make this film too; cite a fact that is false for a named rival.`,
      });
    }
    let sentence = String(d.device ?? '');
    if (brandRe) sentence = sentence.replace(brandRe, ' ');
    const words = contentWords(sentence);
    const shares = facts.some((f) => {
      const fw = contentWords(f.fact);
      for (const w of words) if (fw.has(w)) return true;
      return false;
    });
    if (!shares) {
      findings.push({
        level: 'error',
        rule: 'device-name-only',
        msg: `${d.id}: say what the name or mark is, in the words the cited fact uses.`,
      });
    }
  }
  return findings;
};

/** List items (`- `) of average.md, prose ignored. */
export const averageItems = (text) => {
  const out = [];
  for (const raw of String(text ?? '').split(/\r?\n/)) {
    const m = raw.match(/^\s*-\s+(.*)$/);
    if (!m) continue;
    const item = m[1].trim();
    if (item) out.push(item);
  }
  return out;
};

/** Picked-device log lines: date, film, device sentence. */
export const parseLog = (text) => {
  const out = [];
  for (const raw of String(text ?? '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = line.split('|');
    if (parts.length < 3) continue;
    const date = parts[0].trim();
    const film = parts[1].trim();
    const device = parts.slice(2).join('|').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !film || !device) continue;
    out.push({date, film, device});
  }
  return out;
};

/** Devices struck from the sketchbook: first three, any the director cut with a reason, anything like the obvious film, anything used before. */
export const strikes = (devices, averageText, logText, {firstThree = true, share = 0.5} = {}) => {
  const out = new Map();
  const items = averageItems(averageText);
  const log = parseLog(logText);
  const hit = (a, b) => {
    const o = overlap(a, b);
    return o.shared.length >= 2 && o.share >= share;
  };
  const seen = new Map();
  (devices ?? []).forEach((d) => {
    if (out.has(d.id)) return;
    const g = d.group ?? '';
    const i = seen.get(g) ?? 0;
    seen.set(g, i + 1);
    if (firstThree && i < 3) {
      out.set(d.id, 'first three ideas');
      return;
    }
    if (d.cut) {
      out.set(d.id, `cut: ${d.cut}`);
      return;
    }
    for (const item of items) {
      if (hit(d.device, item)) {
        out.set(d.id, `matches the obvious film: "${item}"`);
        return;
      }
    }
    for (const entry of log) {
      if (hit(d.device, entry.device)) {
        out.set(d.id, `used before in ${entry.film}`);
        return;
      }
    }
  });
  return out;
};

/** Score fields of score.md, with the invariant checked as an in-frame rectangle. */
export const parseScore = (text) => {
  const f = keyFields(text);
  let invariant = null;
  if (f.invariant !== undefined) {
    const parts = f.invariant.split(',').map((s) => s.trim());
    if (parts.length === 4 && parts.every((p) => p !== '' && Number.isFinite(Number(p)))) {
      const [x, y, w, h] = parts.map(Number);
      const in01 = (n) => n >= 0 && n <= 1;
      if (in01(x) && in01(y) && in01(w) && in01(h) && x + w <= 1 + 1e-9 && y + h <= 1 + 1e-9) {
        invariant = {x, y, w, h};
      }
    }
  }
  const cutsPerQuarter = f['cuts per quarter']
    ? f['cuts per quarter']
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s !== '' && Number.isFinite(Number(s)))
        .map(Number)
    : [];
  return {
    invariant,
    thread: f.thread ?? '',
    secondReading: numberOrNull(f['second reading']),
    cutsPerQuarter,
  };
};
