// npm run new -- <id> [--name "Product"] [--bpm 120] [--bars 18]: copies templates/film to films/<id> and fills in the
// name, the tempo and the length. The copy is a bare film that renders at once; everything in it is meant to be replaced.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {ROOT, cli, die, readJson, rel} from './lib.mjs';

const TEXT = /\.(ts|tsx|md|json|txt)$/;

/** The words that fill the template's __TOKENS__. Throws an Error with a plain sentence when the choice cannot work. */
export const tokens = ({id, name, bpm, bars}) => {
  if (!/^[a-z][a-z0-9-]{0,30}$/.test(id ?? '')) throw new Error(`"${id ?? ''}" is not a usable film name. Use lower-case letters, digits and dashes, starting with a letter (for example: northwind).`);
  if (!Number.isFinite(bpm) || bpm < 60 || bpm > 180) throw new Error(`${bpm} BPM is not a tempo this kit can use. Pick 90, 100, 112.5, 120 or 150: the beat must be a whole number of frames at 30 fps.`);
  const beat = (30 * 60) / bpm;
  if (!Number.isInteger(beat)) throw new Error(`${bpm} BPM gives a beat of ${beat.toFixed(2)} frames at 30 fps. Pick one with a whole beat: 90, 100, 112.5, 120 or 150.`);
  if (!Number.isInteger(bars) || bars < 5 || bars > 200) throw new Error(`${bars} bars will not work: the starter film needs a whole number from 5 to 200 (18 bars at 120 BPM is 36 seconds).`);
  const bar = beat * 4;
  const title = name || id[0].toUpperCase() + id.slice(1);
  return {
    ID: id,
    NAME: title,
    NAME_JSON: JSON.stringify(title),
    ABOUT_JSON: JSON.stringify(`A starter score for ${title}: marimba, plucked strings, an upright bass, claps and a shaker, in G. Written the way films/press/sound/score.json is; docs/07-sound.md explains every field. Replace it with a tune of the film's own, and give each world its own instruments.`),
    CHORDS_JSON: JSON.stringify(Object.fromEntries(Array.from({length: bars}, (_, i) => [i + 1, i === bars - 1 ? 'G' : ['G', 'D', 'Em', 'C'][i % 4]]))),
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

/** Folders only some films need. `npm run direct -- <film> --init` brings the first; docs/05-blender.md makes the second. Empty forms in every film were read as homework. */
const OPTIONAL = new Set(['direction', 'blender']);

/** Copies `templates/film` from the kit into `<root>/films/<id>`. Returns the files written, relative to the film folder. */
export const newFilm = ({root, kit = ROOT, ...choice}) => {
  const t = tokens(choice);
  const from = path.join(kit, 'templates', 'film');
  const to = path.join(root, 'films', t.ID);
  if (!fs.existsSync(from)) throw new Error('templates/film is missing from this checkout.');
  if (fs.existsSync(to)) throw new Error(`films/${t.ID} already exists. Pick another name, or delete that folder first.`);
  const written = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(path.join(from, dir), {withFileTypes: true})) {
      if (!dir && OPTIONAL.has(e.name)) continue;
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
  return written.sort();
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {values: o, positionals} = cli(
    `
npm run new -- <id> [--name "Product"] [--bpm 120] [--bars 18]

Makes films/<id> from the starter film: three shots (a hook, stand-ins for your things, the end card) that share one plain card, a timing on the beat
grid, a brief to fill in, a starter score, placeholder fonts. It renders as it is. <id> is a lower-case folder name.
--bpm must give a whole number of frames per beat at 30 fps (90, 100, 112.5, 120, 150). Fast films sit at 120 to 150. 18 bars at 120 BPM is 36 seconds.
`,
    {name: {type: 'string'}, bpm: {type: 'string', default: '120'}, bars: {type: 'string', default: '18'}},
  );
  if (!positionals[0]) die('Name the film: npm run new -- <id> --name "Product"');
  try {
    const files = newFilm({root: ROOT, id: positionals[0], name: o.name, bpm: Number(o.bpm), bars: Number(o.bars)});
    console.log(`films/${positionals[0]}: ${files.length} files.\nNext: npm run studio, then fill in ${rel(path.join(ROOT, 'films', positionals[0], 'brief.md'))}. Its fonts are placeholders: choose its own with npm run fonts.`);
  } catch (e) {
    die(e.message);
  }
}
