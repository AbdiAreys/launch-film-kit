// npm run fonts -- <what> ...: chooses, downloads and locks a film's fonts. Nobody has to install or host a font.
import fs from 'node:fs';
import path from 'node:path';
import {letterFindings} from './check-rules.mjs';
import {ROOT, capture, cli, die, filmForAssets, filmIds, readJson, rel, which} from './lib.mjs';
import {looked} from './looked.mjs';
import {fromBrand, partners, rank, spread} from '../fonts/pick.mjs';
import {catalog, filmFontsDir, filmFontsFile, findFamily, getFont, ownFont, packageFile, parseChoice, readFilmFonts, sha} from '../fonts/store.mjs';

const {values: o, positionals} = cli(
  `
npm run fonts -- suggest <words...> [--job voice|worker|detail] [--brand out/<film>/capture/brand.json] [--count 8]
npm run fonts -- sheet <film> "voice=<font> worker=<font> detail=<font>" "voice=..." [--line "..."] [--small "..."] [--data "..."]
npm run fonts -- use <film> <name>=<font> [<name>=<font> ...] [--why "..."]
npm run fonts -- drop <film> <name>
npm run fonts -- stretch <film> "<everything these letters say>" [--font anybody] [--why "..."]
npm run fonts -- outlines <film> "<everything these letters say>" [--of voice]
npm run fonts -- fetch [film]
npm run fonts -- list [film]

suggest   Say what the product feels like, or where it comes from, in three to six words. Prints a shortlist of very different
          families with partners. --brand starts from the fonts on the product's own site (npm run capture -- look).
sheet     Sets the film's real words in up to six sets of fonts, side by side: out/<film>/fonts.jpg. Look at it, then choose.
          --line is the headline (repeat it for two lines), --small what the interface says, --data a time or a number.
          --ground, --ink and --accent take the film's colours. Fonts with names of your own get a frame to themselves;
          --say "hanoi=22:00 / Hanoi" gives one its words ( / starts a new line).
use       Downloads the fonts, puts them in public/<film>/fonts with their licences, and writes films/<film>/fonts.json.
          voice is what the film says. Most films need one or two fonts. Add any others under names of your own when the
          idea wants them (hanoi=phudu lagos=agbalumo). --why says what each has to do with the product.
          <font> is an id and, if you like, weights: overpass, overpass:400,600, literata:500,500i. Any family on
          fontsource.org works, and so does a .woff2 file you have a licence for: voice=./Brand.woff2 --family "Brand Sans"
stretch   Letters that take any room they are given, for src/engine/stretch.ts: writes films/<film>/letters.json from a free font
          with a width and a weight axis, and its licence. Only what is needed: give it every word the letters will say. Needs uv.
          When the font is not one of the film's own, --why says why the big letters are a different design.
outlines  Letters as shapes, for src/engine/letters.ts: a word that comes out of a mouth, is pulled along or turns into another word. Writes
          films/<film>/outlines.json from a font the film already uses (--of is its name in fonts.json). Needs uv.
fetch     Puts back font files that are missing, and checks every file is the one the film was made with.
`,
  {
    job: {type: 'string', default: 'voice'},
    brand: {type: 'string'},
    count: {type: 'string', default: '8'},
    line: {type: 'string', multiple: true},
    small: {type: 'string'},
    data: {type: 'string'},
    say: {type: 'string', multiple: true},
    ground: {type: 'string', default: '#F3F1EC'},
    ink: {type: 'string', default: '#15171A'},
    accent: {type: 'string'},
    out: {type: 'string'},
    why: {type: 'string'},
    family: {type: 'string'},
    font: {type: 'string', default: 'anybody'},
    of: {type: 'string', default: 'voice'},
  },
);
const [what, ...args] = positionals;
const theFilm = (id) => (id ? filmForAssets(id) : die('Say which film: put its name after the command.'));
const weights = (f) => f.files.map((x) => `${x.weight.replace(' ', '-')}${x.style === 'italic' ? 'i' : ''}`).join(' ');

const suggest = () => {
  const {families, like} = catalog();
  if (!['voice', 'worker', 'detail'].includes(o.job)) die('--job is voice, worker or detail.');
  if (o.brand) {
    if (!fs.existsSync(o.brand)) die(`${o.brand} is not there. Make it with: npm run capture -- look <address>`);
    const names = [...new Set((readJson(o.brand).fonts ?? []).map((f) => f.family))];
    console.log(names.length ? "The product's own fonts:" : 'That page names no fonts of its own.');
    for (const b of fromBrand(families, like, names)) {
      if (b.free) console.log(`  ${b.name}: free. Use it: ${b.free}`);
      else if (b.near) console.log(`  ${b.name}: not in the catalogue. If you have a licence, use your .woff2 file. The nearest free one is ${b.near}.`);
      else console.log(`  ${b.name}: not in the catalogue. Try its id from fontsource.org, or use your .woff2 file if you have a licence.`);
    }
    console.log('');
  }
  if (!args.length) return o.brand ? undefined : die('Say what the product feels like: npm run fonts -- suggest calm outdoors solid dry');
  const list = spread(rank(families, args, o.job), Number(o.count) || 8).filter((x) => x.points > 0);
  if (!list.length) die(`Nothing in the catalogue answers to "${args.join(' ')}". Try plainer words: warm, technical, heavy, elegant, old, playful.`);
  for (const {font, because} of list) {
    console.log(`${font.id}  (${font.kind})${font.common ? '  seen everywhere: needs a reason' : ''}\n  ${font.feel}`);
    if (because.length) console.log(`  for: ${because.join(', ')}`);
    if (o.job === 'voice') for (const p of partners(families, font)) console.log(`  with: voice=${font.id} worker=${p.worker.id}${p.detail ? ` detail=${p.detail.id}` : ''}`);
  }
  console.log('\nScores only shorten the list. Set the film\'s real words in three or four of these and look: npm run fonts -- sheet <film> "voice=..." "voice=..."');
};

const sheet = async () => {
  const [id, ...sets] = args;
  const film = theFilm(id);
  if (!sets.length || sets.length > 6) die('Give one to six sets of fonts, each in quotes: "voice=young-serif worker=overpass detail=overpass-mono"');
  const {drawSheet, parseSet} = await import('../fonts/sheet.mjs');
  const name = film[0].toUpperCase() + film.slice(1);
  const out = path.resolve(o.out ?? path.join(ROOT, 'out', film, 'fonts.jpg'));
  await drawSheet({
    sets: sets.map(parseSet),
    words: {name, lines: o.line ?? ['What the film', 'says out loud'], small: o.small ?? 'What the interface says, at the size it is read.', data: o.data ?? '10:30  412,890', cast: Object.fromEntries((o.say ?? []).map((s) => [s.slice(0, s.indexOf('=')), s.slice(s.indexOf('=') + 1)]))},
    ground: o.ground,
    ink: o.ink,
    accent: o.accent ?? o.ink,
    out,
  });
  looked('fonts', sets);
  console.log(`${rel(out)}: ${sets.length} set${sets.length === 1 ? '' : 's'}. Look at it at full size, then: npm run fonts -- use ${film} <your choice>`);
};

const lettersFile = (film) => path.join(ROOT, 'films', film, 'letters.json');
const readLetters = (film) => (fs.existsSync(lettersFile(film)) ? readJson(lettersFile(film)) : null);
const lettersNote = (film) => letterFindings({film, letters: readLetters(film), fonts: readFilmFonts(film)?.fonts}).forEach((x) => console.log(`Note: ${x.msg}`));

const save = (film, fonts) => fs.writeFileSync(filmFontsFile(film), `${JSON.stringify({fonts}, null, 2)}\n`);
const tidy = (film, fonts) => {
  const dir = filmFontsDir(film);
  if (!fs.existsSync(dir)) return;
  const keep = new Set(Object.values(fonts).flatMap((f) => [...f.files.map((x) => x.file), ...(f.id ? [`${f.id}-LICENSE.txt`] : [])]));
  // the stretch letters are drawn from a font that is not in fonts.json; letters.json says which
  const letters = readLetters(film);
  if (letters) keep.add(`${letters.from ?? 'anybody'}-LICENSE.txt`);
  for (const name of fs.readdirSync(dir)) if (!keep.has(name)) fs.rmSync(path.join(dir, name));
};

const use = async () => {
  const [id, ...choices] = args;
  const film = theFilm(id);
  if (!choices.length) die('Say which fonts: voice=young-serif worker=overpass:400,600');
  const fonts = readFilmFonts(film)?.fonts ?? {};
  const dir = filmFontsDir(film);
  for (const c of choices) {
    const i = c.indexOf('=');
    const name = c.slice(0, i);
    const pick = c.slice(i + 1);
    if (i < 1 || !/^[a-z][a-zA-Z0-9]*$/.test(name)) die(`"${c}" needs a name in front, in letters and digits: voice=${c.replace(/^.*=/, '')}`);
    const file = /\.woff2$/i.test(pick);
    if (file && !fs.existsSync(pick)) die(`There is no file ${pick}.`);
    if (file && !o.family) die('Give the font its name: --family "Brand Sans"');
    const {font, files} = file ? ownFont({file: pick, family: o.family}) : await getFont(parseChoice(pick));
    const why = o.why ?? (fonts[name]?.family === font.family ? fonts[name].why : undefined);
    fonts[name] = {...(why ? {why} : {}), ...font};
    fs.mkdirSync(dir, {recursive: true});
    for (const f of files) fs.writeFileSync(path.join(dir, f.name), f.buf);
    console.log(`${name}: ${font.family}, ${weights(font)} (${Math.round(files.reduce((a, f) => a + f.buf.length, 0) / 1024)} KB)`);
  }
  save(film, fonts);
  tidy(film, fonts);
  const bare = Object.keys(fonts).filter((n) => !fonts[n].why);
  if (bare.length) console.log(`No reason written for ${bare.join(', ')}. Run use again with --why "what this font has to do with the product".`);
  lettersNote(film);
};

const drop = () => {
  const film = theFilm(args[0]);
  const fonts = readFilmFonts(film)?.fonts ?? {};
  if (!fonts[args[1]]) die(`films/${film}/fonts.json has no font called "${args[1] ?? ''}". It has: ${Object.keys(fonts).join(', ') || 'none'}.`);
  delete fonts[args[1]];
  save(film, fonts);
  tidy(film, fonts);
  console.log(`${args[1]} is gone from ${film}.`);
};

/** The fonts of the catalogue that go from narrow to wide, widest range first: the ones `stretch` can draw. */
const wide = () => catalog().families.filter((x) => x.width && x.width[1] / x.width[0] >= 1.6).sort((a, b) => b.width[1] / b.width[0] - a.width[1] / a.width[0]).map((x) => x.id).join(', ');

const stretch = async () => {
  const [id, ...words] = args;
  const film = theFilm(id);
  const text = words.join(' ');
  if (!text) die('Say which letters: npm run fonts -- stretch <film> "Say it LOUD."');
  const uv = which('uv');
  if (!uv) die('uv is needed for this. Install it from https://docs.astral.sh/uv/ and run this again.');
  const f = await findFamily(o.font);
  const from = {pkg: f.package, version: f.version};
  let buf = null;
  for (const part of ['standard', 'wdth', 'full']) buf ??= await packageFile({...from, file: `files/${o.font}-latin-${part}-normal.woff2`}).catch(() => null);
  if (!buf) die(`${f.family} has no file with a width axis. Good ones: ${wide()}.`);
  const work = path.join(ROOT, 'out', film, 'fonts');
  fs.mkdirSync(work, {recursive: true});
  const src = path.join(work, `${o.font}-stretch.woff2`);
  fs.writeFileSync(src, buf);
  const out = lettersFile(film);
  const old = readLetters(film);
  const why = o.why ?? (old?.from === o.font ? old.why : undefined);
  const r = capture(uv, ['run', '--quiet', '--no-project', '--with', 'fonttools', '--with', 'brotli', 'python', '-B', path.join(ROOT, 'tools', 'fonts', 'stretch.py'), src, text, out], {cwd: ROOT});
  if (!r.ok) die((r.err || r.out || '').trim().split(/\r?\n/).pop());
  fs.writeFileSync(out, JSON.stringify({from: o.font, family: f.family, ...(why ? {why} : {}), ...readJson(out)}));
  const dir = filmFontsDir(film);
  fs.mkdirSync(dir, {recursive: true});
  fs.writeFileSync(path.join(dir, `${o.font}-LICENSE.txt`), await packageFile({...from, file: 'LICENSE'}));
  console.log(`${rel(out)}: ${f.family}, ${r.out.trim()}. How to use it: docs/parts.md. Add ${f.family} (${f.license}) to films/${film}/credits.md, under "Everything else".`);
  lettersNote(film);
};

const outlines = () => {
  const [id, ...words] = args;
  const film = theFilm(id);
  const text = words.join(' ');
  if (!text) die('Say which letters: npm run fonts -- outlines <film> "Oui Sim Yes"');
  const font = readFilmFonts(film)?.fonts?.[o.of];
  if (!font) die(`films/${film}/fonts.json has no font called "${o.of}". Choose it first: npm run fonts -- use ${film} ${o.of}=<font>`);
  const uv = which('uv');
  if (!uv) die('uv is needed for this. Install it from https://docs.astral.sh/uv/ and run this again.');
  const out = path.join(ROOT, 'films', film, 'outlines.json');
  const r = capture(uv, ['run', '--quiet', '--no-project', '--with', 'fonttools', '--with', 'brotli', 'python', '-B', path.join(ROOT, 'tools', 'fonts', 'outlines.py'), out, text, ...font.files.map((f) => path.join(filmFontsDir(film), f.file))], {cwd: ROOT});
  if (!r.ok) die((r.err || r.out || '').trim().split(/\r?\n/).pop());
  const list = path.join(ROOT, 'films', film, 'fonts.json');
  const all = readJson(list);
  all.fonts[o.of].drawn = 'outlines.json';
  fs.writeFileSync(list, `${JSON.stringify(all, null, 2)}\n`);
  console.log(`${rel(out)}: ${font.family}, ${r.out.trim()}. How to use it: src/engine/letters.ts.`);
};

const fetchAll = async () => {
  const films = args[0] ? [theFilm(args[0])] : filmIds().filter((f) => readFilmFonts(f));
  for (const film of films) {
    const fonts = readFilmFonts(film)?.fonts;
    if (!fonts) die(`films/${film}/fonts.json is missing. Choose fonts with: npm run fonts -- use ${film} voice=<font>`);
    let back = 0;
    for (const f of Object.values(fonts)) {
      for (const x of f.files) {
        const p = path.join(filmFontsDir(film), x.file);
        if (fs.existsSync(p) && sha(fs.readFileSync(p)) === x.sha256) continue;
        if (!f.package) die(`public/${film}/fonts/${x.file} is missing or changed, and it is your own font, so it cannot be downloaded. Put the file back.`);
        const buf = await packageFile({pkg: f.package, version: f.version, file: `files/${x.file}`, want: x.sha256});
        fs.mkdirSync(path.dirname(p), {recursive: true});
        fs.writeFileSync(p, buf);
        back++;
      }
    }
    console.log(`${film}: ${back ? `${back} file${back === 1 ? '' : 's'} put back` : 'every font file is there and is the right one'}.`);
  }
};

const list = () => {
  if (!args[0]) {
    const {families} = catalog();
    for (const kind of [...new Set(families.map((f) => f.kind))]) console.log(`${kind}: ${families.filter((f) => f.kind === kind).map((f) => f.id).join(', ')}`);
    return;
  }
  const film = theFilm(args[0]);
  for (const [name, f] of Object.entries(readFilmFonts(film)?.fonts ?? {})) console.log(`${name}: ${f.family} (${f.kind}), ${weights(f)}\n  ${f.why ?? 'no reason written'}`);
};

const run = {suggest, sheet, use, drop, stretch, outlines, fetch: fetchAll, list}[what];
if (!run) die(`Say what to do: suggest, sheet, use, drop, stretch, outlines, fetch or list. Run it with --help to see each one.`);
try {
  await run();
} catch (e) {
  die(e.message);
}
