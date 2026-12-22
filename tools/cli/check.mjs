// npm run check -- [film] [--picture]: the quality gate. It looks for what actually went wrong on real films: a cut off
// the beat, a shot nobody built, an asset that is not there, a mix that is the wrong length or too loud, a sound cue that
// drifted from its picture event, a photo with no credit, a banned word on screen. One line per finding, worst first,
// then a verdict. Exit 1 when there is an error; warnings alone exit 0.
import fs from 'node:fs';
import path from 'node:path';
import {CHROMIUM, FRAME_TIMEOUT, ROOT, cli, filmIds, loadTiming, pickFilm, readJson, rel} from './lib.mjs';
import {assetFindings, bannedFindings, creditFindings, cueFindings, effectFindings, fontFindings, missingComponents, mixFindings, openingFindings, parseBanned, codeFindings, staggerFindings, starterFindings, referencedAssets, sortFindings, staleEvents} from './check-rules.mjs';
import {duration, loudness, momentary, rawFrame} from './media.mjs';
import {pictureFindings, pictureFrames} from './qc-metrics.mjs';
import {scan} from './scan.mjs';
import {catalog, filmFontsDir, readFilmFonts, sha} from '../fonts/store.mjs';
import {covers, readFont} from '../fonts/woff2.mjs';

const {values: o, positionals} = cli(
  `
npm run check -- [film] [--picture]

Checks, without rendering: the timing (every cut on a beat, shots tile the film, events inside their shots), a component
for every shot, every asset the film asks for, the film's fonts (files, reasons, letters), the mix (length, -14 LUFS +-0.5, true peak at or under -1 dBTP), the cue
sheet against the picture events, a credit for every photo, and films/<film>/banned.txt against the text on screen.

--picture also renders small frames around every event and flags events where nothing changes, flat or half-loaded
frames, and two shots in a row that look the same. It takes a minute or two.

Exit 1 when there is an error; warnings alone exit 0.
`,
  {picture: {type: 'boolean'}},
);
const {film} = pickFilm(positionals);
const dir = path.join(ROOT, 'films', film);
const found = [];
const add = (list) => found.push(...list);

const {TIMING, timingProblems, filmEvents, bareCuts} = await loadTiming(film);
const events = filmEvents(TIMING);
add(timingProblems(TIMING).map((msg) => ({level: 'error', msg})));
const bare = bareCuts(TIMING);
if (bare.length) add([{level: 'warn', msg: `${bare.length} cut${bare.length === 1 ? '' : 's'} carr${bare.length === 1 ? 'ies' : 'y'} nothing across (into ${bare.join(', ')}). Give each shot a join in timing.ts: zoom, pull, whip, or carry with what the two shots share (docs/craft-edit.md).`}]);

// the film's own source, every .tsx under films/<film>
const sources = {};
const walk = (d) => {
  for (const e of fs.readdirSync(d, {withFileTypes: true})) {
    if (e.isDirectory() && !['blender', 'sound', 'node_modules'].includes(e.name)) walk(path.join(d, e.name));
    else if (/\.tsx?$/.test(e.name)) sources[rel(path.join(d, e.name))] = fs.readFileSync(path.join(d, e.name), 'utf8');
  }
};
walk(dir);
const filmSource = sources[`films/${film}/Film.tsx`];
if (filmSource === undefined) add([{level: 'error', msg: `films/${film}/Film.tsx is missing.`}]);
else add(missingComponents(TIMING, filmSource));

const assets = scan()[film];
const refs = referencedAssets(Object.values(sources));
add(assetFindings(TIMING, assets, refs));
const briefFile = path.join(dir, 'brief.md');
if (!film.startsWith('zz-')) add(starterFindings(sources));
add(codeFindings(sources, fs.existsSync(briefFile) ? fs.readFileSync(briefFile, 'utf8') : ''));

// the fonts
const fonts = readFilmFonts(film)?.fonts ?? null;
const fontDir = filmFontsDir(film);
const fontFiles = Object.fromEntries((fs.existsSync(fontDir) ? fs.readdirSync(fontDir) : []).filter((n) => n.endsWith('.woff2')).map((n) => [n, fs.readFileSync(path.join(fontDir, n))]));
const letters = Object.values(fontFiles).map((buf) => readFont(buf).chars);
add(
  fontFindings({
    film,
    fonts,
    files: Object.fromEntries(Object.entries(fontFiles).map(([n, buf]) => [n, sha(buf)])),
    sources,
    voices: Object.fromEntries(filmIds().map((id) => [id, readFilmFonts(id)?.fonts?.voice?.family]).filter(([, v]) => v)),
    common: catalog().families.filter((x) => x.common).map((x) => x.family),
    covered: (ch) => letters.some((chars) => covers(chars, ch)),
  }),
);

// the mix
if (!assets.mix) add([{level: 'warn', msg: `No mix yet (public/${film}/audio/mix.flac, .m4a or .wav). The film is silent.`}]);
else {
  const file = path.join(ROOT, 'public', assets.mix);
  const l = loudness(file);
  add(mixFindings({mixSeconds: duration(file), filmSeconds: TIMING.grid.total / 30, lufs: l?.lufs ?? null, peak: l?.peak ?? null}));
}

// what the sound tools wrote
const eventsFile = path.join(ROOT, 'out', film, 'events.json');
if (fs.existsSync(eventsFile)) add(staleEvents(readJson(eventsFile), events));
// cues.json names events and never frames; cues-placed.json is what the mixer did with it, with every hit measured again
const cueFile = path.join(ROOT, 'out', film, 'sound', 'cues-placed.json');
if (fs.existsSync(cueFile)) add(cueFindings(readJson(cueFile), events));
// a sound on every word or card of a group
const cuesFile = path.join(dir, 'sound', 'cues.json');
if (fs.existsSync(cuesFile)) add(staggerFindings(readJson(cuesFile), events));
// the music on its own: does the film open on music, or on silence with a few effects over it
const musicFile = path.join(ROOT, 'out', film, 'sound', 'music-only.wav');
if (fs.existsSync(musicFile)) add(openingFindings({levels: momentary(musicFile, 4), lufs: loudness(musicFile)?.lufs ?? null}));

// credits
const creditsFile = path.join(ROOT, 'public', film, 'photos', 'credits.json');
add(creditFindings(assets.photos, fs.existsSync(creditsFile) ? readJson(creditsFile).photos : {}));

// banned words
const bannedFile = path.join(dir, 'banned.txt');
if (fs.existsSync(bannedFile)) add(bannedFindings(sources, parseBanned(fs.readFileSync(bannedFile, 'utf8'))));

// effects from @remotion/effects that imitate a material or weather
add(effectFindings(sources));

// pictures
if (o.picture) {
  const SIZE = [288, 162];
  const need = pictureFrames({events, shots: TIMING.shots, total: TIMING.grid.total});
  console.error(`Rendering ${need.length} small frames...`);
  const {bundleFilm, pickComposition} = await import('./remotion.mjs');
  const {openBrowser, renderStill} = await import('@remotion/renderer');
  const serveUrl = await bundleFilm();
  const browser = await openBrowser('chrome', {chromiumOptions: CHROMIUM});
  const composition = await pickComposition(serveUrl, film, browser);
  const tmp = path.join(ROOT, 'out', film, 'check');
  fs.mkdirSync(tmp, {recursive: true});
  const queue = [...need];
  const bytes = new Map();
  await Promise.all(
    Array.from({length: 4}, async () => {
      for (let n = queue.shift(); n !== undefined; n = queue.shift()) {
        const output = path.join(tmp, `${String(n).padStart(5, '0')}.png`);
        await renderStill({serveUrl, composition, frame: n, output, imageFormat: 'png', scale: SIZE[0] / 1920, puppeteerInstance: browser, timeoutInMilliseconds: FRAME_TIMEOUT});
        bytes.set(n, rawFrame(output, SIZE[0], SIZE[1]));
      }
    }),
  );
  await browser.close({silent: true});
  fs.rmSync(tmp, {recursive: true, force: true});
  if ([...bytes.values()].some((b) => !b)) add([{level: 'error', msg: 'ffmpeg could not read some rendered frames, so the picture checks did not run.'}]);
  else add(pictureFindings({events, shots: TIMING.shots, total: TIMING.grid.total, frame: (n) => bytes.get(n), size: SIZE}));
}

const sorted = sortFindings(found);
for (const x of sorted) console.log(`${x.level === 'error' ? 'ERROR' : 'warn '}  ${x.msg}`);
const errors = sorted.filter((x) => x.level === 'error').length;
const warns = sorted.length - errors;
console.log(`${film}: ${errors ? 'FAIL' : 'pass'}, ${errors} error${errors === 1 ? '' : 's'}, ${warns} warning${warns === 1 ? '' : 's'}${o.picture ? '' : ' (add --picture to look at frames)'}`);
process.exit(errors ? 1 : 0);
