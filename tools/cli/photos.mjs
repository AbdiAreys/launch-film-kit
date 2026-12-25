// npm run photos -- search|sheet|get|cut|bw|outline|credits ...: one entry over tools/photos/*.py, run through `uv` so there is
// no Python to set up. Raw downloads and cut-outs live in photos/raw/ (never committed); finished photos go to
// public/<film>/photos/. A photo that shows a person is marked, so that somebody thinks about it.
import fs from 'node:fs';
import path from 'node:path';
import {creditsPage, unnamed} from '../photos/credits.mjs';
import {PEOPLE, facesIn} from '../photos/faces.mjs';
import {PLACES, searchOpen} from '../photos/open.mjs';
import {VIEW, lookRound, panorama, viewArgs} from '../photos/panorama.mjs';
import {ROOT, cli, die, filmForAssets, readJson, rel, run, which} from './lib.mjs';

const USAGE = `
npm run photos -- <command> ...

  search <slug> <query...> [--orientation landscape|portrait|squarish]   search Unsplash, keep the results as <slug>
  art <slug> <query...>        paintings, prints and sculpture a museum gives away (The Met, CC0). No key
  cleveland <slug> <query...>  the same from the Cleveland Museum of Art: many Japanese prints, CC0. No key
  rijks <slug> <query...>      Dutch paintings, prints, drawings and old photographs (Rijksmuseum). Many titles are in Dutch. No key
  smithsonian <slug> <query...>  things, animals, machines, stamps, aircraft, plates (Smithsonian, CC0). No key for a few searches
  wellcome <slug> <query...>   eyes, brains, bodies, plants, old science plates (Wellcome Collection). No key
  space <slug> <query...>      the moon, planets, rockets, earth from above (NASA). No key
  commons <slug> <query...>    Wikimedia Commons, only what needs no more than a credit. No key
  material <slug> <query...>   paper, cloth, wood, plaster, metal, seen from above and evenly lit (Poly Haven, CC0). No key
  place <slug> <query...>      a whole place, photographed all the way round from one spot: rooms, streets, roofs, shores (Poly Haven, CC0).
                               No key. The number and its first word go to look and view
  web <slug> <query...>        free pictures from many sites (Openverse), the same licences. No key, about 10 searches a day
                                                                          each adds to <slug>, so one sheet can compare them all
  sheet <slug> [columns] [start]                                          a contact sheet of the results, to look at
  get <slug> <index> <name>                                               download result <index> to photos/raw/<name>_<id>.jpg
                                                                          (with Unsplash's required download ping) and save
                                                                          who made it and the licence beside it
  look <place>                                                            twelve views round a place, each with its yaw
                                                                          -> photos/raw/look_<place>.jpg
  view <film> <place> <name> --yaw 40 [--pitch -5] [--wide 70]            one flat picture out of it, 2560 by 1440, with its credit
                                                                          -> public/<film>/photos/<name>.jpg
  corners <film> <photo> [x,y x,y x,y x,y] [cols rows]                    the picture with a ruler over it, to read the four corners
                                                                          of a wall, a window or a page off; with corners, a grid
                                                                          as it lies on it, to prove them (docs/tastes/in-place.md)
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
  tidy [film]                                                             the starter's pictures and others that no code of the
                                                                          film names go to out/<film>/spare-photos, and the
                                                                          credits are written again. Do it when the film is whole
  credits [film]                                                          write public/<film>/photos/credits.json from the
                                                                          photographers' details saved by get, and
                                                                          films/<film>/credits.md, to post with the film

Needs uv (https://docs.astral.sh/uv/) and, for search, UNSPLASH_ACCESS_KEY (50 requests an hour on a free key).
People: a photo with a face in it says so on the sheet. ${PEOPLE}
Look at every photo at full size before using it: logos and text must not be in it.
`;
const {values: o, positionals} = cli(USAGE, {orientation: {type: 'string', default: 'any'}, 'keep-colour': {type: 'boolean'}, object: {type: 'boolean'}, ellipse: {type: 'string'}, yaw: {type: 'string', default: '0'}, pitch: {type: 'string', default: '0'}, wide: {type: 'string', default: '70'}});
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
const baseName = (file) => {
  const side = `${file}.json`;
  const id = fs.existsSync(side) ? readJson(side).id : null;
  const name = path.basename(file).replace(/\.[^.]+$/, '');
  return id && name.endsWith(`_${id}`) ? name.slice(0, -id.length - 1) : name.replace(/-cut$/, '').replace(/_[A-Za-z0-9_-]{11}$/, '');
};

if (cmd === 'search') {
  needKey();
  if (args.length < 2) die('Say what to search for: photos search <slug> <query...>');
  uv(SEE, 'unsplash.py', ['search', args[0], o.orientation, ...args.slice(1)]);
} else if (PLACES.includes(cmd)) {
  if (args.length < 2) die(`Say what to search for: photos ${cmd} <slug> <query...>`);
  const all = await searchOpen({raw: RAW, slug: args[0], place: cmd, query: args.slice(1).join(' ')}).catch((e) => die(`${e.message}. Try again later, or another place: ${PLACES.join(', ')}.`));
  all.forEach((p, i) => console.log(`${String(i).padStart(2)} ${p.id} | ${p.user.name} | ${p.license ?? 'Unsplash licence'} | ${(p.alt_description ?? '').slice(0, 70)}`));
  console.log(`Look at them: npm run photos -- sheet ${args[0]}`);
} else if (cmd === 'sheet') {
  if (!args[0]) die('Say which search: photos sheet <slug>');
  uv(SEE, 'unsplash.py', ['sheet', ...args]);
} else if (cmd === 'get') {
  if (args.length < 3) die('photos get <slug> <index> <name>');
  uv(SEE, 'unsplash.py', ['get', ...args.slice(0, 3)]);
} else if (cmd === 'look') {
  const pano = await panorama({raw: RAW, id: args[0]}).catch((e) => die(e.message));
  const out = path.join(RAW, `look_${pano.id}.jpg`);
  if (run('ffmpeg', ['-v', 'error', '-y', ...lookRound(pano.file), out]) !== 0) die('ffmpeg could not read that picture.');
  console.log(`${rel(out)}: from the top left, yaw ${Array.from({length: 12}, (_, i) => i * 30 - 180).join(', ')}. Then: npm run photos -- view <film> ${pano.id} <name> --yaw <the one you like>`);
} else if (cmd === 'view') {
  const film = filmForAssets(args[0]);
  if (args.length < 3) die('photos view <film> <place> <name> --yaw 40');
  const [yaw, pitch, wide] = [o.yaw, o.pitch, o.wide].map(Number);
  if (![yaw, pitch, wide].every(Number.isFinite) || wide < 20 || wide > 110) die('--yaw and --pitch are degrees, and --wide is 20 (a long lens) to 110 (very wide).');
  const pano = await panorama({raw: RAW, id: args[1]}).catch((e) => die(e.message));
  const out = path.join(ROOT, 'public', film, 'photos', `${args[2]}.jpg`);
  fs.mkdirSync(path.dirname(out), {recursive: true});
  if (run('ffmpeg', ['-v', 'error', '-y', ...viewArgs(pano.file, {yaw, pitch, wide}), out]) !== 0) die('ffmpeg could not read that picture.');
  fs.writeFileSync(path.join(RAW, `${args[2]}_${pano.id}.jpg.json`), JSON.stringify({...pano.credit, view: {yaw, pitch, wide}}, null, 1));
  console.log(`${rel(out)}: ${VIEW.join(' by ')}, by ${pano.credit.photographer} (CC0). Look at it, then: npm run photos -- credits ${film}`);
} else if (cmd === 'corners') {
  const film = filmForAssets(args[0]);
  if (!args[1]) die('photos corners <film> <photo> [x,y x,y x,y x,y]');
  const input = ['jpg', 'webp', 'png'].map((e) => path.join(ROOT, 'public', film, 'photos', `${args[1]}.${e}`)).find((p) => fs.existsSync(p)) ?? die(`public/${film}/photos/ has no ${args[1]}.`);
  const out = path.join(ROOT, 'out', film, `corners-${args[1]}.jpg`);
  fs.mkdirSync(path.dirname(out), {recursive: true});
  uv(['pillow', 'numpy'], 'corners.py', [input, out, ...args.slice(2)]);
  console.log(`${rel(out)}: look at it. ${args[2] ? 'The corners are right when the grid runs along the real lines.' : 'Read the corners of the flat thing off it, then run this again with them: top left, top right, bottom right, bottom left.'}`);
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
  if (facesIn([input]).hits.length) console.log(`${name} shows a person. ${PEOPLE}`);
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
} else if (cmd === 'credits' || cmd === 'tidy') {
  const film = filmForAssets(args[0]);
  if (cmd === 'tidy') {
    const from = path.join(ROOT, 'public', film, 'photos');
    const read = (d) => (fs.existsSync(d) ? fs.readdirSync(d, {withFileTypes: true}) : []).map((e) => (e.isDirectory() ? read(path.join(d, e.name)) : /\.(tsx?|json)$/.test(e.name) ? fs.readFileSync(path.join(d, e.name), 'utf8') : '')).join('\n');
    const spare = unnamed(fs.existsSync(from) ? fs.readdirSync(from) : [], read(path.join(ROOT, 'films', film)));
    const to = path.join(ROOT, 'out', film, 'spare-photos');
    if (spare.length) fs.mkdirSync(to, {recursive: true});
    for (const f of spare) {
      fs.copyFileSync(path.join(from, f), path.join(to, f));
      fs.rmSync(path.join(from, f));
    }
    console.log(spare.length ? `${spare.length} picture${spare.length === 1 ? '' : 's'} nothing names, put aside in ${rel(to)}: ${spare.join(', ')}` : `Every picture in ${rel(from)} is named by the film.`);
  }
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
      photos[m[1]] = {file: f, source: j.source ?? 'Unsplash', ...(j.license && j.source !== 'Unsplash' ? {license: j.license} : {}), ...(j.art ? {art: true} : {}), photographer: j.photographer, photographer_url: j.photographer_url, photo_url: j.photo_url, ...(j.source && j.source !== 'Unsplash' ? {} : {unsplash_id: j.id})};
    } else if (old[m[1]]?.photographer) photos[m[1]] = {...old[m[1]], file: f};
    else missing.push(m[1]);
  }
  // why a photo with a person in it is fine was written by hand
  for (const [n, p] of Object.entries(old)) if (photos[n] && p.people) photos[n].people = p.people;
  // a photo that is only inside a render has no file here: its entry says so in words, and stays
  for (const [n, p] of Object.entries(old)) if (!photos[n] && p.photographer && !/\.(jpe?g|png|webp)$/i.test(p.file ?? '')) photos[n] = p;
  const clipsFile = path.join(ROOT, 'public', film, 'clips', 'credits.json');
  const soundsFile = path.join(ROOT, 'films', film, 'sound', 'found', 'credits.json');
  fs.mkdirSync(dir, {recursive: true});
  fs.writeFileSync(file, JSON.stringify({film, note: 'Written by npm run photos -- credits. Unsplash asks for the photographer and a link to the photo to be credited.', photos}, null, 2) + '\n');
  console.log(`${rel(file)}: ${Object.keys(photos).length} credited`);
  if (fs.existsSync(path.join(ROOT, 'films', film))) {
    const page = path.join(ROOT, 'films', film, 'credits.md');
    const fonts = path.join(ROOT, 'films', film, 'fonts.json');
    fs.writeFileSync(page, creditsPage({film, photos, clips: fs.existsSync(clipsFile) ? readJson(clipsFile).clips : {}, sounds: fs.existsSync(soundsFile) ? readJson(soundsFile).sounds : {}, fonts: fs.existsSync(fonts) ? readJson(fonts).fonts : {}, old: fs.existsSync(page) ? fs.readFileSync(page, 'utf8') : ''}));
    console.log(`${rel(page)}: the same, with the fonts, to post with the film`);
  }
  if (missing.length) console.log(`No photographer details for: ${missing.join(', ')}. Photos that did not come from get need an entry written into that file by hand (photographer, photo_url).`);
} else die(`Unknown command "${cmd}". Run: npm run photos -- --help`);
