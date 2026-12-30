// npm run new -- <id> [--name "Product"] [--bpm 120] [--bars 14] [--act | --picture]: copies templates/film (the product's screen), templates/act (one thing that acts it out) or templates/picture (made of pictures) to films/<id> and
// fills in the name, the tempo and the length. The copy is a bare film that renders at once; everything in it is meant to be replaced.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {ROOT, cli, die, readJson, rel} from './lib.mjs';
import {looked} from './looked.mjs';
import {asLines, briefs, draw} from './spark.mjs';

const TEXT = /\.(ts|tsx|md|json|txt)$/;

/** The default music in the plan's own format (docs/craft-sound.md, "Which music"): a groove, a bare break past the middle, the heaviest part last. */
export const musicPlan = ({title, bpm, bars}) => {
  const least = Math.max(2, Math.ceil(3 / (240 / bpm)));                       // a section is 3 seconds or more
  const at = (from, to) => (from === to ? `${from}` : `${from}-${to}`);
  const drums = ['thick four-on-the-floor kick', 'steady sixteenth-note analogue bass pulse', 'metallic percussion'];
  const voice = "whispered woman's voice smeared through vocoder, delay and long reverb, words barely understandable, a texture inside the rhythm";
  const groove = {name: 'Groove', text: 'full groove from the first beat, thick kick, sixteenth-note bass pulse, metallic percussion loop, the voice low inside the rhythm', styles: [...drums, voice], voice: ['keep it running', 'keep it running']};
  const breakdown = {name: 'Breakdown', text: 'no kick and no bass, only the low drone and the voice, one empty beat at the end', styles: [voice], avoid: ['drums', 'bass'], voice: ['nobody noticed']};
  const last = {name: 'Last', text: 'everything back at once with one huge hit on the first beat, the heaviest part of the track, a hard stop at the end', styles: drums};
  const start = Math.min(Math.round(bars * 0.62), bars - 2 * least) + 1;
  const sections = bars < least * 4 ? [{...groove, bars: at(1, bars)}]
    : [{...groove, bars: at(1, start - 1)}, {...breakdown, bars: at(start, start + least - 1)}, {...last, bars: at(start + least, bars)}];
  return {
    about: `Music for ${title}, in the kit's default sound. Ask the owner first, then put two or three words of the film's own in "voice" and move the sections to the film's bars.`,
    model: 'music_v2_5',
    styles: [`${bpm} BPM, 4/4`, 'heavy mechanical techno', 'minor key', 'low distorted synth drone', 'dark, confident, hypnotic',
      'clean expensive club production'],
    avoid: ['melody', 'sung chorus', 'piano', 'marimba', 'plucked strings', 'bells', 'uplifting chords', 'hand claps'],
    sections,
  };
};

/** The words that fill the template's __TOKENS__. Throws an Error with a plain sentence when the choice cannot work. */
export const tokens = ({id, name, bpm, bars}) => {
  if (!/^[a-z][a-z0-9-]{0,30}$/.test(id ?? '')) throw new Error(`"${id ?? ''}" is not a usable film name. Use lower-case letters, digits and dashes, starting with a letter (for example: northwind).`);
  if (!Number.isFinite(bpm) || bpm < 60 || bpm > 180) throw new Error(`${bpm} BPM is not a tempo this kit can use. Pick 90, 100, 112.5, 120 or 150: the beat must be a whole number of frames at 30 fps.`);
  const beat = (30 * 60) / bpm;
  if (!Number.isInteger(beat)) throw new Error(`${bpm} BPM gives a beat of ${beat.toFixed(2)} frames at 30 fps. Pick one with a whole beat: 90, 100, 112.5, 120 or 150.`);
  if (!Number.isInteger(bars) || bars < 5 || bars > 200) throw new Error(`${bars} bars will not work: the starter film needs a whole number from 5 to 200 (5 bars at 120 BPM is 10 seconds, the length of a proof).`);
  const bar = beat * 4;
  const title = name || id[0].toUpperCase() + id.slice(1);
  return {
    ID: id,
    NAME: title,
    NAME_JSON: JSON.stringify(title),
    ABOUT_JSON: JSON.stringify(`A starter score for ${title}: dark, in A minor, a kick on every beat, a rolling bass, a low drone and a loop of metal ticks, no melody. It is a stand-in, without the voice the default sound has. Ask the owner what they would play under the film before you write the real one (docs/craft-sound.md, "Which music"). docs/07-sound.md explains every field.`),
    CHORDS_JSON: JSON.stringify(Object.fromEntries(Array.from({length: bars}, (_, i) => [i + 1, i === bars - 1 ? 'Am' : ['Am', 'Am', 'Am', 'F'][i % 4]]))),
    PLAN_JSON: JSON.stringify(musicPlan({title, bpm, bars}), null, 1),
    BPM: String(bpm),
    BARS: String(bars),
    BARS_M1: String(bars - 1),
    BARS_M2: String(bars - 2),
    BEAT: String(beat),
    BAR: String(bar),
    FRAMES: String(bar * bars),
    SECONDS: ((bar * bars) / 30).toFixed(1),
    TITLE_END: String(bar * 2),
  };
};

export const fill = (text, t) => text.replace(/__([A-Z_0-9]+)__/g, (m, k) => (k in t ? t[k] : m));

/** Copies `templates/film`, or `templates/act` with `act`, or `templates/picture` with `picture`, from the kit into `<root>/films/<id>`. Returns the files written, relative to the film folder. */
export const newFilm = ({root, kit = ROOT, rand = Math.random, picture = false, act = false, ...choice}) => {
  const t = {...tokens(choice), LIMITS: asLines(draw(briefs(root), rand))};
  const from = path.join(kit, 'templates', picture ? 'picture' : act ? 'act' : 'film');
  const to = path.join(root, 'films', t.ID);
  if (!fs.existsSync(from)) throw new Error(`${rel(from)} is missing from this checkout.`);
  if (fs.existsSync(to)) throw new Error(`films/${t.ID} already exists. Pick another name, or delete that folder first.`);
  const written = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(path.join(from, dir), {withFileTypes: true})) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) {
        fs.mkdirSync(path.join(to, p), {recursive: true});
        walk(p);
      } else {
        fs.mkdirSync(path.dirname(path.join(to, p)), {recursive: true});
        const src = path.join(from, p);
        if (TEXT.test(e.name)) fs.writeFileSync(path.join(to, p), fill(fs.readFileSync(src, 'utf8'), t));
        else fs.copyFileSync(src, path.join(to, p));
        written.push(p.split(path.sep).join('/'));
      }
    }
  };
  fs.mkdirSync(to, {recursive: true});
  walk('');
  // the two placeholder fonts come with the kit, so a new film renders with no network
  const starter = path.join(kit, 'assets', 'fonts', 'starter');
  const fonts = path.join(root, 'public', t.ID, 'fonts');
  fs.mkdirSync(fonts, {recursive: true});
  for (const f of Object.values(readJson(path.join(to, 'fonts.json')).fonts)) {
    for (const name of [...f.files.map((x) => x.file), `${f.id}-LICENSE.txt`]) fs.copyFileSync(path.join(starter, name), path.join(fonts, name));
  }
  if (!picture) return written.sort();
  // and so does the picture of that starter film's flash, with its credit
  const pictures = path.join(kit, 'assets', 'photos', 'starter');
  const photos = path.join(root, 'public', t.ID, 'photos');
  fs.mkdirSync(photos, {recursive: true});
  for (const f of fs.readdirSync(pictures)) {
    if (f === 'credits.json') fs.writeFileSync(path.join(photos, f), `${JSON.stringify({film: t.ID, ...readJson(path.join(pictures, f))}, null, 2)}\n`);
    else fs.copyFileSync(path.join(pictures, f), path.join(photos, f));
  }
  return written.sort();
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {values: o, positionals} = cli(
    `
npm run new -- <id> [--name "Product"] [--bpm 120] [--bars 14] [--act | --picture]

Makes films/<id>: a brief to fill in, a timing on the beat grid, a starter score and a music plan, a placeholder font, and a film of plain blocks that become each other on one stage.
Draw your own in it, step by step as in the skill make-launch-film. <id> is a lower-case folder name. 14 bars at 120 BPM are 28 seconds.

--act makes a film in which one real thing acts out what the product does (docs/act-film.md): ten seconds of two half discs that show how it is built.

--picture makes the third kind, a film that stands on pictures (docs/pictures/README.md): ten seconds in which a product's button is made many, somebody asks for
something and it is done, with one old picture for half a second. Everything in it is replaced.

--bpm must give a whole number of frames per beat at 30 fps (90, 100, 112.5, 120, 150). Fast films sit at 120 to 150.
`,
    {name: {type: 'string'}, bpm: {type: 'string', default: '120'}, bars: {type: 'string'}, act: {type: 'boolean', default: false}, picture: {type: 'boolean', default: false}},
  );
  if (!positionals[0]) die('Name the film: npm run new -- <id> --name "Product"');
  try {
    const files = newFilm({root: ROOT, id: positionals[0], name: o.name, bpm: Number(o.bpm), bars: Number(o.bars ?? (o.picture || o.act ? 5 : 14)), picture: o.picture, act: o.act});
    looked('new', positionals[0]);
    console.log(`films/${positionals[0]}: ${files.length} files, ${(Number(o.bars ?? (o.picture || o.act ? 5 : 14)) * 240) / Number(o.bpm)} seconds long (--bars and --bpm change that).\nNext: ${o.picture ? 'docs/pictures/README.md' : o.act ? 'docs/act-film.md' : 'step 1 in .agents/skills/make-launch-film/SKILL.md'}, and fill in ${rel(path.join(ROOT, 'films', positionals[0], 'brief.md'))}.`);
  } catch (e) {
    die(e.message);
  }
}
