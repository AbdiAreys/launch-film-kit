// npm run music -- "<words>" ... | use <number> --film <id>: real music with a licence, for a film whose owner has no track. tools/sound/tracks.py searches, downloads and measures; this
// ranks what it found against the film's tempo, and writes the one you choose into films/<film>/sound/track.json, which npm run sound plays from then on.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {rhythm} from '../audit/rhythm.mjs';
import {ROOT, cli, die, filmIds, loadTiming, readJson, rel, which} from './lib.mjs';

const USAGE = `
npm run music -- "<words>" ["<words>" ...] [--film id | --bpm 120] [--more]
npm run music -- fit --film <id>
npm run music -- use <number> --film <id>

Finds real music that you may use, in the Internet Archive (net labels first) and on ccMixter: only CC0 and CC BY, which allow any use, with a credit at most.
It downloads about twenty songs to out/music/, measures them, and lists those that fit the film's tempo. No key, no cost, about a minute.

  words      a kind of music, one pair of quotes for each: "dub techno" "minimal" "deep house" "electro" "idm" "ambient"
  --film     take the tempo from the film's timing.ts
  --more     the next ones for the same words
  fit        takes the plan of fast and slow parts in brief.md ("The rhythm"), looks through every song found so far, and says which passage of which song is quiet where the film
             rests and comes back where it peaks. The passage is one piece, and nothing in it is cut
  use        puts a song of the list into films/<id>/sound/track.json and its credit into credits.md, and after fit the passage into conform.json. npm run sound -- <id> plays it, and
             fetches it again on another computer

Before you use one: npm run listen -- out/music/<file> says what it sounds like.
Open its page too. What somebody else uploaded under a free licence is not always theirs to give away: a remix of a famous song never is.
`;

/** Somebody else's song in new clothes: the licence of the upload says nothing about the song. */
const BORROWED = /\b(rmx|bootleg|mash-?up|cover|vs\.?|unofficial|edit of|acapella)\b/i;

/** How far a tempo is from the film's, in percent. Half and double time count as the same. */
export const tempoOff = (bpm, film) => Math.min(...[1, 2, 0.5].map((k) => Math.abs((bpm * k) / film - 1))) * 100;

/** The songs worth hearing, the best first. `lets_go` and `tones` are measured in tracks.py: music that somebody played or produced falls back between its sounds and has many tones in it. */
export const rank = (songs, bpm) => {
  const seen = new Set();
  return songs
    .filter((s) => !BORROWED.test(s.title) && s.lets_go >= 7 && s.tones >= 18 && s.beat >= 10)
    .map((s) => ({...s, off: bpm ? tempoOff(s.bpm, bpm) : 0}))
    .filter((s) => !bpm || s.off <= 1)
    .sort((a, b) => Math.round(a.off) - Math.round(b.off) || b.beat * b.lets_go - a.beat * a.lets_go)
    .filter((s) => { const k = `${s.artist} ${s.title}`.toLowerCase(); return !seen.has(k) && seen.add(k); });
};

/** credits.md with this song in it. A film has one: the row of the song before it goes. */
export const credited = (old, song) => {
  const row = creditLine(song);
  if (/^\| Music \|.*$/m.test(old)) return old.replace(/^\| Music \|.*$/m, () => row);
  return `${old.trimEnd()}\n\n| What | Title | By | Licence | Where | Changed |\n| --- | --- | --- | --- | --- | --- |\n${row}\n`;
};

/** The plan as the music is asked for it: a pace for every beat, and the beat on which the peak begins. */
export const wanted = (rows, beat) => {
  const end = rows.at(-1)?.to ?? 0;
  const want = Array.from({length: Math.round(end / beat)}, (_, i) => { const t = (i + 0.5) * beat; return (rows.find((r) => t >= r.from && t < r.to) ?? rows.at(-1)).pace; });
  const top = rows.filter((r) => r.part === 'peak').at(-1) ?? rows.reduce((a, r) => (r.pace > a.pace ? r : a), rows[0]);
  return {want, peak: top ? Math.round(top.from / beat) : 0};
};

/** The passage as conform.json wants it: the film from its first beat to its last, and the bar of the song it begins with. */
export const passage = (beats, bar) => [[beats % 4 ? `1:1-${Math.floor((beats - 1) / 4) + 1}:${((beats - 1) % 4) + 1}` : `1-${beats / 4}`, `${bar}`]];

export const creditLine = (s) => `| Music | "${s.title}" | ${s.artist} | [${s.licence}](${s.licence.startsWith('CC0') ? 'https://creativecommons.org/publicdomain/zero/1.0/' : `https://creativecommons.org/licenses/by/${s.licence.split(' ').at(-1)}/`}) | ${s.page} | cut to the film's length and levelled |`;

const LIST = path.join(ROOT, 'out', 'music', 'list.json');

const main = async () => {
  const {values: o, positionals: words} = cli(USAGE, {film: {type: 'string'}, bpm: {type: 'string'}, more: {type: 'boolean'}});
  if (o.film && !filmIds().includes(o.film)) die(`There is no film "${o.film}" in films/.`);
  if (words[0] === 'use') {
    const s = fs.existsSync(LIST) ? readJson(LIST)[Number(words[1]) - 1] : null;
    if (!s) die('Search first, then name a number of the list: npm run music -- use 2 --film <id>');
    if (!o.film) die('Say which film it is for: --film <id>');
    const {title, artist, licence, page, url, bpm, place} = s;
    const file = path.join(ROOT, 'films', o.film, 'sound', 'track.json');
    fs.mkdirSync(path.dirname(file), {recursive: true});
    fs.writeFileSync(file, `${JSON.stringify({title, artist, licence, page, url, bpm}, null, 2)}\n`);
    if (place) {
      const map = path.join(ROOT, 'films', o.film, 'sound', 'conform.json');
      fs.writeFileSync(map, `${JSON.stringify({...(fs.existsSync(map) ? readJson(map) : {}), map: passage(s.beats, place.bar)}, null, 2)}\n`);
    }
    const credits = path.join(ROOT, 'films', o.film, 'credits.md');
    const old = fs.existsSync(credits) ? fs.readFileSync(credits, 'utf8') : '# Credits\n';
    fs.writeFileSync(credits, credited(old, s));
    console.log(`${rel(file)} names it, and ${rel(credits)} credits it.\nNext: ${place ? `npm run sound -- ${o.film}` : `npm run beats -- ${s.file} --film ${o.film} --write`}`);
    return;
  }
  if (words[0] === 'fit') {
    if (!o.film) die('Say which film it is for: --film <id>');
    const rows = rhythm(fs.readFileSync(path.join(ROOT, 'films', o.film, 'brief.md'), 'utf8'));
    if (!rows.length || rows.some((r) => !(r.to > r.from) || !r.pace)) die('"The rhythm" in brief.md is not finished. The music is looked for by it: docs/rhythm.md, "The plan".');
    const {bpm} = (await loadTiming(o.film)).TIMING.grid;
    const all = path.join(ROOT, 'out', 'music', 'found.json');
    const list = rank(fs.existsSync(all) ? readJson(all) : [], bpm).filter((s) => s.off <= 0.3); // further off, and every bar has to be cut to stay with the film
    if (!list.length) die('No song at this tempo yet. Search first: npm run music -- "dub techno" "minimal" --film <id>');
    const {want, peak} = wanted(rows, 60 / bpm);
    const ask = path.join(ROOT, 'out', 'music', 'ask.json');
    fs.writeFileSync(ask, JSON.stringify({want, peak, bpm, files: list.map((s) => s.file)}));
    console.log(`${want.length} beats, looked for in ${list.length} songs at ${bpm} BPM. This takes about a minute.\n`);
    const r = spawnSync(which('uv') ?? 'uv', ['run', '--quiet', 'tools/sound/tracks.py', '--fit', ask], {cwd: ROOT, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 26});
    if (r.status !== 0) die('The songs could not be measured.');
    const places = JSON.parse(r.stdout);
    const best = list.flatMap((s, i) => (places[i] ?? []).map((place) => ({...s, place, beats: want.length}))).sort((a, b) => b.place.score - a.place.score).slice(0, 12);
    fs.writeFileSync(LIST, JSON.stringify(best, null, 1));
    console.log('     fits   returns  from');
    best.forEach((s, i) => console.log(`${String(i + 1).padStart(3)}  ${s.place.fits.toFixed(2)}  ${`${s.place.returns} dB`.padStart(8)}  bar ${s.place.bar} (${Math.floor(s.place.at / 60)}:${String(Math.floor(s.place.at % 60)).padStart(2, '0')})  ${s.licence}  ${s.artist}: ${s.title}`));
    console.log('\nfits: 1 goes up and down exactly with the plan, 0 has nothing to do with it. returns: how much louder it is when the peak begins.\nUnder 0.4 look further: other words, or --more. Then: npm run music -- use <number> --film <id>');
    return;
  }
  if (!words.length) die('Say what kind of music: npm run music -- "dub techno" --film <id>');
  const bpm = o.bpm ? Number(o.bpm) : o.film ? (await loadTiming(o.film)).TIMING.grid.bpm : null;
  const uv = which('uv');
  if (!uv) die('uv is not installed. Install: https://docs.astral.sh/uv/');
  const found = path.join(ROOT, 'out', 'music', 'found.json');
  const turn = path.join(ROOT, 'out', 'music', 'turn.json');
  const key = words.join('|');
  const skip = o.more && fs.existsSync(turn) ? (readJson(turn)[key] ?? 0) : 0;
  const r = spawnSync(uv, ['run', '--quiet', 'tools/sound/tracks.py', ...words, '--n', '16', '--skip', String(skip)], {cwd: ROOT, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'inherit']});
  if (r.status !== 0) die('The search did not finish. Is this computer online?');
  const {songs, problems} = JSON.parse(r.stdout);
  fs.writeFileSync(turn, JSON.stringify({...(fs.existsSync(turn) ? readJson(turn) : {}), [key]: skip + 16}));
  for (const p of problems) console.log(`  ${p}`);
  const all = readJson(found);
  const list = rank(all, bpm).slice(0, 12);
  fs.writeFileSync(LIST, JSON.stringify(list, null, 1));
  console.log(`${songs.length} songs measured now, ${all.length} in all. ${list.length} fit${bpm ? ` ${bpm} BPM` : ''}:\n`);
  list.forEach((s, i) => console.log(`${String(i + 1).padStart(3)}  ${String(s.bpm).padEnd(7)} ${s.licence.padEnd(10)} ${s.artist}: ${s.title} (${Math.floor(s.seconds / 60)}:${String(s.seconds % 60).padStart(2, '0')})\n      ${s.file}\n      ${s.page}`));
  if (list.length < 3) console.log('\nFew fit. Search other words, or --more. Or choose the music first and give the film its tempo (docs/craft-sound.md).');
  console.log('\nHear what they are like: npm run listen -- <file>. Then: npm run music -- use <number> --film <id>');
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
