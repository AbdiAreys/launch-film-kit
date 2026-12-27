// npm run photos -- search|art|sheet|get|cut|bw|outline|credits ...: one entry over tools/photos/*.py, run through `uv` so there is
// no Python to set up. Raw downloads and cut-outs live in photos/raw/ (never committed); finished photos go to
// public/<film>/photos/. No faces: a search for people is refused, and so is a photo that shows a face.
import fs from 'node:fs';
import path from 'node:path';
import {creditsPage} from '../photos/credits.mjs';
import {NO_FACES, drawn, facesIn, personWord} from '../photos/faces.mjs';
import {ROOT, cli, die, filmForAssets, readJson, rel, run, which} from './lib.mjs';

const USAGE = `
npm run photos -- <command> ...

  search <slug> <query...> [--orientation landscape|portrait|squarish]   search Unsplash, keep the results as <slug>
  art <slug> <query...>                                                   old plates, prints, charts and diagrams that are public
                                                                          domain or CC0, from Wikimedia Commons and the Cleveland
                                                                          Museum of Art. No key. Then sheet and get, as with
                                                                          search (docs/plates.md)
  sheet <slug> [columns] [start]                                          a contact sheet of the results, to look at
  get <slug> <index> <name>                                               download result <index> (with Unsplash's required
                                                                          download ping) to photos/raw/<name>_<id>.jpg and
                                                                          save the photographer's details beside it
  cut <name|file> [--ellipse cx,cy,rx,ry[,turn]]                          remove the background (rembg, birefnet-general)
                                                                          -> photos/raw/<name>-cut.png.
                                                                          The first use downloads a model of about 1 GB.
                                                                          --ellipse cuts a round thing by its shape, no
                                                                          model: a plate, a cup from above (0.5,0.5,0.3,0.4
                                                                          are shares of the width and the height)
  bw <name|file> [film] [--keep-colour]                                   the finished photo -> public/<film>/photos/<name>.webp
                                                                          (black and white, alpha); --keep-colour leaves the
                                                                          colours alone: a cut-out stays a .webp with alpha,
                                                                          a whole photo becomes a plain .jpg. When <name> has
                                                                          a cut-out, that is the one used
  outline <film> <photo|file> [points]                                    the outline of a cut-out as points, for a drawing or a
                                                                          letter that turns into the thing in the picture
                                                                          -> films/<film>/<photo>.outline.json (docs/parts.md)
  credits [film]                                                          write public/<film>/photos/credits.json from the
                                                                          photographers' details saved by get, and
                                                                          films/<film>/credits.md, to post with the film

Needs uv (https://docs.astral.sh/uv/) and, for search and its get, UNSPLASH_ACCESS_KEY (50 requests an hour on a free key).
No faces: a search for people is refused, a result with a face is a blank on the sheet, and get and bw refuse it. The licence of
a stock photo covers the picture, not the person in it. A face that was drawn before photography existed is allowed.
Look at every photo at full size before using it: logos and text must not be in it.
`;
const {values: o, positionals} = cli(USAGE, {orientation: {type: 'string', default: 'any'}, 'keep-colour': {type: 'boolean'}, object: {type: 'boolean'}, ellipse: {type: 'string'}});
const [cmd, ...args] = positionals;
if (!cmd) {
  console.log(USAGE.trim());
  process.exit(1);
}
const RAW = process.env.LF_RAW_DIR || path.join(ROOT, 'photos', 'raw');
fs.mkdirSync(RAW, {recursive: true});
const py = path.join(ROOT, 'tools', 'photos');
const needUv = () => which('uv') || die('uv is needed for the photo tools. Install it from https://docs.astral.sh/uv/ and run this again.');
const uv = (withs, script, scriptArgs, python) => {
  needUv();
  const flags = ['run', '--quiet', ...(python ? ['--python', python] : []), ...withs.flatMap((w) => ['--with', w])];
  const code = run('uv', [...flags, 'python', path.join(py, script), ...scriptArgs], {cwd: ROOT, env: {...process.env, LF_RAW_DIR: RAW}});
  if (code !== 0) process.exit(code);
};
/** What unsplash.py needs: it looks for faces too. */
const SEE = ['pillow', 'opencv-python-headless', 'numpy'];
const needKey = () => {
  if (!process.env.UNSPLASH_ACCESS_KEY && process.platform !== 'win32') die('UNSPLASH_ACCESS_KEY is not set. Get a free key at https://unsplash.com/developers, or download photos by hand into photos/raw/.');
};

/** `name` (the newest raw download or cut-out called that) or a path to a file. */
const findInput = (arg, kind) => {
  if (!arg) return die(`Say which photo: photos ${cmd} <name|file>.`);
  if (fs.existsSync(arg)) return path.resolve(arg);
  const names = fs.readdirSync(RAW).filter((f) => (kind === 'cut' ? f === `${arg}-cut.png` : f.startsWith(`${arg}_`) && /\.jpe?g$/i.test(f)));
  if (kind === 'any' && (!names.length || fs.existsSync(path.join(RAW, `${arg}-cut.png`)))) return findInput(`${arg}`, 'cut');
  if (!names.length) return die(kind === 'cut' ? `There is no ${arg}-cut.png in photos/raw/. Run: npm run photos -- cut ${arg}` : `There is no download called ${arg} in photos/raw/. Run: npm run photos -- get <slug> <index> ${arg}`);
  return path.join(RAW, names.map((n) => [n, fs.statSync(path.join(RAW, n)).mtimeMs]).sort((a, b) => b[1] - a[1])[0][0]);
};
const baseName = (file) => path.basename(file).replace(/\.[^.]+$/, '').replace(/-cut$/, '').replace(/_[A-Za-z0-9_-]{11}$/, '');

if (cmd === 'search') {
  needKey();
  if (args.length < 2) die('Say what to search for: photos search <slug> <query...>');
  const who = personWord(args.slice(1).join(' '));
  if (who) die(`"${who}" asks for a person. ${NO_FACES}`);
  uv(SEE, 'unsplash.py', ['search', args[0], o.orientation, ...args.slice(1)]);
} else if (cmd === 'art') {
  if (args.length < 2) die('Say what to look for: photos art <slug> <query...>');
  uv(SEE, 'plates.py', ['search', ...args]);
} else if (cmd === 'sheet') {
  if (!args[0]) die('Say which search: photos sheet <slug>');
  uv(SEE, 'unsplash.py', ['sheet', ...args]);
} else if (cmd === 'get') {
  if (args.length < 3) die('photos get <slug> <index> <name>');
  const found = path.join(RAW, `search_${args[0]}.json`);
  if (!fs.existsSync(found)) die(`There is no search called ${args[0]}. Run: npm run photos -- search ${args[0]} <query...>, or art for old plates`);
  const old = readJson(found)[Number(args[1])]?.source; // only plates.py writes a source
  if (!old) needKey();
  uv(SEE, old ? 'plates.py' : 'unsplash.py', ['get', ...args.slice(0, 3)]);
} else if (cmd === 'cut') {
  const input = findInput(args[0], 'raw');
  const out = path.join(RAW, `${baseName(input)}-cut.png`);
  if (o.ellipse) uv(['pillow'], 'shape.py', [input, out, o.ellipse]);
  // rembg wants Python 3.12 or older for its numba dependency; uv fetches it if needed. The model downloads on first use.
  else uv(['rembg[cpu]', 'pillow', 'numpy'], 'cutout.py', ['birefnet-general', input, out], '3.12');
  console.log(`cut-out: ${rel(out)}. Look at its edges on your dark and light grounds before using it.`);
} else if (cmd === 'bw') {
  const input = findInput(args[0], 'any');
  const film = filmForAssets(args[1]);
  const name = baseName(input);
  const side = fs.readdirSync(RAW).find((f) => f.startsWith(`${name}_`) && f.endsWith('.jpg.json'));
  if (!(side && drawn(readJson(path.join(RAW, side)))) && facesIn([input]).hits.length) die(`${name} shows a face. ${NO_FACES}`);
  const out = path.join(ROOT, 'public', film, 'photos', `${name}.${o['keep-colour'] && !/\.(png|webp)$/i.test(input) ? 'jpg' : 'webp'}`);
  uv(['pillow', 'numpy'], 'finish.py', [input, out, ...(o['keep-colour'] ? ['--keep-colour'] : [])]);
  console.log(`${rel(out)}. Next: npm run photos -- credits ${film}`);
} else if (cmd === 'outline') {
  const film = filmForAssets(args[0]);
  if (!args[1]) die('Say which photo: photos outline <film> <photo>');
  const own = ['webp', 'png'].map((e) => path.join(ROOT, 'public', film, 'photos', `${args[1]}.${e}`)).find((p) => fs.existsSync(p));
  const input = own ?? findInput(args[1], 'cut');
  const out = path.join(ROOT, 'films', film, `${baseName(input)}.outline.json`);
  uv(['opencv-python-headless', 'numpy'], 'outline.py', [input, out, ...(args[2] ? [args[2]] : [])]);
} else if (cmd === 'credits') {
  const film = filmForAssets(args[0]);
  const dir = path.join(ROOT, 'public', film, 'photos');
  const file = path.join(dir, 'credits.json');
  const old = fs.existsSync(file) ? readJson(file).photos ?? {} : {};
  const sidecars = fs.existsSync(RAW) ? fs.readdirSync(RAW).filter((f) => f.endsWith('.jpg.json')) : [];
  const photos = {};
  const missing = [];
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []) {
    const m = f.match(/^(.+)\.(jpe?g|png|webp)$/i);
    if (!m) continue;
    const side = sidecars.find((s) => s.startsWith(`${m[1]}_`));
    if (side) {
      const j = readJson(path.join(RAW, side));
      photos[m[1]] = j.source
        ? {file: f, source: j.source, license: j.license, year: j.year, photographer: j.photographer, photo_url: j.photo_url}
        : {file: f, source: 'Unsplash', photographer: j.photographer, photographer_url: j.photographer_url, photo_url: j.photo_url, unsplash_id: j.id};
    } else if (old[m[1]]?.photographer) photos[m[1]] = {...old[m[1]], file: f};
    else missing.push(m[1]);
  }
  // a photo that is only inside a render has no file here: its entry says so in words, and stays
  for (const [n, p] of Object.entries(old)) if (!photos[n] && p.photographer && !/\.(jpe?g|png|webp)$/i.test(p.file ?? '')) photos[n] = p;
  fs.mkdirSync(dir, {recursive: true});
  fs.writeFileSync(file, JSON.stringify({film, note: 'Written by npm run photos -- credits. Unsplash asks for the photographer and a link to the photo to be credited.', photos}, null, 2) + '\n');
  console.log(`${rel(file)}: ${Object.keys(photos).length} credited`);
  if (fs.existsSync(path.join(ROOT, 'films', film))) {
    const page = path.join(ROOT, 'films', film, 'credits.md');
    const fonts = path.join(ROOT, 'films', film, 'fonts.json');
    fs.writeFileSync(page, creditsPage({film, photos, fonts: fs.existsSync(fonts) ? readJson(fonts).fonts : {}, old: fs.existsSync(page) ? fs.readFileSync(page, 'utf8') : ''}));
    console.log(`${rel(page)}: the same, with the fonts, to post with the film`);
  }
  if (missing.length) console.log(`No photographer details for: ${missing.join(', ')}. Photos that did not come from get need an entry written into that file by hand (photographer, photo_url).`);
} else die(`Unknown command "${cmd}". Run: npm run photos -- --help`);
