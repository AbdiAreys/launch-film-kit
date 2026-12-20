// npm run direct -- <film> [--init] [--average [--engine ...] [--model m] [--prompt-only] [--force]]:
// shows where a film stands in the direction stages and the next step, copies the direction templates, or asks a
// different model to write the obvious film (average.md).
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, cli, die, rel} from './lib.mjs';
import {
  deviceFindings,
  materialFindings,
  parseDevices,
  parseMaterial,
} from '../direct/direction.mjs';
import {stageReport, stripComments} from '../direct/stages.mjs';
import {DEFAULT_MODELS, createEngine, normalizeEngineName, onPath, pickEngine, scrub} from '../study/gemini.mjs';

const {values: o, positionals: p} = cli(
  `
npm run direct -- <film> [--init] [--average [--engine gemini|astra|antigravity|app] [--model m] [--prompt-only] [--force]]

Shows where <film> stands in the seven direction stages (read, material, average, devices, sketch, pick, score) as
one line per stage, prints the findings on material.md and devices.md, and gives the first todo's next step.

--init copies templates/film/direction/ into films/<film>/direction/ without overwriting existing files.
--average writes the obvious film: builds the prompt from brief.md (if present), read.md and material.md, then calls
the chosen engine and writes its reply to films/<film>/direction/average.md (refuses to overwrite unless --force).
--prompt-only, or no available engine, writes out/<film>/direction/average-prompt.md instead for a fresh agent.
`,
  {
    init: {type: 'boolean', default: false},
    average: {type: 'boolean', default: false},
    engine: {type: 'string'},
    model: {type: 'string'},
    'prompt-only': {type: 'boolean', default: false},
    force: {type: 'boolean', default: false},
  },
);

const film = p[0];
if (!film) die('Name the film: npm run direct -- <film>');
if (!/^[a-z0-9][a-z0-9-]*$/i.test(film)) die(`film name "${film}" must be letters, digits and dashes.`);

const say = (line) => console.log(line);

const filmDir = path.join(ROOT, 'films', film);
const directionDir = path.join(filmDir, 'direction');
const templateDir = path.join(ROOT, 'templates', 'film', 'direction');

const initDirection = () => {
  if (!fs.existsSync(templateDir)) die('templates/film/direction is missing from this checkout.');
  let copied = 0;
  let skipped = 0;
  const walk = (relDir) => {
    const from = path.join(templateDir, relDir);
    const to = path.join(directionDir, relDir);
    fs.mkdirSync(to, {recursive: true});
    for (const entry of fs.readdirSync(from, {withFileTypes: true})) {
      const child = relDir ? path.join(relDir, entry.name) : entry.name;
      if (entry.isDirectory()) {
        walk(child);
      } else if (entry.isFile()) {
        const dest = path.join(directionDir, child);
        if (fs.existsSync(dest)) {
          skipped++;
          continue;
        }
        fs.mkdirSync(path.dirname(dest), {recursive: true});
        fs.copyFileSync(path.join(templateDir, child), dest);
        copied++;
      }
    }
  };
  walk('');
  say(`films/${film}/direction: ${copied} file${copied === 1 ? '' : 's'} copied, ${skipped} already there.`);
  say(`Next: npm run direct -- ${film}`);
  return 0;
};

const readDirectionFiles = (dir) => {
  const files = {};
  const walk = (relDir) => {
    const abs = path.join(dir, relDir);
    for (const entry of fs.readdirSync(abs, {withFileTypes: true})) {
      const child = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(child);
      else if (entry.isFile()) files[child] = fs.readFileSync(path.join(dir, child), 'utf8');
    }
  };
  walk('');
  return files;
};

const unquote = (value) => String(value ?? '').trim().replace(/^(["'])([\s\S]*)\1$/, '$2').trim();

const brandOf = (files, fallback) => {
  const read = stripComments(files['read.md'] ?? '');
  const m = read.match(/^\s*-\s*name:\s*(.+?)\s*$/m);
  return m ? unquote(m[1]) || fallback : fallback;
};

const report = () => {
  if (!fs.existsSync(directionDir) || !fs.statSync(directionDir).isDirectory()) {
    die(`films/${film}/direction/ is missing. Run: npm run direct -- ${film} --init`);
  }
  const files = readDirectionFiles(directionDir);
  const logFile = path.join(ROOT, 'memory', 'devices.log');
  const logText = fs.existsSync(logFile) ? fs.readFileSync(logFile, 'utf8') : '';
  const brand = brandOf(files, film);
  const stages = stageReport({files, log: logText, film, brand});

  for (const stage of stages) say(`${stage.state.padEnd(7)} ${stage.stage.padEnd(8)} ${stage.detail}`);

  const material = parseMaterial(stripComments(files['material.md'] ?? ''));
  const devices = parseDevices(stripComments(files['devices.md'] ?? ''));
  const findings = [
    ...materialFindings(material, {min: 20}),
    ...deviceFindings(devices, material, {brand}),
  ];
  const rank = {error: 0, warn: 1};
  findings.sort((a, b) => (rank[a.level] ?? 2) - (rank[b.level] ?? 2));
  if (findings.length) {
    for (const f of findings) say(`${f.level === 'error' ? 'ERROR' : 'warn '}  ${f.rule}: ${f.msg}`);
  } else {
    say('Findings: none.');
  }

  const firstTodo = stages.find((s) => s.state === 'todo');
  if (firstTodo) say(`Next: ${firstTodo.next}`);
  return 0;
};

const buildAveragePrompt = () => {
  const parts = [];
  const briefFile = path.join(filmDir, 'brief.md');
  if (fs.existsSync(briefFile)) {
    const text = fs.readFileSync(briefFile, 'utf8').trim();
    if (text) parts.push(`brief.md:\n${text}`);
  }
  for (const name of ['read.md', 'material.md']) {
    const file = path.join(directionDir, name);
    if (!fs.existsSync(file)) continue;
    const text = stripComments(fs.readFileSync(file, 'utf8')).trim();
    if (text) parts.push(`${name}:\n${text}`);
  }
  const product = parts.length ? parts.join('\n\n') : `(no brief.md, read.md or material.md found for ${film})`;
  const end = /[.!?]$/.test(product) ? '' : '.';
  return (
    'You are a capable, ordinary studio with one week. Write the launch film nine of ten studios would make for this product: the safe, expected one. List every shot, move, line of type, transition, sound and ending as one list item each, starting with \'- \', 25 to 40 items, in order. No commentary. Be concrete: name the picture, not the feeling.\n' +
    `The product: ${product}${end}`
  );
};

const writePrompt = (prompt) => {
  const outFile = path.join(ROOT, 'out', film, 'direction', 'average-prompt.md');
  fs.mkdirSync(path.dirname(outFile), {recursive: true});
  fs.writeFileSync(outFile, prompt + '\n');
  say(`No engine used: wrote ${rel(outFile)}.`);
  say(`Hand it to a fresh agent that has not seen this conversation, then save the answer as films/${film}/direction/average.md.`);
  return 0;
};

const average = async () => {
  const prompt = buildAveragePrompt();
  if (o['prompt-only']) return writePrompt(prompt);

  let engineName;
  try {
    engineName = normalizeEngineName(o.engine || pickEngine(process.env, {job: 'direct'}));
  } catch (e) {
    die(e.message);
  }
  const available =
    engineName === 'gemini'
      ? Boolean(process.env.GEMINI_API_KEY)
      : engineName === 'astra'
        ? Boolean(process.env.OPENAI_API_KEY)
        : engineName === 'antigravity'
          ? onPath('agy', process.env)
          : false;
  if (!available) return writePrompt(prompt);

  const averageFile = path.join(directionDir, 'average.md');
  // The template has no list items yet: only a written average is protected.
  const written = fs.existsSync(averageFile) && /^\s*-\s+\S/m.test(fs.readFileSync(averageFile, 'utf8'));
  if (written && !o.force) {
    die(`films/${film}/direction/average.md already exists. Pass --force to overwrite it.`);
  }
  const outRoot = path.join(ROOT, 'out', film, 'direction');
  const model = o.model || DEFAULT_MODELS[engineName];
  let engine;
  try {
    engine = createEngine({
      name: engineName,
      model,
      workDir: path.join(outRoot, engineName),
      packDir: path.join(outRoot, 'app-pack'),
      env: process.env,
      say,
    });
    const reply = await engine.ask({
      id: 'average',
      label: `${film} average film`,
      parts: [{type: 'text', text: prompt}],
      schemaHint: '',
    });
    const text = String(reply ?? '').trim();
    if (!text) die('The engine returned an empty answer; nothing was written.');
    fs.mkdirSync(path.dirname(averageFile), {recursive: true});
    fs.writeFileSync(averageFile, text + '\n');
    say(`wrote ${rel(averageFile)} (${engineName}, ${model}).`);
    return 0;
  } catch (e) {
    if (e?.name === 'PendingReply') return writePrompt(prompt);
    die(`Could not write the average film: ${scrub(String(e?.message || e))}`);
  }
};

if (o.init) {
  initDirection();
  if (!o.average) process.exit(0);
}
if (o.average) {
  average().then(
    (code) => process.exit(code),
    (e) => {
      console.error(`Error: ${scrub(String(e?.message || e))}`);
      process.exit(1);
    },
  );
} else {
  process.exit(report());
}
