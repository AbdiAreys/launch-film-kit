// npm run footage -- search|sheet|look|get ...: moving pictures a film may use. Searches free film libraries, shows what is inside a
// film without fetching it whole, and takes one stretch out as pictures, one for every frame, with its licence written down.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {KEYS, PLACES, locate, open, searchFootage} from '../footage/places.mjs';
import {between, cutsIn} from '../footage/cuts.mjs';
import {keep} from '../photos/open.mjs';
import {ROOT, capture, cli, die, filmForAssets, forward, readJson, rel, which} from './lib.mjs';
import {contactSheet, duration} from './media.mjs';

const {values: o, positionals} = cli(
  `
npm run footage -- <command> ...

  search <slug> <query...> [--in archive,nasa]     look in the film collections of the Internet Archive, NASA and Wikimedia Commons (no key), and in Pexels
                                                   (PEXELS_API_KEY) and Pixabay (PIXABAY_API_KEY) when their free keys are set
  sheet <slug> [columns] [start]                   one picture of every result, to look at
  look <slug> <index> [--from 60 --for 30]         24 pictures from inside one film, or from a part of it, with their times
  get <slug> <index> <name> --film <film> --from 74.5 --for 3 [--width 1280] [--cuts] [--faster 8]
                                                   that stretch as pictures in public/<film>/clips/<name>/, for <Clip name="..."> (docs/assets.md).
                                                   It stops before the first cut inside the old film; --cuts keeps going.
                                                   --faster 8 makes a time-lapse: eight seconds of it in one

The licence and the maker are written down beside it, and \`npm run photos -- credits <film>\` puts them on the credits page. Only results
that ask for nothing more than a credit are shown. On the Archive the licence is what the uploader said: open the page and read it before you use one.
Needs ffmpeg. sheet needs uv.
`,
  {in: {type: 'string'}, film: {type: 'string'}, from: {type: 'string'}, for: {type: 'string'}, width: {type: 'string', default: '1280'}, cuts: {type: 'boolean'}, faster: {type: 'string', default: '1'}},
);
const [cmd, slug, ...rest] = positionals;
const RAW = process.env.LF_RAW_DIR || path.join(ROOT, 'photos', 'raw');
if (!['search', 'sheet', 'look', 'get'].includes(cmd) || !slug) die('Say what to do: npm run footage -- search <slug> <query...>. Run it with --help to see the rest.');
if (!/^[\w-]+$/.test(slug)) die(`"${slug}" is a name for the search: letters, digits and dashes.`);
const list = `film-${slug}`;
const secs = (v, what) => {
  if (v === undefined) return undefined;
  const n = String(v).split(':').reduce((a, b) => a * 60 + Number(b), 0);
  return Number.isFinite(n) && n >= 0 ? n : die(`--${what} is a time: 74.5, or 1:14.5`);
};
const clock = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
const chosen = (index) => {
  const file = path.join(RAW, `search_${list}.json`);
  if (!fs.existsSync(file)) die(`There is no search called ${slug}. Run: npm run footage -- search ${slug} <query...>`);
  return readJson(file)[Number(index)] ?? die(`The search ${slug} has no result ${index}.`);
};
const ffmpeg = (args) => new Promise((done) => {
  const p = spawn('ffmpeg', ['-v', 'error', '-y', ...args], {windowsHide: true});
  let err = '';
  p.stderr.on('data', (d) => (err += d));
  p.on('error', (e) => done(e.message));
  p.on('close', (code) => done(code ? err.trim().split(/\r?\n/).pop() || `ffmpeg stopped with ${code}` : null));
});
const found = async (hit) => {
  if (!which('ffmpeg')) die('ffmpeg is not installed. Install it, then run npm run doctor.');
  const at = await locate(hit.video).catch((e) => die(`${e.message}. Try again later.`));
  if (!at) die(`${hit.links.html} has no film in it that can be read. Take another one.`);
  return {url: at.url, length: at.length || duration(at.url) || die('The film does not say how long it is. Take another one.')};
};

if (cmd === 'search') {
  if (!rest.length) die('Say what to search for: footage search <slug> <query...>');
  const places = o.in ? o.in.split(',').map((s) => s.trim()) : open();
  for (const p of places) {
    if (!PLACES.includes(p)) die(`"${p}" is not a place. There is: ${PLACES.join(', ')}.`);
    if (!open().includes(p)) die(`${p} needs a free key in ${KEYS[p]}.`);
  }
  fs.mkdirSync(RAW, {recursive: true});
  const answers = await Promise.allSettled(places.map((p) => searchFootage(p, rest.join(' '), 16)));
  let all = [];
  answers.forEach((a, i) => {
    if (a.status === 'rejected') console.log(`${places[i]}: ${a.reason.message}. Try it again later with --in ${places[i]}.`);
    else {
      all = keep(RAW, list, a.value);
      console.log(`${places[i]}: ${a.value.length}`);
    }
  });
  if (answers.every((a) => a.status === 'rejected')) process.exit(1);
  all.forEach((p, i) => console.log(`${String(i).padStart(2)} ${p.source} | ${p.license} | ${p.user.name} | ${(p.alt_description ?? '').slice(0, 70)} | ${p.links.html}`));
  console.log(all.length ? `See them: npm run footage -- sheet ${slug}. See inside one: npm run footage -- look ${slug} <index>` : 'Nothing found. Try one plain word.');
} else if (cmd === 'sheet') {
  forward('tools/cli/photos.mjs', ['sheet', list, ...rest]);
} else if (cmd === 'look') {
  const hit = chosen(rest[0]);
  const film = await found(hit);
  const from = secs(o.from, 'from') ?? 0;
  const span = Math.min(secs(o.for, 'for') ?? film.length, film.length - from);
  if (span <= 0) die(`The film is ${clock(film.length)} long.`);
  const dir = path.join(ROOT, 'out', 'footage', `${slug}-${rest[0]}`);
  fs.mkdirSync(dir, {recursive: true});
  const times = Array.from({length: 24}, (_, i) => from + (span * (i + 0.5)) / 24);
  const got = [];
  // four at a time: each one asks the library for a small piece of the film
  await Promise.all([0, 1, 2, 3].map(async (lane) => {
    for (let i = lane; i < times.length; i += 4) {
      const out = path.join(dir, `${String(i).padStart(2, '0')}.jpg`);
      if (!(await ffmpeg(['-ss', String(times[i]), '-i', film.url, '-frames:v', '1', '-vf', 'scale=480:270:force_original_aspect_ratio=decrease,pad=480:270:(ow-iw)/2:(oh-ih)/2', '-q:v', '4', out])) && fs.existsSync(out)) got[i] = out;
    }
  }));
  const files = got.filter(Boolean);
  if (!files.length) die('The library sent no pictures. Try again later, or another film.');
  const sheet = path.join(dir, `sheet-${Math.round(from)}.jpg`);
  const wrong = contactSheet(files, sheet, 6);
  if (wrong) die(wrong);
  const shown = times.filter((_, i) => got[i]);
  console.log(`${hit.alt_description}, ${clock(film.length)} long. ${rel(sheet)}, left to right:`);
  for (let r = 0; r < shown.length; r += 6) console.log(`  ${shown.slice(r, r + 6).map(clock).join('  ')}`);
  console.log(`${hit.license}, by ${hit.user.name}: ${hit.links.html}`);
} else {
  const [index, name] = rest;
  if (!name || !/^[\w-]+$/.test(name)) die('footage get <slug> <index> <name> --film <film> --from 74.5 --for 3');
  if (o.from === undefined || o.for === undefined) die('Say which stretch: --from 74.5 --for 3. `look` shows the times.');
  const film = filmForAssets(o.film);
  const [from, span, width] = [secs(o.from, 'from'), secs(o.for, 'for'), Number(o.width)];
  const faster = Number(o.faster);
  if (!(faster >= 1 && faster <= 60)) die('--faster is between 1 and 60: how many seconds of the old film go into one of ours.');
  if (!span || span / faster > 20) die('--for is between a moment and 20 seconds (with --faster 8, eight times that). A longer piece is somebody else\'s film.');
  if (!(width >= 320 && width <= 3840)) die('--width is between 320 and 3840.');
  const hit = chosen(index);
  const src = await found(hit);
  const dir = path.join(ROOT, 'public', film, 'clips', name);
  if (fs.existsSync(dir) && fs.readdirSync(dir).length) die(`${rel(dir)} is already there. Choose another name.`);
  const work = fs.mkdtempSync(path.join(fs.mkdirSync(path.join(ROOT, 'out', 'footage'), {recursive: true}) ?? path.join(ROOT, 'out', 'footage'), 'get-'));
  // the film's own pictures, each once: old transfers repeat one in four or five, and a repeat is a stutter
  const [a, b = 1] = capture('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', src.url]).out.trim().split('/').map(Number);
  const fast = faster > 1 ? `setpts=PTS/${faster},fps=${Math.min(30, a / b || 30)},` : a / b > 31 ? 'fps=30,' : '';
  const wrong = await ffmpeg(['-ss', String(from), '-i', src.url, '-t', String(span / faster), '-an', '-vf', `bwdif=deint=interlaced,${fast}mpdecimate=max=1,scale='min(${width},iw)':-2`, '-fps_mode', 'vfr', '-q:v', '3', path.join(work, '%04d.jpg')]);
  let files = fs.readdirSync(work).sort();
  if (wrong || !files.length) die(`Could not read that stretch: ${wrong ?? 'no pictures came'}.`);
  const small = capture('ffmpeg', ['-v', 'error', '-i', path.join(work, '%04d.jpg'), '-vf', 'scale=32:18:flags=area', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], {encoding: 'buffer'});
  const cuts = small.ok ? cutsIn(small.out, 32 * 18) : [];
  if (cuts.length && !o.cuts) {
    const [a, b] = between(cuts, files.length);
    console.log(`There ${cuts.length === 1 ? 'is a cut' : `are ${cuts.length} cuts`} inside, at picture ${cuts.join(', ')}. Kept the longest piece without one: ${a + 1} to ${b}.`);
    files = files.slice(a, b);
  }
  fs.mkdirSync(dir, {recursive: true});
  files.forEach((f, i) => fs.copyFileSync(path.join(work, f), path.join(dir, `${String(i).padStart(4, '0')}.jpg`)));
  fs.rmSync(work, {recursive: true, force: true});
  const credits = path.join(ROOT, 'public', film, 'clips', 'credits.json');
  const old = fs.existsSync(credits) ? readJson(credits).clips : {};
  const line = {who: hit.user.name, title: hit.alt_description, page: hit.links.html, source: hit.source, license: hit.license, from, ...(faster > 1 ? {faster} : {}), pictures: files.length};
  fs.writeFileSync(credits, `${JSON.stringify({note: 'Written by npm run footage -- get.', clips: {...old, [name]: line}}, null, 2)}\n`);
  console.log(`${rel(dir)}: ${files.length} pictures, ${(files.length / 30).toFixed(1)} s in the film. In a shot: <Clip name="${name}" i={f} w={1920} h={1080} />`);
  if (files.length < 20) console.log('That is less than a second. Take a stretch without a cut in it.');
  console.log(`${hit.license}, by ${hit.user.name}. Read ${hit.links.html} yourself before the film goes out${hit.source === 'Internet Archive' ? ': there the licence is what the uploader said' : ''}.`);
}
