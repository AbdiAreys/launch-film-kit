// npm run new -- <id> [--shape tour|screen|words|things] [--name "Product"] [--bpm 120] [--bars 16]: makes films/<id> from templates/film.
// Without a shape the film starts as the boards somebody approved (films/<id>/slate). With one, the copy is a whole film that already moves the way a finished one does, made of the acts in src/engine/acts. Everything the
// product has to bring is in one file, product.tsx, and npm run check fails while any of the made-up content is left in it.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {ROOT, cli, die, readJson, rel} from './lib.mjs';
import {needStart, startOf} from '../start/start.mjs';
import {slateOf} from '../start/boards.mjs';

const TEXT = /\.(ts|tsx|md|json|txt)$/;

/** The four arrangements. `least` is the order of the shots and the fewest bars each can work in; bars beyond those go to `grow`,
 * one after the other, round and round. `chords` are the score's, bar by bar in each shot; `hole` is the event the score falls
 * silent before, as a shot and a beat in it (a function of the bars the shot has): it must be where the picture changes most. */
export const SHAPES = {
  slate: {
    for: 'the boards that were approved, playing in time',
    bpm: 120,
    bars: 13,
    least: {move: 2, use: 5, key: 2, close: 3},
    grow: ['key', 'use', 'move', 'use', 'use', 'key', 'close', 'use', 'move', 'use'],
    chords: {move: ['Em9', 'Cmaj', 'Em9'], use: ['C', 'G', 'Am', 'D'], key: ['Em9'], close: ['G']},
    hole: ['use', (n) => n * 4 - 6],
  },
  tour: {
    for: 'an app or a site, shown working in a real place',
    bpm: 120,
    bars: 14,
    least: {place: 2, find: 2, inside: 1, page: 2, nights: 2, morning: 1, close: 2},
    grow: ['morning', 'find', 'inside', 'page', 'nights', 'close', 'place', 'find', 'page', 'nights'],
    chords: {place: ['Em9', 'Cmaj'], find: ['Em9', 'Cmaj', 'Am', 'D'], inside: ['Cmaj', 'G'], page: ['Em9', 'Cmaj', 'Am', 'D'], nights: ['Am', 'Cmaj', 'Em9', 'D'], morning: ['G', 'C'], close: ['D', 'G', 'G']},
    hole: ['nights', (n) => n * 4 - 2],
  },
  screen: {
    for: 'software with a screen',
    bpm: 120,
    bars: 14,
    least: {press: 2, dive: 3, taut: 1, swap: 2, pile: 1, wall: 1, close: 2},
    grow: ['pile', 'wall', 'swap', 'dive', 'taut', 'close', 'dive', 'pile', 'press', 'swap'],
    chords: {press: ['Em9', 'Cmaj'], dive: ['Em', 'C', 'G', 'D'], taut: ['Em9'], swap: ['C', 'G', 'Am', 'D'], pile: ['Em', 'D'], wall: ['C', 'D'], close: ['G']},
    hole: ['dive', (n) => Math.max(6, n * 4 - 6)],
  },
  words: {
    for: 'an API, a model or a service with no screen',
    bpm: 150,
    bars: 18,
    least: {pile: 3, opens: 1, swap: 2, press: 2, taut: 1, wall: 1, close: 2},
    grow: ['wall', 'pile', 'press', 'swap', 'swap', 'close', 'taut', 'pile', 'close', 'opens'],
    chords: {pile: ['Em9', 'Em9', 'Cmaj', 'D'], opens: ['G'], swap: ['C', 'G', 'Am', 'D'], press: ['Em', 'C', 'D'], taut: ['Em9'], wall: ['C', 'D'], close: ['G']},
    hole: ['press', () => 2],
  },
  things: {
    for: 'something people hold, eat, wear or go to',
    bpm: 120,
    bars: 13,
    least: {swap: 2, pile: 2, opens: 1, dive: 3, taut: 1, wall: 1, close: 2},
    grow: ['wall', 'dive', 'close', 'taut', 'pile', 'swap', 'opens', 'close', 'dive', 'wall'],
    chords: {swap: ['G', 'C', 'Em', 'D'], pile: ['Em', 'D'], opens: ['G'], dive: ['C', 'G', 'Am', 'D'], taut: ['G'], wall: ['C', 'D'], close: ['G']},
    hole: ['dive', (n) => n * 2],
  },
};

const SHORTEST = 24;
const LONGEST = 36;
const secondsOf = (bpm, bars) => (bars * 240) / bpm;
/** The bars that keep a film between 24 and 36 seconds at this tempo. */
export const barsFor = (bpm) => [Math.ceil((SHORTEST * bpm) / 240), Math.floor((LONGEST * bpm) / 240)];

/** The bars of every shot, in order, for a film of `bars`. */
export const layout = (shape, bars) => {
  const {least, grow} = SHAPES[shape];
  const n = {...least};
  const spare = bars - Object.values(least).reduce((a, b) => a + b, 0);
  for (let i = 0; i < spare; i++) n[grow[i % grow.length]]++;
  return n;
};

/** The words that fill the template's __TOKENS__. Throws an Error with a plain sentence when the choice cannot work. */
export const tokens = ({id, name, shape, bpm, bars, move = 90}) => {
  if (!/^[a-z][a-z0-9-]{0,30}$/.test(id ?? '')) throw new Error(`"${id ?? ''}" is not a usable film name. Use lower-case letters, digits and dashes, starting with a letter (for example: northwind).`);
  const list = Object.entries(SHAPES).map(([k, s]) => `${k} (${s.for})`).join(', ');
  if (!shape) throw new Error(`Say what the product is with --shape: ${list}.`);
  if (!Object.hasOwn(SHAPES, shape)) throw new Error(`There is no shape "${shape}". Choose one: ${list}.`);
  const s = SHAPES[shape];
  bpm ??= s.bpm;
  const beat = (30 * 60) / bpm;
  if (!Number.isFinite(bpm) || bpm < 120 || bpm > 150 || !Number.isInteger(beat)) throw new Error(`${bpm} BPM will not work here. Use 120 or 150: a film like this moves at 120 to 150, and the beat must be a whole number of frames at 30 fps.`);
  bars ??= Math.round((s.bars * bpm) / s.bpm);
  const [few, many] = barsFor(bpm);
  if (!Number.isInteger(bars) || bars < few || bars > many) throw new Error(`${bars} bars will not work: at ${bpm} BPM ${Number.isFinite(bars) ? `they last ${secondsOf(bpm, bars).toFixed(1)} s` : 'that is no length'}, and this film is ${SHORTEST} to ${LONGEST} s long. Use ${few} to ${many} bars.`);
  const title = name || id[0].toUpperCase() + id.slice(1);
  const n = layout(shape, bars);
  const places = {};
  const chords = {};
  let from = 1;
  for (const [shot, long] of Object.entries(n)) {
    const S = shot.toUpperCase();
    places[S] = String(from);
    places[`N_${S}`] = String(long);
    places[`L_${S}`] = String(from + long - 1);
    places[`R_${S}`] = long > 1 ? `${from}-${from + long - 1}` : String(from);
    for (let i = 0; i < long; i++) chords[from + i] = s.chords[shot][i % s.chords[shot].length];
    from += long;
  }
  const [shot, beatOf] = s.hole;
  const hole = (Number(places[shot.toUpperCase()]) - 1) * 4 + beatOf(n[shot]);
  const place = (beats) => `${Math.floor(beats / 4) + 1}:${(beats % 4) + 1}`;
  return {
    ID: id,
    NAME: title,
    NAME_JSON: JSON.stringify(title),
    CHORDS_JSON: JSON.stringify(chords),
    BPM: String(bpm),
    BARS: String(bars),
    SECONDS: secondsOf(bpm, bars).toFixed(1),
    END: String(bars + 1),
    MOVE_FRAMES: String(move),
    HOLE: place(hole),
    HOLE_AT: place(hole - 1),
    ...places,
  };
};

export const fill = (text, t) => text.replace(/__([A-Z_0-9]+?)__/g, (m, k) => (k in t ? t[k] : m));

/** A line that hangs for one bar is not touched again, and the mix refuses a sound for an event that never comes. */
const heard = (name, text, t) => (name === 'cues.json' && t.N_TAUT === '1' ? text.replace(/^.*"taut\.knock\.\*".*\r?\n/m, '') : text);

/** Folders that are not copied as they are. `npm run direct -- <film> --init` brings the first; docs/05-blender.md makes the second; of the third, one;
 * `npm run ask` brought the last two before the film was there. */
const APART = new Set(['direction', 'blender', 'shapes', 'explore', 'kit']);

/** The place that the tour and the board "in place" start in: photographs with a free licence, each with its credit. What the film has already is kept. */
export const starterPictures = (root, film, kit = ROOT) => {
  const from = path.join(kit, 'assets', 'pictures', 'starter');
  const to = path.join(root, 'public', film, 'photos');
  fs.mkdirSync(to, {recursive: true});
  const had = fs.existsSync(path.join(to, 'credits.json')) ? readJson(path.join(to, 'credits.json')) : null;
  for (const f of fs.readdirSync(from)) if (!fs.existsSync(path.join(to, f))) fs.copyFileSync(path.join(from, f), path.join(to, f));
  if (had) fs.writeFileSync(path.join(to, 'credits.json'), `${JSON.stringify({...had, photos: {...readJson(path.join(from, 'credits.json')).photos, ...had.photos}}, null, 2)}\n`);
};

/** Copies `templates/film` and one of its shapes from the kit into `<root>/films/<id>`. What the start of the film left there, the answered brief and
 * the fonts of the exploration, is kept. Returns the files written, relative to the film folder. */
export const newFilm = ({root, kit = ROOT, ...choice}) => {
  const start = choice.shape === 'slate' ? startOf(choice.id, root) : null;
  if (start && !start.pick) throw new Error(`Nobody has picked a direction for "${choice.id}", so there is no slate to start from. Next: npm run explore -- ${choice.id}`);
  const slate = start && slateOf(choice.id, start.pick.picked, root);
  const t = tokens({...choice, ...(start?.pick.move ? {move: start.pick.move} : {})});
  const from = path.join(kit, 'templates', 'film');
  const to = path.join(root, 'films', t.ID);
  if (!fs.existsSync(from)) throw new Error('templates/film is missing from this checkout.');
  if (fs.existsSync(path.join(to, 'index.ts'))) throw new Error(`films/${t.ID} already exists. Pick another name, or delete that folder first.`);
  const written = [];
  const copy = (base, dir, skip) => {
    for (const e of fs.readdirSync(path.join(base, dir), {withFileTypes: true})) {
      if (skip?.has(e.name)) continue;
      const p = path.join(dir, e.name);
      if (p === 'brief.md' && fs.existsSync(path.join(to, p))) continue;
      if (e.isDirectory()) {
        copy(base, p);
        continue;
      }
      fs.mkdirSync(path.dirname(path.join(to, p)), {recursive: true});
      if (TEXT.test(e.name)) fs.writeFileSync(path.join(to, p), heard(e.name, fill(fs.readFileSync(path.join(base, p), 'utf8'), t), t));
      else fs.copyFileSync(path.join(base, p), path.join(to, p));
      written.push(p.split(path.sep).join('/'));
    }
  };
  const fontsFile = path.join(to, 'fonts.json');
  const chosen = fs.existsSync(fontsFile) ? readJson(fontsFile).fonts : {};
  fs.mkdirSync(to, {recursive: true});
  copy(from, '', APART);
  copy(path.join(from, 'shapes', choice.shape), '');
  // the approved boards, as the film's own code
  for (const [name, text] of Object.entries(slate ?? {})) {
    fs.mkdirSync(path.join(to, 'slate'), {recursive: true});
    fs.writeFileSync(path.join(to, 'slate', name), text);
    written.push(`slate/${name}`);
  }
  // the placeholder fonts come with the kit, so a new film renders with no network
  const starter = path.join(kit, 'assets', 'fonts', 'starter');
  const fonts = path.join(root, 'public', t.ID, 'fonts');
  fs.mkdirSync(fonts, {recursive: true});
  for (const f of Object.values(readJson(path.join(to, 'fonts.json')).fonts)) {
    for (const name of [...f.files.map((x) => x.file), `${f.id}-LICENSE.txt`]) fs.copyFileSync(path.join(starter, name), path.join(fonts, name));
  }
  // the fonts of the exploration stay, and one called `voice`, `worker` or `detail` takes the placeholder's place
  if (Object.keys(chosen).length) fs.writeFileSync(fontsFile, `${JSON.stringify({fonts: {...readJson(fontsFile).fonts, ...chosen}}, null, 2)}\n`);
  if (slate) return written.sort();
  if (choice.shape === 'tour') {
    starterPictures(root, t.ID, kit);
  }
  // and so do the letters that stretch
  fs.copyFileSync(path.join(starter, 'letters.json'), path.join(to, 'letters.json'));
  fs.copyFileSync(path.join(starter, 'anybody-LICENSE.txt'), path.join(fonts, 'anybody-LICENSE.txt'));
  written.push('letters.json');
  return written.sort();
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {values: o, positionals} = cli(
    `
npm run new -- <id> [--shape slate|tour|screen|words|things] [--name "Product"] [--bpm 120] [--bars 14]

Makes films/<id> from the direction somebody approved. The code of its boards is copied to films/<id>/slate, and the film plays them in time with
a score and foley: the move, the product at work, the one picture, the name. Every shot takes its colours, letters and lines from the slate's LOOK.
What is still to be made is marked PLACEHOLDER, and npm run check fails while a mark is left.

--shape   Left out, it is the slate. The others are whole films about a made-up product, to learn how one moves or to take acts from:
${Object.entries(SHAPES).map(([k, s]) => `            ${k.padEnd(8)}${s.for}: ${Object.keys(s.least).join(', ')}`).join('\n')}
It works only after the start: npm run ask, then npm run explore, then a direction somebody picked (docs/start.md).

--bpm     120 or 150. Left out, it is the shape's own.
--bars    the length: ${barsFor(120).join(' to ')} at 120 BPM (2 s each), ${barsFor(150).join(' to ')} at 150 BPM (1.6 s each). Left out, 26 to 29 s.
`,
    {name: {type: 'string'}, shape: {type: 'string'}, bpm: {type: 'string'}, bars: {type: 'string'}},
  );
  if (!positionals[0]) die('Name the film: npm run new -- <id> --name "Product"');
  needStart(positionals[0], {fresh: true});
  try {
    const files = newFilm({root: ROOT, id: positionals[0], name: o.name, shape: o.shape ?? 'slate', bpm: o.bpm && Number(o.bpm), bars: o.bars && Number(o.bars)});
    console.log(`films/${positionals[0]}: ${files.length} files.\nNext: finish ${rel(path.join(ROOT, 'films', positionals[0], 'brief.md'))}, then work through what is marked PLACEHOLDER. npm run demo -- ${positionals[0]} shows the film as it is.`);
  } catch (e) {
    die(e.message);
  }
}
