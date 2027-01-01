// npm run listen -- <film | video or audio file>: ears for an agent that has none. Two open models on this computer say in words what the sound is like, and the numbers of the mix are laid
// beside those of professional launch films. The models are earshot's (https://github.com/Leonxlnx/earshot, MIT), fetched by uv in one fixed version and never part of this kit.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {ROOT, cli, die, filmIds, readJson, rel, which} from './lib.mjs';

export const EARSHOT = 'git+https://github.com/Leonxlnx/earshot@613c86743cc912c1dbbbf7a8c54ac472184b5b05';

const USAGE = `
npm run listen -- <film | video or audio file>

Says in words what a film's sound is like: which kind of music, which mood, which instruments, what makes the noises.
Then it compares loudness, arc, ending and density with professional launch films, and says what to change.
It holds the kind of music against "**Music:**" in the film's brief.md.

It needs uv and no key. The first time it fetches about 1.2 GB of models, and after that it takes half a minute.
It hears what a sound is like, and not whether it is good: that stays with the owner.
npm run qa grades no film whose sound nobody has listened to since it was made.
`;

/** What stock music and toy films sound like. An owner called two such scores too jolly, and the models heard them as "playful children's piano music" (docs/craft-sound.md, "Which music"). */
const JOLLY = /playful|child|quirky|happy|cheerful|cute|funny|ukulele|music box|corporate|christmas/i;

/** From here the model takes a sound for recorded or produced. Five scores that scripts of ours worked out got 0.11 to 0.64, and an owner called them "horrible"; the films with recordings and real music in this kit
 * get 0.92 to 0.96. Electronic music by real artists is harder for it: of 22 passages of eleven songs, 14 got 0.77 and more, 7 got 0.47 to 0.74, and one got 0.29. So a named song has to get only past the second number.
 * What the model says about missing hits is left out: a film has no effects unless its owner asks for them. */
const [REAL, SONG] = [0.77, 0.45];

/** The words that fit best, the best first, of one kind of tag. `z` says how far a word stands out from what it usually gets: under 1.5 it says nothing. */
export const heard = (described, kind, least = 1.5) => (described?.tags?.[kind] ?? []).filter((t) => t.z >= least).map((t) => ({term: t.term, z: t.z}));

/** What the models heard, held against what the brief asked for: a list of findings, empty when nothing speaks against it. `song`: the music is a song or a take with a name, and not a score of the film's own. */
export const heardFindings = (described, critique, brief = '', song = false) => {
  const out = [];
  const asked = /^\*\*Music:\*\*[ \t]*(.*)$/im.exec(brief)?.[1]?.trim() ?? '';
  const jolly = ['music_genre', 'music_mood'].map((k) => heard(described, k)[0]).filter((t) => t && JOLLY.test(t.term));
  if (asked && jolly.length && !JOLLY.test(asked)) out.push(`It sounds like ${jolly.map((t) => `"${t.term}"`).join(' and ')}, and the brief asks for "${asked.slice(0, 60)}". Change the instruments and the tune, not the mix (docs/craft-sound.md, "Which music").`);
  const real = critique?.realness?.p_real;
  if (real < (song ? SONG : REAL)) out.push(`It sounds computed: ${real.toFixed(2)}, where recordings and produced music get ${REAL} and more. ${song ? 'A real artist made this one, and it still does. Take another passage of it, or another song: npm run music -- fit.' : 'Tones that a script works out are thin and never let go, and no mixing mends that. Take real music: npm run music (docs/craft-sound.md, "Which music").'}`);
  for (const a of critique?.actions ?? []) if ((a.weight === 'critical' || a.weight === 'major') && !/^(realness|no salient hits)/i.test(a.action)) out.push(a.action[0].toUpperCase() + a.action.slice(1) + '.');
  return out;
};

const mixOf = (film, root = ROOT) => ['mix.flac', 'mix.wav', 'mix.m4a'].map((n) => path.join(root, 'public', film, 'audio', n)).find((p) => fs.existsSync(p));
/** Whether the film plays a song or a take that has a name, and not a score of its own. */
const songOf = (film, root = ROOT) => ['track.json', 'music-plan.json'].some((n) => fs.existsSync(path.join(root, 'films', film, 'sound', n))) && !fs.existsSync(path.join(root, 'films', film, 'sound', 'make.py'));
const briefOf = (film, root = ROOT) => {
  const file = path.join(root, 'films', film, 'brief.md');
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
};

/** Whether somebody has listened to the mix as it is now, and what spoke against it: what npm run qa asks before anybody grades a film. A film without a mix has nothing to listen to yet. */
export const hearing = (film, root = ROOT) => {
  const mix = mixOf(film, root);
  if (!mix) return [];
  const [said, judged] = ['heard.json', 'heard-beside.json'].map((n) => path.join(root, 'out', film, 'sound', n));
  if (!fs.existsSync(said) || fs.statSync(said).mtimeMs < fs.statSync(mix).mtimeMs) return [{msg: `Nobody has listened to the sound as it is now. You cannot hear it, and this can: npm run listen -- ${film}`}];
  const d = readJson(said);
  return d.failed ? [] : heardFindings(d, fs.existsSync(judged) ? readJson(judged) : null, briefOf(film, root), songOf(film, root)).map((msg) => ({msg}));
};

const ear = (args, failed) => {
  const r = spawnSync(which('uvx') ?? 'uvx', ['--quiet', '--torch-backend', 'cpu', '--from', `earshot[listen] @ ${EARSHOT}`, 'earshot', ...args], {cwd: ROOT, encoding: 'utf8', windowsHide: true, env: {...process.env, PYTHONIOENCODING: 'utf8', HF_HUB_DISABLE_TELEMETRY: '1'}, maxBuffer: 1 << 26});
  if (r.status === 0) return;
  const why = (r.stderr || r.error?.message || '').trim().split('\n').slice(-3).join(' ');
  fs.writeFileSync(failed, `${JSON.stringify({failed: why}, null, 1)}\n`); // a machine that cannot fetch the models may still have its film graded
  die(`The listening models did not run: ${why}`);
};

const main = () => {
  const {positionals} = cli(USAGE);
  if (positionals.length !== 1) die('Name one film or one file: npm run listen -- press');
  const [arg] = positionals;
  const film = filmIds().includes(arg) ? arg : null;
  const file = film ? mixOf(film) : path.resolve(arg);
  if (!file || !fs.existsSync(file)) die(film ? `No mix for ${film} yet: npm run sound -- ${film}` : `There is no film or file named "${arg}".`);
  if (!which('uvx')) die('uv is not installed, so nothing can listen. Install: https://docs.astral.sh/uv/');
  const dir = path.join(ROOT, 'out', film ?? path.basename(file, path.extname(file)), 'sound');
  fs.mkdirSync(dir, {recursive: true});
  const [said, judged] = ['heard.json', 'heard-beside.json'].map((n) => path.join(dir, n));
  console.log(`Listening to ${rel(file)}. The first time this fetches about 1.2 GB.`);
  ear(['describe', file, '--out', said], said);
  ear(['critique', file, '--out', judged], said);
  const d = readJson(said);
  const c = readJson(judged);
  const line = (name, kind, n = 3) => console.log(`  ${name.padEnd(12)}${heard(d, kind).slice(0, n).map((t) => `${t.term} (${t.z.toFixed(1)})`).join(', ') || 'nothing stands out'}`);
  console.log('\nWhat it sounds like (1.5 is clear, 3 is unmistakable):');
  line('music', 'music_genre');
  line('mood', 'music_mood');
  line('instruments', 'instruments');
  line('voice', 'voice', 2);
  line('mix', 'production', 2);
  console.log(`  ${'things'.padEnd(12)}${(d.audioset ?? []).filter((t) => t.p >= 0.15).slice(0, 6).map((t) => `${t.label} ${Math.round(t.p * 100)}%`).join(', ')}`);
  console.log(`\nBeside ${c.profile_n} professional launch films: ${c.in_range} of ${c.scored} measurements are where theirs are.`);
  const found = heardFindings(d, c, film ? briefOf(film) : '', film ? songOf(film) : false);
  for (const f of found) console.log(`  ! ${f}`);
  for (const a of (c.actions ?? []).filter((x) => x.weight !== 'critical' && x.weight !== 'major')) console.log(`  . ${a.action}`);
  console.log(found.length ? `\n${found.length} to change.` : '\nNothing speaks against it. Whether it is good, somebody with ears has to say.');
  process.exitCode = found.length ? 1 : 0;
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
