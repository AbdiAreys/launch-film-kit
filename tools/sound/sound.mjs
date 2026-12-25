// The whole sound of a film in one command: npm run sound -- <film>
// Events from timing.ts, then the music, the foley, the mix, the master, and a check of every cue against the picture.
// It never spends money: generated music and effects are made by compose.mjs and sfx.mjs, which ask first.
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync} from 'node:fs';
import {join, relative, resolve} from 'node:path';
import {flags} from './eleven.mjs';
import {REPO, die, loadFilm, paths, rel} from './film.mjs';

const HELP = `npm run sound -- <film> [--score elevenlabs | samples | track:<file>] [--foley takes | models] [--take N]

Makes the film's sound and puts the finished mix in public/<film>/audio/mix.flac, where the film plays it from.

--score   where the music comes from
            elevenlabs   a take you made with compose.mjs, cut to the film's bars (conform.json)
            samples      films/<film>/sound/score.json, played on the CC0 recordings in assets/samples. No key needed
            track:FILE   your own or a licensed track, cut to the film's bars (conform.json)
          Left out: elevenlabs when ELEVENLABS_API_KEY is set and the film has takes, otherwise samples.
--take    which ElevenLabs take, instead of "pick" in music-plan.json
--foley   takes: the effect takes that sfx.json picks, and models for the rest. models: every sound from foley.json.
          Left out: takes with elevenlabs or a track, models with samples.

A film with a voice-over has films/<film>/sound/voice.json, spoken by npm run voice; the music makes room for it.

This command never spends credits. To make takes (each prints its price first and needs --yes):
  node tools/sound/compose.mjs <film> --takes 3
  node tools/sound/sfx.mjs <film>`;

const argv = process.argv.slice(2);
if (!argv.length || argv.includes('--help') || argv.includes('-h')) {
  console.log(HELP);
  process.exit(argv.length ? 0 : 1);
}
const a = flags(argv, {score: String, foley: String, take: Number});
if (a._.length !== 1) die(`Name one film.\n\n${HELP}`);
const film = await loadFilm(a._[0]);
const id = film.film;
const p = paths(id);
const sound = (name) => join(p.sound, name);

const run = (label, cmd, args, ok = [0]) => {
  console.log(`\n${label}`);
  const r = spawnSync(cmd, args, {cwd: REPO, stdio: 'inherit', windowsHide: true});
  if (r.error?.code === 'ENOENT') die(`${cmd} is not installed, or not on the PATH. "npm run doctor" says how to get it.`);
  if (r.error) die(`${cmd}: ${r.error.message}`);
  if (!ok.includes(r.status)) die(`Stopped: ${label.toLowerCase()} failed.`);
  return r.status;
};
const py = (label, script, args, ok) => run(label, 'uv', ['run', '--quiet', `tools/sound/${script}`, ...args], ok);
const need = (file, why) => existsSync(file) || die(`No ${rel(file)}. ${why}`);

// where the music comes from
const musicDir = join(p.takes, 'music');
const takes = existsSync(musicDir) ? readdirSync(musicDir).filter((f) => /^take-\d+\.(mp3|opus|wav)$/.test(f)).sort((x, y) => parseInt(x.slice(5)) - parseInt(y.slice(5))) : [];
const planned = existsSync(sound('music-plan.json'));
const keyed = Boolean(process.env.ELEVENLABS_API_KEY);
let score = a.score;
if (!score) {
  score = keyed && planned && takes.length ? 'elevenlabs' : 'samples';
  const why = score === 'elevenlabs' ? `the key is set and there are ${takes.length} take(s)`
    : takes.length ? 'ELEVENLABS_API_KEY is not set; your takes still work with --score elevenlabs'
    : keyed && planned ? `no takes yet: node tools/sound/compose.mjs ${id} --takes 3` : 'no ElevenLabs takes';
  console.log(`Music: ${score} (${why})`);
}
const track = score.startsWith('track:') ? resolve(score.slice(6)) : undefined;
if (!track && !['elevenlabs', 'samples'].includes(score)) die(`--score ${score}: use elevenlabs, samples or track:<file>`);
if (a.take != null && score !== 'elevenlabs') die('--take only goes with --score elevenlabs');
const foley = a.foley ?? (score === 'samples' ? 'models' : 'takes');
if (!['takes', 'models'].includes(foley)) die(`--foley ${foley}: use takes or models`);
if (a.foley == null && foley === 'models' && existsSync(sound('sfx.json')) && /"pick"/.test(readFileSync(sound('sfx.json'), 'utf8'))) console.log('Effects: modelled. sfx.json picks takes, and they are NOT used: add --foley takes to hear them.');
need(sound('cues.json'), 'It says which sound plays on which event; the format is at the top of tools/sound/mix.py.');
need(sound('foley.json'), 'It lists the sounds to model; the format is at the top of tools/sound/foley.py.');

run('Events', process.execPath, ['tools/sound/events.mjs', id]);

let bed = join(p.work, 'bed.wav');
if (score === 'samples') {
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
py('Foley', 'foley.py', [rel(sound('foley.json')), rel(folder), ...picks]);

// 3 means the mix is made but a cue is late, buried or missing
const status = py('Mix', 'mix.py', [id, '--bed', rel(bed)], [0, 3]);

// FLAC, not AAC: an AAC encoder puts about 21 ms of silence in front, and not every player takes it off again.
mkdirSync(p.public, {recursive: true});
const out = join(p.public, 'mix.flac');
run('Delivery', 'ffmpeg', ['-hide_banner', '-v', 'error', '-y', '-i', rel(join(p.out, 'mix.wav')), '-af', 'aresample=osf=s16:dither_method=triangular', '-c:a', 'flac', '-compression_level', '12', rel(out)]);
for (const f of ['mix.m4a', 'mix.wav']) if (existsSync(join(p.public, f))) rmSync(join(p.public, f));
const made = Object.values(JSON.parse(readFileSync(join(folder, 'index.json'), 'utf8')));
const taken = made.filter((f) => f[0].from === 'take').length;
console.log(`${rel(out)}: ${(statSync(out).size / 1e6).toFixed(1)} MB. Music: ${track ? rel(track) : score === 'samples' ? 'score.json on assets/samples' : 'an ElevenLabs take'}. Effects: ${made.length - taken} modelled, ${taken} from takes.`);
// The mix is only half of it: say here whether the score builds, because nobody runs a second command for it.
console.log('\nArc');
const arc = spawnSync(process.execPath, [join('tools', 'cli', 'arc.mjs'), id], {cwd: REPO, encoding: 'utf8'});
console.log(`${arc.stdout ?? ''}${arc.stderr ?? ''}`.trim() || 'arc said nothing: run npm run arc yourself');
const flat = /^ERROR/m.test(arc.stdout ?? '');
if (track || score === 'elevenlabs' || taken) console.log('This mix holds audio that is not CC0. Check its licence before you put the file in a public repo.');
if (status) die(`\nThe mix is made, but the lines above marked OFF FRAME, INAUDIBLE, NO SOUND, UNCLEAR or NOT SPOKEN need fixing in ${rel(p.sound)}.`);
if (flat) die(`\nThe mix is made and in time, but the ERROR lines under Arc need fixing in ${rel(p.sound)}.`);
