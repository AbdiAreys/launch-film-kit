// npm run pieces: find one of Cinetic's motion pieces by what it has to do, read how to use it, and watch it move. This kit has rules of its own, so the pieces that break one are named apart, each with the rule.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {ROOT, capture, cli, die, needDeps, rel} from './lib.mjs';
import {looked} from './looked.mjs';

const HOME = path.join(ROOT, 'src', 'cinetic');
const LIBRARY = path.join(HOME, 'kit', 'library');
/** Each category of the catalogue, with its folder. */
const FOLDERS = {type: 'type', turn: 'turns', fx: 'fx', camera: 'camera', ui: 'ui', host: 'hosts', object: 'objects', ground: 'grounds', design: 'designs'};
const PURPOSES = ['enter', 'exit', 'join', 'emphasis', 'idle', 'loop', 'build'];
const MOODS = ['calm', 'bold', 'playful', 'technical', 'editorial'];

/** What this kit does not use, and why: a rule of docs/ that an owner's verdict stands behind. The pieces are still here, to be watched and learned from. */
const LEAVE_KIND = {
  design: 'a look is found in your own pictures and never taken from a list (docs/pictures/taste.md)',
  ground: 'a ground comes from the product and takes part in what happens (docs/pictures/level.md)',
};
const LEAVE = {
  'the picture breaks or splits, and nothing on screen causes it (docs/pictures/level.md, "Finesse")': ['GlitchCut', 'ChromaHit'],
  'letters and marks that bounce or tumble in': ['DropWord', 'TumbleLockup'],
  'the camera goes in and back out (SKILL.md, rule 5)': ['CaretCam', 'PhoneDrop'],
  'a plain-coloured 3D shape (docs/worlds.md, "The rule for rendered 3D")': ['MarkDolly', 'WireTetra', 'Cursor3D', 'CubeSplit'],
  'glow, dust or glass, which is the average (docs/pictures/taste.md)': ['GlowBars', 'DriftField', 'Bloom', 'StatCount'],
  'it bends or slices a picture that should stay whole (docs/pictures/plates.md)': ['LensBulge', 'SliceShift'],
  'corner marks and coordinates that only look technical (docs/pictures/level.md, "Taste")': ['CornerHunt', 'CornerLine', 'TrackOverlay', 'TrackedType'],
};
/** Moves made of cells, squares or dots. One film here had twenty of them, and its owner counted. */
const CELLS = ['BlockBurst', 'PixelStair', 'PixelIris', 'DotReveal', 'StepTear', 'TileFlood', 'Interleave', 'DotScreen', 'DotDive', 'DotWord', 'TileWord', 'LightWord', 'EatSquares', 'PixelatePortrait', 'PixelMark', 'BlockPrint'];
/** Pieces whose camera keeps creeping when the move is over, and the prop that makes it land (SKILL.md, rule 5). */
const LANDS = {PullReveal: 'settle={0}', PullTilt: 'drift={0}', DepthField: 'drift={0}', RackFocus: 'push={0}', GiantTruck: 'drift={0}'};
/** Why this kit leaves a piece out, or ''. */
export const leftOut = (piece) => LEAVE_KIND[piece.category] ?? Object.keys(LEAVE).find((why) => LEAVE[why].includes(piece.name)) ?? '';

/** The pieces a film places: [names], from its sources. */
export const piecesIn = (sources, all) => {
  const text = Object.values(sources ?? {}).filter((s) => String(s).includes('cinetic/')).join('\n');
  return all.map((p) => p.name).filter((n) => new RegExp(`<${n}\\b`).test(text));
};
/** A piece is one or two moves in a film. More is somebody else's film with your words in it. */
export const pieceFindings = (sources, all) => {
  const out = [];
  for (const [file, source] of Object.entries(sources ?? {})) if (/cinetic\/kit(?:\/library)?(?:\/index)?['"]/.test(String(source))) out.push({level: 'error', msg: `${file} brings in all of Cinetic's pieces at once. Import a piece from its own file: npm run pieces -- show <Name>.`});
  const used = piecesIn(sources, all);
  if (used.length > 3) out.push({level: 'warn', msg: `${used.length} ready-made pieces in one film (${used.join(', ')}). One or two, changed to belong to it: the rest is what your own thing would do (docs/parts.md, "Pieces").`});
  for (const n of used) {
    const why = leftOut(all.find((p) => p.name === n));
    if (why) out.push({level: 'warn', msg: `The piece ${n} is one this kit leaves out: ${why}.`});
  }
  const cells = used.filter((n) => CELLS.includes(n));
  if (cells.length > 1) out.push({level: 'warn', msg: `${cells.join(' and ')} are both made of cells or dots. One such move in a film is the most.`});
  return out;
};

/** The catalogue is plain data in nine files that Node reads as they are. */
export const loadPieces = async () => {
  const all = [];
  for (const category of Object.keys(FOLDERS)) all.push(...Object.values(await import(new URL(`../../src/cinetic/kit/library/catalog/${category}.ts`, import.meta.url).href)).find(Array.isArray));
  return all;
};

/** The file a piece lives in: its own, or the one of the small family it belongs to. */
export const fileOf = (piece) => {
  const dir = path.join(LIBRARY, FOLDERS[piece.category]);
  const own = path.join(dir, `${piece.name}.tsx`);
  if (fs.existsSync(own)) return own;
  const made = new RegExp(`export (?:const|function) ${piece.name}\\b`);
  return fs.readdirSync(dir).map((f) => path.join(dir, f)).find((f) => made.test(fs.readFileSync(f, 'utf8')));
};

const SMALL = new Set('a an the of to in on at by for from with and or into it its itself is are be that this as one my your their our out up down'.split(' '));
/** "a list sorts itself" is asked as list, sort. */
const stems = (words) => [...new Set(words.join(' ').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !SMALL.has(w)).map((w) => (w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w)))];
/** When no piece has every word: the ones with the most of them, best first. */
export const nearPieces = (all, words, most = 8) => {
  const asked = stems(words);
  const score = (p) => asked.filter((w) => `${p.name} ${p.summary} ${p.use} ${p.subject.join(' ')} ${p.purpose.join(' ')}`.toLowerCase().includes(w)).length;
  return all.map((p) => [score(p), p]).filter(([n]) => n).sort((a, b) => b[0] - a[0]).slice(0, most).map(([, p]) => p);
};

export const findPieces = (all, {category, purpose, subject, mood, words = []}) =>
  all.filter(
    (p) =>
      (!category || p.category === category) &&
      (!purpose || p.purpose.includes(purpose)) &&
      (!subject || p.subject.includes(subject)) &&
      (!mood || p.mood.includes(mood)) &&
      words.every((w) => `${p.name} ${p.summary} ${p.use} ${p.subject.join(' ')}`.toLowerCase().includes(w.toLowerCase())),
  );

/** The films that already use a piece, so that the next one can take another. */
const usedIn = (names) => {
  const found = new Map(names.map((n) => [n, new Set()]));
  const walk = (dir, film) => {
    for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p, film ?? e.name);
      else if (/\.tsx?$/.test(e.name)) {
        const text = fs.readFileSync(p, 'utf8');
        if (text.includes('cinetic/')) for (const n of names) if (new RegExp(`<${n}\\b`).test(text)) found.get(n).add(film);
      }
    }
  };
  walk(path.join(ROOT, 'films'));
  return found;
};

/** A piece's props, read from its types: required ones first. */
const propsOf = async (name, file) => {
  needDeps();
  const ts = (await import('typescript')).default;
  const {config} = ts.readConfigFile(path.join(ROOT, 'tsconfig.json'), ts.sys.readFile);
  const program = ts.createProgram([file], ts.parseJsonConfigFileContent({...config, include: [], files: [file]}, ts.sys, ROOT).options);
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(file);
  const made = checker.getExportsOfModule(checker.getSymbolAtLocation(source)).find((s) => s.name === name);
  const call = made && checker.getTypeOfSymbolAtLocation(made, source).getCallSignatures()[0];
  const first = call?.getParameters()[0];
  if (!first) return [];
  const type = checker.getApparentType(checker.getTypeOfSymbolAtLocation(first, source));
  return checker
    .getPropertiesOfType(type)
    .map((p) => ({name: p.name, needed: !(p.flags & ts.SymbolFlags.Optional), type: checker.typeToString(checker.getTypeOfSymbolAtLocation(p, source)).slice(0, 90)}))
    .sort((a, b) => b.needed - a.needed);
};

const main = async () => {
  const {values: o, positionals} = cli(
    `
npm run pieces -- [words] [--job join] [--on card] [--mood calm] [--kind turn]    find a piece
npm run pieces -- show <Name>                                                    how to use it: when, props, import
npm run pieces -- see <Name...>                                                  render each one moving, to out/pieces/: a film, and 12 frames of it as one picture

192 finished pieces of motion by Leonxlnx, from Cinetic (MIT): type, joins, effects, camera moves, interface, app screens, objects, grounds and looks.
Look for the job, not for a name. Take the move and never its look: one or two for a film, never the same kind twice, made of your own picture, control and inks.

  --job    ${PURPOSES.join(', ')}
  --on     what it acts on: line, word, number, card, list, window, phone, photo, logo, button, page, code, scene ...
  --mood   ${MOODS.join(', ')}
  --kind   ${Object.keys(FOLDERS).join(', ')}
`,
    {job: {type: 'string'}, on: {type: 'string'}, mood: {type: 'string'}, kind: {type: 'string'}},
  );
  const all = await loadPieces();
  const named = (n) => all.find((p) => p.name.toLowerCase() === n.toLowerCase()) ?? die(`There is no piece called "${n}". Look for one: npm run pieces -- <words>`);
  const [verb, ...rest] = positionals;

  if (verb === 'show') {
    if (rest.length !== 1) die('Say which piece: npm run pieces -- show <Name>');
    const p = named(rest[0]);
    const file = fileOf(p);
    const films = [...usedIn([p.name]).get(p.name)];
    console.log(`${p.name}: ${p.summary}\n\nWhen     ${p.use}${p.caution ? `\nCareful  ${p.caution}` : ''}${leftOut(p) ? `\nNot here ${leftOut(p)}` : ''}${CELLS.includes(p.name) ? '\nNot here more than one move made of cells or dots in a film' : ''}${LANDS[p.name] ? `\nHere     ${LANDS[p.name]}: a camera goes somewhere and lands, and does not creep on (SKILL.md, rule 5)` : ''}\nLength   about ${p.frames} frames at 30 a second${films.length ? `\nUsed in  ${films.join(', ')}: take another, or change it until nobody would know` : ''}\nFile     ${rel(file)}`);
    console.log(`Import   import {${p.name}} from '../../${rel(file).replace(/\.tsx?$/, '')}';   (from films/<film>/)\n`);
    const props = await propsOf(p.name, file);
    for (const q of props) console.log(`  ${q.needed ? 'needs' : '     '}  ${q.name.padEnd(16)} ${q.type}`);
    console.log(`${props.length ? '\n' : ''}An example of it at work: ${rel(path.join(HOME, 'docs'))}/library-${path.basename(path.dirname(file))}.md. Watch it: npm run pieces -- see ${p.name}`);
    return;
  }

  if (verb === 'see') {
    if (!rest.length) die('Say which piece: npm run pieces -- see <Name...>');
    const wanted = rest.map(named);
    needDeps();
    const {bundle} = await import('@remotion/bundler');
    const {pickComposition, renderVideo} = await import('./remotion.mjs');
    // only the pieces' own pictures: the films' files in public/ run to gigabytes
    const own = fs.mkdtempSync(path.join(os.tmpdir(), 'pieces-'));
    fs.cpSync(path.join(ROOT, 'public', 'cinetic'), path.join(own, 'cinetic'), {recursive: true});
    const dir = await bundle({entryPoint: path.join(HOME, 'index.ts'), publicDir: own});
    try {
      for (const p of wanted) {
        const out = path.join(ROOT, 'out', 'pieces', `${p.name}.mp4`);
        const composition = await pickComposition(dir, p.reel.film);
        await renderVideo({serveUrl: dir, composition, out, scale: 0.5, range: [p.reel.from, p.reel.to], muted: true, label: `${p.name} `});
        // most agents cannot watch a film, so the same thing as one picture
        const strip = out.replace(/mp4$/, 'jpg');
        const n = p.reel.to - p.reel.from + 1;
        const r = capture('ffmpeg', ['-v', 'error', '-y', '-i', out, '-vf', `select='not(mod(n,${Math.max(1, Math.floor(n / 12))}))',scale=480:-2,tile=4x3:padding=4`, '-frames:v', '1', '-q:v', '3', strip]);
        looked('pieces', p.name);
        console.log(`${rel(out)}${r.status === 0 ? `\n${rel(strip)}` : ''}`);
      }
    } finally {
      for (const d of [dir, own]) fs.rmSync(d, {recursive: true, force: true, maxRetries: 3});
    }
    return;
  }

  for (const [flag, value, known] of [['job', o.job, PURPOSES], ['mood', o.mood, MOODS], ['kind', o.kind, Object.keys(FOLDERS)]]) if (value && !known.includes(value)) die(`--${flag} is one of: ${known.join(', ')}.`);
  const asked = {category: o.kind, purpose: o.job, subject: o.on, mood: o.mood};
  let found = findPieces(all, {...asked, words: positionals});
  if (!found.length && positionals.length) {
    found = nearPieces(findPieces(all, asked).filter((p) => !leftOut(p)), positionals);
    if (found.length) console.log('No piece has all of these words. The nearest, best first:\n');
  }
  if (!found.length) die('No piece does that. Use fewer words, or build the move: that is often the better film.');
  const used = usedIn(found.map((p) => p.name));
  const line = (p) => `${p.name.padEnd(18)} ${p.category.padEnd(7)} ${String(p.frames).padStart(3)} f  ${p.summary}${used.get(p.name).size ? ` [used in ${[...used.get(p.name)].join(', ')}]` : ''}`;
  const out = found.filter(leftOut);
  for (const p of found.filter((q) => !leftOut(q))) console.log(line(p));
  if (out.length) console.log(`\nLeft out in this kit:\n${[...new Set(out.map(leftOut))].map((why) => `  ${out.filter((p) => leftOut(p) === why).map((p) => p.name).join(', ')}: ${why}`).join('\n')}`);
  console.log(`\n${found.length - out.length} of ${all.length}. How to use one: npm run pieces -- show <Name>. Watch it: npm run pieces -- see <Name>`);
};

if (process.argv[1] && path.resolve(process.argv[1]) === path.join(ROOT, 'tools', 'cli', 'pieces.mjs')) await main();
