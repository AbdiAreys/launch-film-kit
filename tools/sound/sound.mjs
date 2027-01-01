// The whole sound of a film in one command: npm run sound -- <film>
// Events from timing.ts, then the music, the foley, the mix, the master, and a check of every cue against the picture.
// It never spends money: generated music and effects are made by compose.mjs and sfx.mjs, which ask first.
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {join, relative, resolve} from 'node:path';
import {flags} from './eleven.mjs';
import {REPO, die, loadFilm, paths, rel} from './film.mjs';

const HELP = `npm run sound -- <film> [--plan] [--score track | track:<file> | elevenlabs | own | samples] [--foley takes | models] [--take N]

Makes the film's sound and puts the finished mix in public/<film>/audio/mix.flac, where the film plays it from.

--plan    only checks films/<film>/sound/sfx-plan.json and prints every effect with its frame, its level and its reason. Makes no sound
--score   where the music comes from
            track        the song that films/<film>/sound/track.json names (npm run music), cut to the film's bars (conform.json). Fetched when it is not here
            track:FILE   the owner's own track, cut to the film's bars (conform.json)
            elevenlabs   a take you made with compose.mjs, cut to the film's bars (conform.json)
            own          films/<film>/sound/make.py, which plays recordings (see films/moons). A whole score from computed tones sounds thin: npm run listen finds it
            samples      films/<film>/sound/score.json, played on the CC0 recordings in assets/samples
          Left out: track when the film has a track.json, own when it has a make.py, elevenlabs when ELEVENLABS_API_KEY is set and the film has takes,
          otherwise samples.
--take    which ElevenLabs take, instead of "pick" in music-plan.json
--foley   takes: the effect takes that sfx.json picks, and models for the rest. models: every sound from foley.json.
          Left out: takes with elevenlabs or a track, models with samples or own.

This command never spends credits. To make takes (each prints its price first and needs --yes):
  node tools/sound/compose.mjs <film> --takes 3
  node tools/sound/sfx.mjs <film>`;

const argv = process.argv.slice(2);
if (!argv.length || argv.includes('--help') || argv.includes('-h')) {
  console.log(HELP);
  process.exit(argv.length ? 0 : 1);
}
const a = flags(argv, {plan: Boolean, score: String, foley: String, take: Number});
if (a._.length !== 1) die(`Name one film.\n\n${HELP}`);
const film = await loadFilm(a._[0]);
const id = film.film;
const p = paths(id);
const sound = (name) => join(p.sound, name);
const plan = existsSync(sound('sfx-plan.json')); // the effects of the film, each with its reason; the older films have cues.json and foley.json

const run = (label, cmd, args, ok = [0]) => {
  console.log(`\n${label}`);
  const r = spawnSync(cmd, args, {cwd: REPO, stdio: 'inherit', windowsHide: true});
  if (r.error?.code === 'ENOENT') die(`${cmd} is not installed, or not on the PATH. "npm run doctor" says how to get it.`);
  if (r.error) die(`${cmd}: ${r.error.message}`);
  if (!ok.includes(r.status)) die(`Stopped: ${label.toLowerCase()} failed.`);
  return r.status;
};
const py = (label, script, args, ok) => run(label, 'uv', ['run', '--quiet', `tools/sound/${script}`, ...args], ok);
const need = (file, why) => existsSync(file) ? file : die(`No ${rel(file)}. ${why}`);

if (a.plan) {
  if (!plan) die(`No ${rel(sound('sfx-plan.json'))}. The skill launch-sfx shows one.`);
  run('The plan', process.execPath, ['tools/sound/plan.mjs', id]);
  process.exit(0);
}

// where the music comes from
const musicDir = join(p.takes, 'music');
const takes = existsSync(musicDir) ? readdirSync(musicDir).filter((f) => /^take-\d+\.(mp3|opus|wav)$/.test(f)).sort((x, y) => parseInt(x.slice(5)) - parseInt(y.slice(5))) : [];
const planned = existsSync(sound('music-plan.json'));
const keyed = Boolean(process.env.ELEVENLABS_API_KEY);
let score = a.score ?? (existsSync(sound('track.json')) ? 'track' : existsSync(sound('make.py')) ? 'own' : undefined);
if (!score) {
  score = keyed && planned && takes.length ? 'elevenlabs' : 'samples';
  const why = score === 'elevenlabs' ? `the key is set and there are ${takes.length} take(s)`
    : takes.length ? 'ELEVENLABS_API_KEY is not set; your takes still work with --score elevenlabs'
    : keyed && planned ? `no takes yet: node tools/sound/compose.mjs ${id} --takes 3` : 'no ElevenLabs takes';
  console.log(`Music: ${score} (${why})`);
  if (score === 'samples') console.log(`That is a stand-in, to have some sound from the first minute. The film gets real music: npm run music -- "dub techno" --film ${id}`);
}
const named = score === 'track' ? JSON.parse(readFileSync(need(sound('track.json'), `npm run music -- "dub techno" --film ${id} finds one.`), 'utf8')) : undefined;
const fetched = named && spawnSync('uv', ['run', '--quiet', 'tools/sound/tracks.py', '--fetch', rel(sound('track.json'))], {cwd: REPO, encoding: 'utf8', windowsHide: true});
if (fetched && fetched.status !== 0) die(`The track "${named.title}" could not be fetched from ${named.page}. Is this computer online?`);
const track = named ? resolve(REPO, fetched.stdout.trim().split(/\r?\n/).at(-1)) : score.startsWith('track:') ? resolve(score.slice(6)) : undefined;
if (!track && !['own', 'elevenlabs', 'samples'].includes(score)) die(`--score ${score}: use track, track:<file>, elevenlabs, own or samples`);
if (a.take != null && score !== 'elevenlabs') die('--take only goes with --score elevenlabs');
const foley = a.foley ?? (['own', 'samples'].includes(score) ? 'models' : 'takes');
if (!['takes', 'models'].includes(foley)) die(`--foley ${foley}: use takes or models`);
if (!plan && !existsSync(sound('cues.json'))) die(`No ${rel(sound('sfx-plan.json'))}. It lists every effect with its reason (.agents/skills/launch-sfx/SKILL.md). A film with no effects at all has {"cues": [], "silent": {"main.*": "why"}}.`);
const own = !plan && score === 'own' && !existsSync(sound('foley.json')); // make.py plays every sound, so nothing has to be modelled
if (!own && !plan) need(sound('foley.json'), 'It lists the sounds to model; the format is at the top of tools/sound/foley.py.');

run('Events', process.execPath, ['tools/sound/events.mjs', id]);
if (plan) run('The plan', process.execPath, ['tools/sound/plan.mjs', id]);

mkdirSync(p.work, {recursive: true});
let bed = join(p.work, 'bed.wav');
if (score === 'own') {
  need(sound('make.py'), 'It plays the whole sound of the film. films/moons/sound/make.py is one.');
  run('The film\'s own sound', 'uv', ['run', '--quiet', rel(sound('make.py')), rel(join(p.out, 'events.json')), rel(bed)]);
} else if (score === 'samples') {
  need(sound('score.json'), 'It is the arrangement; the format is at the top of tools/sound/score.py.');
  bed = join(p.work, 'score.wav');
  py('Score', 'score.py', [rel(sound('score.json')), rel(bed), '--events', rel(join(p.out, 'events.json'))]);
} else {
  let file = track;
  if (!track) {
    if (!takes.length) die(`No takes in ${rel(musicDir)}. Make some: node tools/sound/compose.mjs ${id} --takes 3`);
    const pick = a.take ?? (planned ? JSON.parse(readFileSync(sound('music-plan.json'), 'utf8')).pick : undefined);
    const chosen = pick == null ? takes.at(-1) : takes.find((f) => f.startsWith(`take-${pick}.`));
    if (!chosen) die(`There is no take ${pick} in ${rel(musicDir)}. There are: ${takes.join(', ')}`);
    if (pick == null) console.log(`No take is picked yet, so this uses the newest, ${chosen}. Measure them with analyze.py, then write "pick" in music-plan.json.`);
    file = join(musicDir, chosen);
  }
  need(file, 'That is the track you named.');
  py('Music, cut to the film', 'conform.py', [id, relative(REPO, resolve(file)).startsWith('..') ? file : rel(resolve(file)), '--out', rel(bed)]);
}

const folder = join(p.work, 'foley');
const picks = foley === 'takes' && existsSync(sound('sfx.json')) ? ['--takes', rel(join(p.takes, 'sfx')), '--picks', rel(sound('sfx.json'))] : [];
const models = own || plan ? join(p.work, 'foley.json') : sound('foley.json');
if (own) writeFileSync(models, '{"seed": 1, "sounds": {}}\n');
py('Foley', 'foley.py', [rel(models), rel(folder), ...picks]);

// 3 means the mix is made but a cue is late, buried or missing
const status = py('Mix', 'mix.py', [id, '--bed', rel(bed), ...(plan ? ['--cues', rel(join(p.work, 'cues.json'))] : [])], [0, 3]);
if (plan) py('Every effect on its frame', 'marks.py', [id]);

// FLAC, not AAC: an AAC encoder puts about 21 ms of silence in front, and not every player takes it off again.
mkdirSync(p.public, {recursive: true});
const out = join(p.public, 'mix.flac');
run('Delivery', 'ffmpeg', ['-hide_banner', '-v', 'error', '-y', '-i', rel(join(p.out, 'mix.wav')), '-af', 'aresample=osf=s16:dither_method=triangular', '-c:a', 'flac', '-compression_level', '12', rel(out)]);
for (const f of ['mix.m4a', 'mix.wav']) if (existsSync(join(p.public, f))) rmSync(join(p.public, f));
const made = Object.values(JSON.parse(readFileSync(join(folder, 'index.json'), 'utf8')));
const taken = made.filter((f) => f[0].from === 'take').length;
console.log(`${rel(out)}: ${(statSync(out).size / 1e6).toFixed(1)} MB. Music: ${named ? `"${named.title}" by ${named.artist}, ${named.licence}` : track ? rel(track) : score === 'own' ? 'its own make.py' : score === 'samples' ? 'score.json on assets/samples' : 'an ElevenLabs take'}. Effects: ${made.length - taken} modelled, ${taken} from takes.`);
if ((track && !named) || score === 'elevenlabs' || taken) console.log('This mix holds audio that is not CC0. Check its licence before you put the file in a public repo.');
if (status) die(`\nThe mix is made, but the lines above marked OFF FRAME, INAUDIBLE or NO SOUND need fixing in ${rel(sound(plan ? 'sfx-plan.json' : 'cues.json'))}.`);
