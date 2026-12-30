// npm run photos -- search|art|sheet|get|shoot|look|place|inks|cut|bw|outline|credits ...: one entry over tools/photos/*.py, run through `uv` so there is
// no Python to set up. Raw downloads and cut-outs live in photos/raw/ (never committed); finished photos go to
// public/<film>/photos/. No faces: a search for people is refused, and so is a photo that shows a face.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {creditsPage} from '../photos/credits.mjs';
import {NO_FACES, drawn, facesIn, personWord} from '../photos/faces.mjs';
import {hexes} from '../photos/colour.mjs';
import {layOf} from '../photos/place.mjs';
import {brief, studios} from '../photos/shoot.mjs';
import {looked} from './looked.mjs';
import {ROOT, capture, cli, die, filmForAssets, readJson, rel, run, which} from './lib.mjs';

const USAGE = `
npm run photos -- <command> ...

  search <slug> <query...> [--orientation landscape|portrait|squarish]   search Unsplash, keep the results as <slug>
  art <slug> <query...>                                                   old plates, prints, charts and diagrams that are public
                                                                          domain or CC0, from Wikimedia Commons, the Met, the Art
                                                                          Institute of Chicago, the Cleveland Museum of Art and the
                                                                          Wellcome Collection, the strong ones first. No key. Then sheet and get, as with search
                                                                          (docs/pictures/plates.md)
  kinds <words...>                                                        drawers of one kind on Wikimedia Commons (its categories),
                                                                          with how much is in each: "hand shadows", "volvelles"
  kind <slug> <category>                                                  what is in one of them, the strong ones first
  sheet <slug> [columns] [start]                                          a contact sheet of the results, to look at
  get <slug> <index> <name>                                               download result <index> (with Unsplash's required
                                                                          download ping) to photos/raw/<name>_<id>.jpg and
                                                                          save the photographer's details beside it
  shoot <name> "<what the picture shows>"                                 one photograph from an image model, about a minute, to
        [--like <name|file>[,<name|file>]] [--ar 16:9]                    photos/raw/. --like shows the model earlier pictures, so
        [--with antigravity|codex]                                        the same thing comes back in the same light. How to ask
                                                                          for one: docs/act-film.md. It uses the Antigravity or
                                                                          Codex program on this computer and its own plan. When
                                                                          you can make pictures yourself, do that, and save them
                                                                          as photos/raw/<name>_own.jpg
  crop <name|file> x0,y0,x1,y1 <new name>                                 one part of a large picture as a picture of its own,
                                                                          at full size: a hand out of a sheet of studies. The
                                                                          numbers are shares, read off look. It keeps the credit
  cut <name|file...> [--ellipse cx,cy,rx,ry[,turn]]                       remove the background (rembg, birefnet-general)
                                                                          -> photos/raw/<name>-cut.png, and one sheet of them
                                                                          all on cream, black and red: look at the edges.
                                                                          The first use downloads a model of about 1 GB.
                                                                          --ellipse cuts a round thing by its shape, no
                                                                          model: a plate, a cup from above (0.5,0.5,0.3,0.4
                                                                          are shares of the width and the height)
  bw <name|file>[,<name|file>] [film] [--keep-colour]                     the finished photo -> public/<film>/photos/<name>.webp
                                                                          (black and white, alpha); --keep-colour leaves the
                                                                          colours alone: a cut-out stays a .webp with alpha,
                                                                          a whole photo becomes a plain .jpg. When <name> has
                                                                          a cut-out, that is the one used. Several names with
                                                                          commas are states of one picture: they are cropped
                                                                          alike and still lie exactly on each other
  look <name|file>                                                        the picture with a grid over it, to read the centre
                                                                          and the radius of its shape from
  place <film> <name|file> cx,cy,r [--at x,y,r]                           lays the picture so that its own shape stands where
                                                                          the film's shape stands: a 1920x1080 frame in
                                                                          public/<film>/photos/. cx, cy, r are shares, read
                                                                          off the grid (r: of the width). --at is the place in
                                                                          the frame, in pixels. It is kept in
                                                                          films/<film>/shape.json, and a new one lays every
                                                                          picture again (docs/pictures/taste.md)
  inks <film>                                                             the film's pictures beside each other, and the
                                                                          colours that are in them -> out/<film>/inks.jpg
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
const {values: o, positionals} = cli(USAGE, {orientation: {type: 'string', default: 'any'}, at: {type: 'string'}, 'keep-colour': {type: 'boolean'}, object: {type: 'boolean'}, ellipse: {type: 'string'}, like: {type: 'string'}, ar: {type: 'string', default: '16:9'}, with: {type: 'string'}});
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
const baseName = (file) => path.basename(file).replace(/\.[^.]+$/, '').replace(/-cut$/, '').replace(/_(?:[A-Za-z0-9_-]{11}|shot|own)$/, '');

/** A photograph with a face in it is not used; one that was drawn before photography is. */
const refuseFaces = (input, name) => {
  const side = fs.readdirSync(RAW).find((f) => f.startsWith(`${name}_`) && f.endsWith('.jpg.json'));
  if (!(side && drawn(readJson(path.join(RAW, side)))) && facesIn([input]).hits.length) die(`${name} shows a face. ${NO_FACES}`);
};
const three = (text, what) => {
  const n = String(text ?? '').split(',').map(Number);
  return n.length === 3 && n.every(Number.isFinite) ? n : die(`${what} is three numbers with commas between them, not "${text ?? ''}".`);
};
const place = (...a) => ['run', '--quiet', '--with', 'pillow', 'python', path.join(py, 'place.py'), ...a];

if (cmd === 'search') {
  needKey();
  if (args.length < 2) die('Say what to search for: photos search <slug> <query...>');
  const who = personWord(args.slice(1).join(' '));
  if (who) die(`"${who}" asks for a person. ${NO_FACES}`);
  uv(SEE, 'unsplash.py', ['search', args[0], o.orientation, ...args.slice(1)]);
} else if (cmd === 'art') {
  if (args.length < 2) die('Say what to look for: photos art <slug> <query...>');
  uv(SEE, 'plates.py', ['search', ...args]);
} else if (cmd === 'kinds') {
  if (!args[0]) die('Say what kind of thing: photos kinds <words...>');
  uv(SEE, 'plates.py', ['kinds', ...args]);
} else if (cmd === 'kind') {
  if (args.length < 2) die('Say which category: photos kind <slug> <category>');
  uv(SEE, 'plates.py', ['kind', ...args]);
} else if (cmd === 'sheet') {
  if (!args[0]) die('Say which search: photos sheet <slug>');
  uv(SEE, 'unsplash.py', ['sheet', ...args]);
  looked('pictures', args[0]);
} else if (cmd === 'get') {
  if (args.length < 3) die('photos get <slug> <index> <name>');
  const found = path.join(RAW, `search_${args[0]}.json`);
  if (!fs.existsSync(found)) die(`There is no search called ${args[0]}. Run: npm run photos -- search ${args[0]} <query...>, or art for old plates`);
  const old = readJson(found)[Number(args[1])]?.source; // only plates.py writes a source
  if (!old) needKey();
  uv(SEE, old ? 'plates.py' : 'unsplash.py', ['get', ...args.slice(0, 3)]);
} else if (cmd === 'cut') {
  const pairs = (args.length ? args : [undefined]).map((a) => findInput(a, 'raw')).map((input) => [input, path.join(RAW, `${baseName(input)}-cut.png`)]);
  if (o.ellipse) for (const [input, out] of pairs) uv(['pillow'], 'shape.py', [input, out, o.ellipse]);
  // rembg stands on numba, which wants Python 3.12 or older and a numpy that still has row_stack; uv fetches both. The model downloads on first use.
  else uv(['rembg[cpu]', 'pillow', 'numpy<2.5'], 'cutout.py', ['birefnet-general', ...pairs.flat()], '3.12');
  const sheet = path.join(RAW, 'look_cuts.jpg');
  if (run('uv', place('grounds', sheet, ...pairs.map(([, out]) => out))) !== 0) process.exit(1);
  console.log(`${pairs.map(([, out]) => rel(out)).join(', ')}. Look at ${rel(sheet)}: the edges on light, on black and on a strong colour. A drawing in outline comes out with holes, so cut that one along its line (docs/06-photos.md).`);
} else if (cmd === 'crop') {
  needUv();
  const input = findInput(args[0], 'raw');
  const part = String(args[1] ?? '').split(',').map(Number);
  if (part.length !== 4 || !part.every((n) => n >= 0 && n <= 1) || part[0] >= part[2] || part[1] >= part[3]) die(`The part is four shares, left, top, right and bottom, for example 0.05,0.26,0.66,0.9, not "${args[1] ?? ''}". Read them off: npm run photos -- look ${args[0]}`);
  if (!/^[a-z0-9][a-z0-9-]*$/i.test(args[2] ?? '')) die('Give the part a name of its own: photos crop <name> x0,y0,x1,y1 <new name>');
  // the same number at the end as the picture it comes from, and the same details beside it, so that credits finds who made it
  const out = path.join(RAW, `${args[2]}_${path.basename(input).match(/_([A-Za-z0-9_-]{11})\.[^.]+$/)?.[1] ?? 'croppedpart'}.jpg`);
  const cropped = capture('uv', place('crop', input, out, part.join(',')));
  if (!cropped.ok) die(cropped.err.trim() || 'The part could not be cropped.');
  if (fs.existsSync(`${input}.json`)) fs.copyFileSync(`${input}.json`, `${out}.json`);
  const [w, h] = cropped.out.trim().split(' ').map(Number);
  console.log(`${rel(out)}: ${w}x${h}.${Math.max(w, h) < 1000 ? ' That is small: it can only stand small in the frame, or you need a larger scan.' : ''} Now cut, bw or place ${args[2]} like any other picture.`);
} else if (cmd === 'bw') {
  const inputs = (args[0] ?? '').split(',').map((a) => findInput(a, 'any'));
  const film = filmForAssets(args[1]);
  if (inputs.length > 1 && inputs.some((i) => !/\.(png|webp)$/i.test(i))) die('Several states of one picture are cut out first: npm run photos -- cut <name>, for each of them.');
  for (const input of inputs) {
    const name = baseName(input);
    refuseFaces(input, name);
    const out = path.join(ROOT, 'public', film, 'photos', `${name}.${o['keep-colour'] && !/\.(png|webp)$/i.test(input) ? 'jpg' : 'webp'}`);
    const others = inputs.filter((i) => i !== input);
    uv(['pillow', 'numpy'], 'finish.py', [input, out, ...(o['keep-colour'] ? ['--keep-colour'] : []), ...(others.length ? ['--with', ...others] : [])]);
    console.log(`${rel(out)}. Next: npm run photos -- credits ${film}`);
  }
} else if (cmd === 'look') {
  const input = findInput(args[0], 'any');
  const out = path.join(RAW, `look_${baseName(input)}.jpg`);
  if (run('uv', place('look', input, out)) !== 0) process.exit(1);
  console.log(`${rel(out)}: read the centre and the radius of the shape off the grid, as shares. Then: npm run photos -- place <film> ${args[0]} cx,cy,r`);
} else if (cmd === 'place') {
  needUv();
  const film = filmForAssets(args[0]);
  const input = findInput(args[1], 'raw');
  const name = baseName(input);
  refuseFaces(input, name);
  const file = path.join(ROOT, 'films', film, 'shape.json');
  const kept = fs.existsSync(file) ? readJson(file) : {at: null, pictures: {}};
  const at = o.at ? three(o.at, '--at') : kept.at ?? die('Say where the shape stands in this film, once: --at x,y,r in pixels of a 1920x1080 frame, for example --at 960,540,420.');
  const moved = kept.at && String(at) !== String(kept.at);
  const pictures = {...kept.pictures, [name]: {from: rel(input), shape: three(args[2], 'The shape')}};
  const dir = path.join(ROOT, 'public', film, 'photos');
  fs.mkdirSync(dir, {recursive: true});
  const todo = Object.entries(pictures).filter(([n]) => moved || n === name).map(([n, p]) => {
    const from = path.resolve(ROOT, p.from);
    if (!fs.existsSync(from)) die(`The scan of ${n} is gone from photos/raw/, so it cannot be laid again. Get it once more.`);
    const [w, h] = capture('uv', place('size', from)).out.trim().split(' ').map(Number);
    const {box, problem, scale} = layOf({w, h}, p.shape, at);
    if (problem) die(`${n}: ${problem}`);
    return {n, from, box, scale};
  });
  for (const {n, from, box, scale} of todo) {
    if (run('uv', place('place', from, path.join(dir, `${n}.jpg`), box.join(','))) !== 0) process.exit(1);
    console.log(`${rel(path.join(dir, `${n}.jpg`))}${scale > 1.35 ? `: the scan is small, and drawn ${scale.toFixed(1)} times its size. Look at it at full size` : ''}`);
  }
  if (fs.existsSync(path.dirname(file))) fs.writeFileSync(file, `${JSON.stringify({about: 'Where the one shape of this film stands (x, y, radius in the frame), and where it is in each scan. Written by npm run photos -- place.', at, pictures}, null, 1)}\n`);
  console.log(`Next: npm run photos -- inks ${film}, and look at them beside each other. The shape may not move by a pixel.`);
} else if (cmd === 'inks') {
  needUv();
  const film = filmForAssets(args[0]);
  const dir = path.join(ROOT, 'public', film, 'photos');
  const all = (fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
  // the starter film's pictures are not this film's, and their colours would get into it
  const starter = fs.readdirSync(path.join(ROOT, 'assets', 'photos', 'starter'));
  const yours = all.filter((f) => !starter.includes(f));
  const files = (yours.length ? yours : all).map((f) => path.join(dir, f));
  if (yours.length && yours.length < all.length) console.log(`Left out, because they belong to the starter film: ${all.filter((f) => starter.includes(f)).join(', ')}. Delete them when nothing shows them any more.`);
  if (!files.length) die(`public/${film}/photos/ is empty. The colours come out of the pictures, so the pictures come first (docs/pictures/taste.md).`);
  const out = path.join(ROOT, 'out', film, 'inks.jpg');
  fs.mkdirSync(path.dirname(out), {recursive: true});
  const read = capture('uv', place('inks', out, ...files));
  if (!read.ok) die(read.err.trim() || 'The colours could not be read.');
  console.log(read.out.trim());
  const pictures = Object.fromEntries(read.out.split('\n').map((l) => [l.split(':')[0].trim(), hexes(l)]).filter(([, c]) => c.length));
  if (fs.existsSync(path.join(ROOT, 'films', film))) fs.writeFileSync(path.join(ROOT, 'films', film, 'inks.json'), `${JSON.stringify({about: 'The colours that are in this film\'s pictures. npm run check holds theme.ts against them. Written by npm run photos -- inks.', pictures}, null, 1)}\n`);
  console.log(`${rel(out)}: take two or three of these for the whole film, and none from anywhere else but the brand.`);
} else if (cmd === 'outline') {
  const film = filmForAssets(args[0]);
  if (!args[1]) die('Say which photo: photos outline <film> <photo>');
  const own = ['webp', 'png'].map((e) => path.join(ROOT, 'public', film, 'photos', `${args[1]}.${e}`)).find((p) => fs.existsSync(p));
  const input = own ?? findInput(args[1], 'cut');
  const out = path.join(ROOT, 'films', film, `${baseName(input)}.outline.json`);
  uv(['opencv-python-headless', 'numpy'], 'outline.py', [input, out, ...(args[2] ? [args[2]] : [])]);
} else if (cmd === 'shoot') {
  const [name, prompt] = args;
  if (!/^[a-z][\w-]*$/i.test(name ?? '') || !prompt) die('Say what it is called and what it shows: npm run photos -- shoot hero "A green chameleon, its mouth wide open, ..."');
  const like = (o.like ?? '').split(',').filter(Boolean).map((f) => path.resolve(findInput(f, 'raw')));
  const found = Object.entries(studios).filter(([n]) => !o.with || n === o.with).map(([n, s]) => ({n, ...s, at: which(s.program)})).find((s) => s.at);
  if (!found) die('There is no image model on this computer that this command knows (Antigravity, Codex). Make the picture with a tool of your own, or ask the person to, and save it as photos/raw/' + name + '_own.jpg. Or take a free photograph: npm run photos -- search.');
  const id = `${name.replace(/-/g, '_')}_${Date.now().toString(36)}`;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shoot-'));
  console.log(`Asking ${found.n} for one picture. It takes a minute or two.`);
  const {file, said} = found.run({at: found.at, text: brief({prompt, ar: o.ar, like, id}), like, dir, since: Date.now() - 1000, id});
  if (!file) die(`No picture came back from ${found.n}: ${said.trim().slice(-500) || 'it said nothing'}`);
  fs.mkdirSync(RAW, {recursive: true});
  const out = path.join(RAW, `${name}_shot.jpg`);
  if (/\.jpe?g$/i.test(file)) fs.copyFileSync(file, out);
  else if (!capture('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-i', file, '-q:v', '2', out]).ok) die(`${file} could not be turned into a jpg.`);
  fs.writeFileSync(`${out}.json`, `${JSON.stringify({source: 'Made for this film with an image model', license: 'own', photographer: `made for this film with ${found.n}`, prompt, ...(like.length ? {like: like.map((f) => path.basename(f))} : {})}, null, 1)}\n`);
  console.log(`${rel(out)}. Look at it at full size: is it worth looking at with no words on it?`);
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
