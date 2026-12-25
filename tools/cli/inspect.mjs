// npm run inspect -- shots|board|zoom <video>: the one way an agent looks at a video. A model that can watch goes first and says where to look;
// the storyboard shows the whole arc on two sheets at most; a close look holds twenty frames at most. The ceilings are in tools/inspect/plan.mjs.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {CAPS, keepAt, readScenes, readShots, shotsPrompt, storyTimes, zoomPlan, zoomRefusal} from '../inspect/plan.mjs';
import {cutClip} from '../study/clips.mjs';
import {createEngine, normalizeEngineName, onPath, scrub} from '../study/gemini.mjs';
import {ensureDir, ffmpegOk, filterEscape, findFont, probe, readJson, slug, writeJson, writeText} from '../study/lib.mjs';
import {checkSlate, makeSlate, slateInstruction} from '../study/slate.mjs';
import {ROOT, cli, die, rel} from './lib.mjs';

const {values: o, positionals} = cli(
  `
npm run inspect -- <shots|board|zoom> <video> [options]

The only way to look at a video here. In this order:

  shots <video>    a model that can watch and hear (Gemini Helium) sees the whole film first and writes a timed shot list: every shot, the
                   hits of sound and picture, and the 2 or 3 moments worth seeing frame by frame
  board <video>    the whole arc as pictures: scene changes and the middles of long shots, small, on 1 or 2 sheets of ${CAPS.sheet}
  zoom <video> --start 3.2 --end 4.6 [--fps 12]
                   a close look at one flagged moment, on one sheet: ${CAPS.zoom} frames at most, or it stops and says what to ask for

Of a film by somebody else only what the shot list flagged can be zoomed into, ${CAPS.zooms} times. Your own render (out/<film>/) can be zoomed into
anywhere, with the same ceiling on frames. No option raises a ceiling. Everything is kept in out/inspect/<video>/ and asked for once.

  --fps n          zoom: frames a second, 10 unless you say so
  --engine name    shots: antigravity (Gemini Helium through the Antigravity CLI, the default when it is installed), gemini (GEMINI_API_KEY),
                   or app: writes the clip and the prompt, to attach by hand
  --model id       shots: another model for that engine
  --reply file     shots: read an answer that was saved from an app
  --fresh          shots: ask again, which also gives the ${CAPS.zooms} close looks back
`,
  {start: {type: 'string'}, end: {type: 'string'}, fps: {type: 'string'}, engine: {type: 'string'}, model: {type: 'string'}, reply: {type: 'string'}, fresh: {type: 'boolean'}},
);

const [mode, named] = positionals;
if (!['shots', 'board', 'zoom'].includes(mode) || !named) die('Say what to do and with which video: npm run inspect -- shots|board|zoom <video>. --help shows the order.');
const file = path.resolve(named);
if (!fs.existsSync(file)) die(`There is no ${named}.`);

const HELIUM = 'gemini-helium-medium';
const stat = fs.statSync(file);
const dir = path.join(ROOT, 'out', 'inspect', `${slug(path.basename(file))}-${crypto.createHash('sha1').update(`${file}|${stat.size}|${Math.round(stat.mtimeMs)}`).digest('hex').slice(0, 6)}`);
const at = (f) => path.join(dir, f);
const film = rel(file).match(/^out\/([\w-]+)\//)?.[1];
const ours = Boolean(film) && fs.existsSync(path.join(ROOT, 'films', film));

const stamp = (from = 0, size = 15) => {
  let font;
  try {
    font = findFont();
  } catch {
    return ''; // the times are printed as well
  }
  const t = `(t+${from})`;
  return `,drawtext=fontfile='${filterEscape(font)}':text='%{eif\\:trunc(${t})\\:d}.%{eif\\:mod(trunc(${t}*100+0.5)\\,100)\\:d\\:2}':x=6:y=6:fontsize=${size}:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=4`;
};
const tall = (info) => info.height > info.width;

const show = (list) => {
  for (const s of list.shots) console.log(`${s.start}-${s.end}  ${s.what}${s.into ? `  >  ${s.into}` : ''}`);
  if (list.hits.length) console.log(`\nHits${list.heard === false ? ' (it miscounted the test beeps, so its ears are not proven: check each one with a measurement)' : ''}`);
  for (const h of list.hits) console.log(`${h.t}  ${h.sound}  |  ${h.picture}`);
  console.log('\nLook closer at');
  for (const m of list.moments) console.log(`--start ${m.start} --end ${m.end}  ${m.what}${m.why ? `: ${m.why}` : ''}`);
};

const shots = async (info) => {
  const saved = readJson(at('shots.json'));
  if (saved && !o.fresh && !o.reply) return show(saved);
  const engineName = normalizeEngineName(o.engine ?? (onPath('agy', process.env) ? 'antigravity' : process.env.GEMINI_API_KEY ? 'gemini' : 'app'));
  if (engineName === 'astra') die('The shot list comes from a model that is given the whole film: antigravity, gemini or app.');
  let slate = readJson(at('slate.json'));
  if (!slate || !fs.existsSync(at('clip.mp4'))) {
    const made = makeSlate();
    slate = {code: made.code, beeps: info.hasAudio ? made.beeps : null};
    fs.rmSync(at('clip.mp4'), {force: true});
    await cutClip(file, info, {index: 1, start: 0.5 / info.fps, end: info.duration, length: info.duration}, at('clip.mp4'), {slate: {...slate, hasAudio: info.hasAudio}});
    writeJson(at('slate.json'), slate);
  }
  const prompt = `${shotsPrompt(info)}\n\n${slateInstruction(slate)}`;
  let raw;
  if (o.reply) raw = fs.readFileSync(path.resolve(o.reply), 'utf8');
  else if (engineName === 'app') {
    writeText(at('prompt.md'), `${prompt}\n`);
    console.log(`Attach ${rel(at('clip.mp4'))} in the Gemini app with ${rel(at('prompt.md'))}, save the answer, then: npm run inspect -- shots "${named}" --reply <file>`);
    return undefined;
  } else {
    const engine = createEngine({name: engineName, model: o.model ?? (engineName === 'antigravity' ? HELIUM : undefined), workDir: dir, say: (m) => console.error(m)});
    raw = await engine.ask({id: 'shots', label: 'shot list', parts: [{type: 'video', path: at('clip.mp4'), fps: Math.min(24, info.fps), layers: info.hasAudio ? ['frames', 'audio'] : ['frames'], label: 'the film'}, {type: 'text', text: prompt}]});
  }
  writeText(at('shots.txt'), `${raw}\n`);
  const seen = checkSlate(raw, slate);
  if (!seen.saw) die(`The answer does not name the code on the clip's last card, so nothing proves that the film was watched. It is in ${rel(at('shots.txt'))}. Run it again, or use another --engine.`, 3);
  const list = {video: file, duration: info.duration, heard: info.hasAudio ? seen.heard === true : null, ...readShots(seen.text, info.duration)};
  writeJson(at('shots.json'), list);
  writeJson(at('looks.json'), []);
  return show(list);
};

const board = async (info) => {
  const saved = readJson(at('board.json'));
  if (!saved) {
    const scan = await ffmpegOk(['-i', file, '-an', '-vf', `scale=320:-2,select='gt(scene,${CAPS.scene})',metadata=print:file=-`, '-f', 'null', '-'], 'scene changes');
    const scenes = readScenes(scan.stdout);
    const times = storyTimes({duration: info.duration, scenes});
    const [cols, w] = tall(info) ? [10, 200] : [5, 384];
    await ffmpegOk(['-y', '-i', file, '-an', '-vf', `select='${keepAt(times)}',scale=${w}:-2${stamp()},tile=${cols}x${CAPS.sheet / cols}:padding=3:color=0x808080`, '-fps_mode', 'passthrough', '-frames:v', String(CAPS.sheets), '-q:v', '3', at('board-%d.jpg')], 'storyboard');
    writeJson(at('board.json'), {scenes: scenes.length, times});
  }
  const b = saved ?? readJson(at('board.json'));
  console.log(`${b.times.length} frames, ${b.scenes} scene change${b.scenes === 1 ? '' : 's'} over ${CAPS.scene}. Read left to right:`);
  for (let i = 0; i * CAPS.sheet < b.times.length; i++) console.log(`${rel(at(`board-${i + 1}.jpg`))}  ${b.times.slice(i * CAPS.sheet, (i + 1) * CAPS.sheet).join(' ')}`);
};

const zoom = async (info) => {
  const plan = zoomPlan({start: Number(o.start), end: Number(o.end), fps: o.fps === undefined ? 10 : Number(o.fps), duration: info.duration, sourceFps: info.fps});
  const looks = readJson(at('looks.json')) ?? [];
  const refused = !ours && zoomRefusal({...plan, list: readJson(at('shots.json')), looks});
  if (refused) die(refused);
  const out = at(`zoom-${plan.start}-${plan.end}-${Number(plan.fps.toFixed(2))}.jpg`);
  const cols = plan.frames <= 4 ? 2 : plan.frames <= 9 ? 3 : 4;
  const [n, w] = tall(info) ? [Math.min(plan.frames, cols * 2), [480, 360, 270][cols - 2]] : [cols, [960, 640, 480][cols - 2]];
  await ffmpegOk(['-y', '-ss', String(plan.start), '-i', file, '-an', '-vf', `fps=${plan.fps},trim=end_frame=${plan.frames},scale=${w}:-2${stamp(plan.start, 17)},tile=${n}x${Math.ceil(plan.frames / n)}:padding=3:color=0x808080`, '-frames:v', '1', '-q:v', '2', out], 'close look');
  if (!looks.some((l) => l.start === plan.start && l.end === plan.end)) writeJson(at('looks.json'), [...looks, {start: plan.start, end: plan.end}]);
  console.log(`${rel(out)}: ${plan.frames} frame${plan.frames === 1 ? '' : 's'}, ${Number(plan.fps.toFixed(2))} a second from ${plan.start} s${ours ? '' : `. Close looks used: ${Math.min(CAPS.zooms, looks.length + (looks.some((l) => l.start === plan.start && l.end === plan.end) ? 0 : 1))} of ${CAPS.zooms}`}`);
};

try {
  const info = await probe(file);
  ensureDir(dir);
  await {shots, board, zoom}[mode](info);
} catch (e) {
  die(scrub(String(e?.message ?? e)));
}
