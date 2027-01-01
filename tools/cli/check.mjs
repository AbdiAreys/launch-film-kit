// npm run check -- [film] [--picture]: the quality gate. It looks for what actually went wrong on real films: a cut off
// the beat, a shot nobody built, an asset that is not there, a mix that is the wrong length or too loud, a sound cue that
// drifted from its picture event, a photo with no credit, a banned word on screen. One line per finding, worst first,
// then a verdict. Exit 1 when there is an error; warnings alone exit 0.
import fs from 'node:fs';
import path from 'node:path';
import {FRAME_TIMEOUT, ROOT, browserOptions, cli, filmIds, loadTiming, pickFilm, readJson, rel} from './lib.mjs';
import {assetFindings, bannedFindings, captureFindings, chainFindings, creditFindings, cueFindings, faceFindings, effectFindings, explainFindings, flashFindings, fontFindings, foundFindings, furnitureFindings, ideaFindings, inkFindings, letterFindings, missingComponents, mixFindings, movesFindings, musicFindings, muteFindings, openingFindings, parseBanned, pastedFindings, plainRenderFindings, seeThrough, shakeFindings, codeFindings, stageFindings, planFindings, staggerFindings, starterFindings, referencedAssets, sortFindings, staleEvents, themeFindings} from './check-rules.mjs';
import {lookOf, staged} from './check-rules.mjs';
import {duration, loudness, momentary, rawFrame} from './media.mjs';
import {loadPieces, pieceFindings} from './pieces.mjs';
import {crowdFindings, pictureFindings, pictureFrames, wordFindings} from './qc-metrics.mjs';
import {inksOf, scan} from './scan.mjs';
import {SHIPPED} from '../qa/gate.mjs';
import {rhythm, rhythmFindings} from '../audit/rhythm.mjs';
import {WORDS_TAG} from '../../src/engine/words.ts';
import {drawn, facesIn} from '../photos/faces.mjs';
import {catalog, filmFontsDir, readFilmFonts, sha} from '../fonts/store.mjs';
import {covers, readFont} from '../fonts/woff2.mjs';

const {values: o, positionals} = cli(
  `
npm run check -- [film] [--picture]

Checks, without rendering: the timing (every cut on a beat, shots tile the film, events inside their shots), a component
for every shot, what the product does and a look that is no texture in brief.md, one case and what stays in every large change for a film about a product, a chain and what moves and rests for a film made of pictures, screens drawn in code, a real texture in every rendered shot, every asset the film asks for, the film's fonts (files, reasons, letters), the mix (length, -14 LUFS +-0.5, true peak at or under -1 dBTP), the cue
sheet against the picture events, a credit for every photo and no face in any, and films/<film>/banned.txt against the text on screen.

--picture also renders small frames around every event and flags events where nothing changes, flat or half-loaded
frames, two shots in a row that look the same, and words that are cut off, covered or outside their box. It takes a few minutes.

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
const briefFile = path.join(dir, 'brief.md');
const brief = fs.existsSync(briefFile) ? fs.readFileSync(briefFile, 'utf8') : '';
/** A screen film or an act film has one stage, and is held to its own few rules. The rest are films made of pictures. */
const product = staged(brief);
const bare = product ? [] : bareCuts(TIMING);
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
if (!film.startsWith('zz-')) add(starterFindings(sources));
add(codeFindings(sources, brief));
add(captureFindings(sources, brief));
add(shakeFindings(sources));
add(furnitureFindings(sources));
if (Object.values(sources).some((s) => s.includes('cinetic/'))) add(pieceFindings(sources, await loadPieces()));
const scoreFile = path.join(dir, 'sound', 'score.json');
if (fs.existsSync(scoreFile)) add(musicFindings(readJson(scoreFile), brief));
const blenderDir = path.join(dir, 'blender');
add(plainRenderFindings(Object.fromEntries((fs.existsSync(blenderDir) ? fs.readdirSync(blenderDir) : []).filter((n) => n.endsWith('.py')).map((n) => [`films/${film}/blender/${n}`, fs.readFileSync(path.join(blenderDir, n), 'utf8')]))));
add(themeFindings(brief));
if (!film.startsWith('zz-')) add(explainFindings(brief));
if (!film.startsWith('zz-')) add(product ? stageFindings(brief, TIMING) : chainFindings(brief, TIMING));
if (!film.startsWith('zz-') && (product || rhythm(brief).length)) add(rhythmFindings(brief, TIMING.grid.total / 30, lookOf(brief)));
if (!film.startsWith('zz-') && !SHIPPED.includes(film)) add(ideaFindings(brief));
if (!film.startsWith('zz-') && !product && !SHIPPED.includes(film)) {
  add(foundFindings(brief));
  add(movesFindings(brief, TIMING.grid.total / 30));
  add(inkFindings(inksOf(film)));
}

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
const lettersFile = path.join(dir, 'letters.json');
if (fs.existsSync(lettersFile)) add(letterFindings({film, letters: readJson(lettersFile), fonts}));

// the mix. A film whose effects are in a plan leaves two decibels for the encoder
const planFile = path.join(dir, 'sound', 'sfx-plan.json');
if (!assets.mix) add([{level: 'warn', msg: `No mix yet (public/${film}/audio/mix.flac, .m4a or .wav). The film is silent.`}]);
else {
  const file = path.join(ROOT, 'public', assets.mix);
  const l = loudness(file);
  add(muteFindings(sources));
  add(mixFindings({mixSeconds: duration(file), filmSeconds: TIMING.grid.total / 30, lufs: l?.lufs ?? null, peak: l?.peak ?? null, ceiling: fs.existsSync(planFile) ? -2 : -1}));
}

// what the sound tools wrote
const eventsFile = path.join(ROOT, 'out', film, 'events.json');
if (fs.existsSync(eventsFile)) add(staleEvents(readJson(eventsFile), events));
// cues.json names events and never frames; cues-placed.json is what the mixer did with it, with every hit measured again
const cueFile = path.join(ROOT, 'out', film, 'sound', 'cues-placed.json');
if (fs.existsSync(cueFile)) add(cueFindings(readJson(cueFile), events));
// a sound on every word or card of a group
const cuesFile = path.join(dir, 'sound', 'cues.json');
if (fs.existsSync(planFile)) {
  add(planFindings(readJson(planFile), events));
  if (fs.existsSync(cuesFile)) add([{level: 'error', msg: 'The film has sfx-plan.json and cues.json. Its effects belong in one of them: keep the plan.'}]);
} else if (fs.existsSync(cuesFile)) add(staggerFindings(readJson(cuesFile), events, TIMING.declared));
// the music on its own: does the film open on music, or on silence with a few effects over it
const musicFile = path.join(ROOT, 'out', film, 'sound', 'music-only.wav');
if (fs.existsSync(musicFile)) add(openingFindings({levels: momentary(musicFile, 4), lufs: loudness(musicFile)?.lufs ?? null}));

// credits
const creditsFile = path.join(ROOT, 'public', film, 'photos', 'credits.json');
const photoCredits = fs.existsSync(creditsFile) ? readJson(creditsFile).photos : {};
const cutouts = new Set(Object.entries(assets.photos).filter(([, p]) => /\.(?:webp|png)$/i.test(p.file) && seeThrough(fs.readFileSync(path.join(ROOT, 'public', p.file)))).map(([n]) => n));
add(pastedFindings(sources, assets.photos, cutouts, photoCredits));
add(creditFindings(assets.photos, photoCredits));
if (!film.startsWith('zz-') && !SHIPPED.includes(film)) add(flashFindings({brief, flashes: TIMING.flashes, sources, credits: photoCredits}));

// faces
const photoDir = path.join(ROOT, 'public', film, 'photos');
const photoFiles = fs.existsSync(photoDir) ? fs.readdirSync(photoDir).filter((n) => /\.(jpe?g|png|webp)$/i.test(n) && !drawn(photoCredits[n.replace(/\.[^.]+$/, '')])) : [];
const seen = facesIn(photoFiles.map((n) => path.join(photoDir, n)), path.join(ROOT, 'out', film, 'faces.json'));
add(faceFindings({...seen, hits: seen.hits.map((h) => ({...h, file: rel(h.file)}))}));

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
  const serveUrl = await bundleFilm(film);
  const browser = await openBrowser('chrome', browserOptions());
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
  // the words: read off the page every ten frames
  const every = Array.from({length: Math.ceil(TIMING.grid.total / 10)}, (_, i) => i * 10);
  const reads = new Map();
  const asked = {...composition, props: {...composition.props, words: true}};
  const words = every.slice();
  await Promise.all(
    Array.from({length: 4}, async () => {
      for (let n = words.shift(); n !== undefined; n = words.shift()) {
        await renderStill({
          serveUrl,
          composition: asked,
          inputProps: {words: true},
          frame: n,
          output: path.join(tmp, `words-${n}.jpg`),
          imageFormat: 'jpeg',
          scale: 0.1,
          puppeteerInstance: browser,
          timeoutInMilliseconds: FRAME_TIMEOUT,
          onBrowserLog: ({text}) => {
            const at = text.indexOf(WORDS_TAG);
            if (at >= 0) reads.set(n, JSON.parse(text.slice(at + WORDS_TAG.length)).words);
          },
        });
      }
    }),
  );
  if (reads.size < every.length) add([{level: 'warn', msg: `${every.length - reads.size} frames did not answer where their words are.`}]);
  const read = every.filter((n) => reads.has(n)).map((n) => ({f: n, words: reads.get(n)}));
  add(wordFindings(read));
  add(crowdFindings(read));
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
