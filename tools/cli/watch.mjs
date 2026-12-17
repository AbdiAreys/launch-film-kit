#!/usr/bin/env node
// npm run watch -- <video> "<question>" [--from s] [--to s] [--fps n] [--engine name] [--model id]
//                            [--dry-run] [--pack] [--reply file] [--json]
// Ask a video model one question about a clip. Cuts the range, appends a 1.5 s test slate, checks the reply saw the
// slate and heard the beeps, and prints the answer with one line of proof. Answers and packs go to out/watch/<name>/.
import fs from 'node:fs';
import path from 'node:path';
import {cli, die, rel} from './lib.mjs';
import {probe, writeText} from '../study/lib.mjs';
import {createEngine, DEFAULT_MODELS, normalizeEngineName, pickEngine, scrub} from '../study/gemini.mjs';
import {fmtTokens, fmtUsd} from '../study/cost.mjs';
import {checkSlate} from '../study/slate.mjs';
import {
  REPO, WARN_OVER_SECONDS, ensureWatchPack, estimateWatch, parseWatchRange, pickWatchFps, proofLine, proofOk, proofReason, watchName,
} from '../study/watch.mjs';

const USAGE = `
npm run watch -- <video> "<question>" [options]

Ask a video model one question about a clip and prove it really watched and heard it.
The clip ends with a 1.5 s test slate (a large code and a few short beeps). The answer is
accepted only when the model reports the code and beep count it saw and heard.

Arguments:
  <video>            path to the video file
  "<question>"       one question about what happens in the clip

Options:
  --from s           start time in seconds (or m:ss); default 0
  --to s             end time in seconds (or m:ss); default the end of the video
  --fps n            sampling frames a second; default 12, at most the source fps and 24
  --engine name      gemini, astra, antigravity or app (old names api and agy still work);
                     default: gemini or astra from your keys, else app
  --model id         model override for the chosen engine
  --dry-run          print the duration, fps, tokens and estimated cost; send nothing
  --pack             write clip.mp4 and prompt.md to out/watch/<name>/ for attaching by hand
                     in ChatGPT, Codex (GPT-6.3 Astra) or the Gemini app
  --reply file       check a saved reply against that pack's slate instead of calling an API
  --json             print the result as JSON
  --help             show this help

Ranges over ${WARN_OVER_SECONDS} seconds warn: narrow them with --from and --to for reliable detail.
A reply that fails the slate or coverage proof prints the answer to stderr under a warning
and exits with code 3. Answers, proofs and packs are saved in out/watch/<name>/.

Examples:
  npm run watch -- reference.mp4 "What happens in the last five seconds?" --from 55 --to 60
  npm run watch -- reference.mp4 "Describe the opening shot" --engine astra --dry-run
  npm run watch -- reference.mp4 "How does the title arrive?" --pack
  npm run watch -- reference.mp4 "How does the title arrive?" --reply reply.txt
`;

function printPack(pack, videoArg, question) {
  console.log(`Pack written to ${rel(pack.dir)}/`);
  console.log(`  clip:   ${rel(pack.clipFile)}`);
  console.log(`  prompt: ${rel(pack.promptFile)}`);
  console.log('\nOpen the ChatGPT app or Codex (pick GPT-6.3 Astra) or the Gemini app (a model that can watch video and listen).');
  console.log('Attach the clip, paste the prompt, then save the whole reply (including its last SLATE line) to a text file.');
  console.log(`Then run: npm run watch -- "${videoArg}" "${question}" --reply <reply file>`);
}

async function main(argv) {
  const {values, positionals} = cli(USAGE, {
    from: {type: 'string'},
    to: {type: 'string'},
    fps: {type: 'string'},
    engine: {type: 'string'},
    model: {type: 'string'},
    'dry-run': {type: 'boolean'},
    pack: {type: 'boolean'},
    reply: {type: 'string'},
    json: {type: 'boolean'},
  }, argv);
  if (positionals.length < 2) die('Give a video file and a one-sentence question. Run it with --help to see examples.');
  const videoArg = positionals[0];
  const question = positionals.slice(1).join(' ').trim();
  if (!question) die('Give a question in quotes after the video file.');
  const video = path.resolve(process.cwd(), videoArg);
  if (!fs.existsSync(video)) die(`Video file not found: ${videoArg}`);
  const info = await probe(video);
  const {from, to, length} = parseWatchRange(values, info.duration);
  if (length > WARN_OVER_SECONDS) {
    console.error(`Warning: this range is ${length.toFixed(1)} s long, over ${WARN_OVER_SECONDS} s. Narrow it with --from and --to for reliable detail.`);
  }
  const fps = pickWatchFps(values.fps, info.fps);
  const name = watchName(video, question);
  const dir = path.join(REPO, 'out', 'watch', name);

  if (values['dry-run']) {
    const engineName = normalizeEngineName(values.engine || pickEngine(process.env, {job: 'watch'}));
    const model = values.model || DEFAULT_MODELS[engineName];
    const est = estimateWatch({length, fps, engineName, model});
    console.log(`Watch ${path.basename(video)} ${from.toFixed(2)}-${to.toFixed(2)} s (${length.toFixed(1)} s) at ${Number(fps.toFixed(2))} fps, engine ${engineName}, model ${model} (dry run)`);
    console.log(`Estimate: ~${fmtTokens(est.inputTokens)} input and ~${fmtTokens(est.outputTokens)} output tokens over about ${est.calls} calls.`);
    if (engineName === 'gemini' || engineName === 'astra') console.log(`  cost on ${model}: about ${fmtUsd(est.usd)}`);
    else if (engineName === 'antigravity') console.log('  cost: no key, uses your Google account quota in the Antigravity CLI; note watch needs gemini, astra or app for a slate proof');
    else console.log('  cost: your ChatGPT or Gemini app plan; nothing is billed by this tool');
    if (engineName === 'gemini') console.log('\nA key is read from GEMINI_API_KEY only when a real run starts. Nothing was sent.');
    else if (engineName === 'astra') console.log('\nA key is read from OPENAI_API_KEY only when a real run starts. Nothing was sent.');
    else console.log('\nNothing was sent.');
    return 0;
  }

  // Saved reply from a pack: no key or network needed.
  if (values.reply) {
    let pack;
    if (values.pack) {
      pack = await ensureWatchPack({video, question, info, from, to, fps, dir});
    } else {
      const metaFile = path.join(dir, 'pack.json');
      const slateFile = path.join(dir, 'clip.json');
      const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : null;
      const slate = fs.existsSync(slateFile) ? JSON.parse(fs.readFileSync(slateFile, 'utf8')) : null;
      if (!meta || !slate || !fs.existsSync(path.join(dir, 'clip.mp4'))) {
        die(`No pack found in ${rel(dir)}/. Run once with --pack to write the clip and prompt, then attach them and save the reply.`);
      }
      pack = {dir, clipFile: path.join(dir, 'clip.mp4'), promptFile: path.join(dir, 'prompt.md'), meta, slate};
    }
    const replyPath = path.resolve(process.cwd(), values.reply);
    if (!fs.existsSync(replyPath)) die(`Reply file not found: ${values.reply}`);
    const raw = fs.readFileSync(replyPath, 'utf8');
    const check = checkSlate(raw, pack.slate);
    const hasAudio = pack.meta?.hasAudio ?? info.hasAudio;
    const coverage = null; // the app chose its own frames, and nobody can see which
    const proof = proofLine({check, slate: pack.slate, coverage, hasAudio, sampling: 'the app does not say how many frames it read'});
    const ok = proofOk({check, coverage, hasAudio});
    writeText(path.join(dir, 'answer.md'), check.text + (check.text.endsWith('\n') ? '' : '\n'));
    writeText(path.join(dir, 'proof.txt'), proof + '\n');
    if (values.json) {
      const obj = {ok, answer: check.text, proof};
      if (ok) {
        console.log(JSON.stringify(obj, null, 2));
        return 0;
      }
      console.error(`Warning: proof failed: ${proofReason({check, coverage, hasAudio})}. The answer is not proven to come from this clip.`);
      console.error(JSON.stringify(obj, null, 2));
      return 3;
    }
    if (ok) {
      console.log(check.text);
      console.log(proof);
      return 0;
    }
    console.error(`Warning: proof failed: ${proofReason({check, coverage, hasAudio})}. The answer below is not proven to come from this clip.`);
    console.error(check.text);
    console.error(proof);
    return 3;
  }

  if (values.pack) {
    const pack = await ensureWatchPack({video, question, info, from, to, fps, dir});
    printPack(pack, videoArg, question);
    return 0;
  }

  const engineName = normalizeEngineName(values.engine || pickEngine(process.env, {job: 'watch'}));
  if (engineName === 'antigravity') die('antigravity reads stills only and cannot prove a video slate. Use gemini, astra or app.');
  const model = values.model || DEFAULT_MODELS[engineName];
  const pack = await ensureWatchPack({video, question, info, from, to, fps, dir});
  if (engineName === 'app') {
    printPack(pack, videoArg, question);
    return 0;
  }

  const est = estimateWatch({length, fps, engineName, model});
  console.error(`Asking ${model}, about ${fmtUsd(est.usd)} (--dry-run shows this without asking).`);

  const engine = createEngine({
    name: engineName, model, workDir: dir, packDir: path.join(dir, 'app-pack'), env: process.env,
    thinkingLevel: 'medium', effort: 'medium', say: (m) => console.error(m),
  });
  const prompt = buildPromptFromPack(pack);
  const parts = [
    {
      type: 'video', path: pack.clipFile, fps, resolution: 'medium',
      layers: info.hasAudio ? ['frames', 'audio'] : ['frames'], label: `the clip, ${length.toFixed(1)} s`,
    },
    {type: 'text', text: prompt},
  ];
  const raw = await engine.ask({id: name, label: `watch: ${question}`, parts});
  const check = checkSlate(raw, pack.slate);
  // Astra asks this machine for every frame, so its coverage is measured. Gemini samples on its own side.
  const coverage = engineName === 'astra' ? engine.lastCoverage['clip-1'] || Object.values(engine.lastCoverage)[0] || null : null;
  const proof = proofLine({check, slate: pack.slate, coverage, hasAudio: info.hasAudio, sampling: `sampling requested at ${Number(fps.toFixed(2))} fps`});
  const ok = proofOk({check, coverage, hasAudio: info.hasAudio});
  writeText(path.join(dir, 'answer.md'), check.text + (check.text.endsWith('\n') ? '' : '\n'));
  writeText(path.join(dir, 'proof.txt'), proof + '\n');
  if (values.json) {
    const obj = {ok, engine: engineName, model, from, to, fps, answer: check.text, proof};
    if (ok) {
      console.log(JSON.stringify(obj, null, 2));
      return 0;
    }
    console.error(`Warning: proof failed: ${proofReason({check, coverage, hasAudio: info.hasAudio})}. The answer is not proven to come from this clip.`);
    console.error(JSON.stringify(obj, null, 2));
    return 3;
  }
  if (ok) {
    console.log(check.text);
    console.log(proof);
    return 0;
  }
  console.error(`Warning: proof failed: ${proofReason({check, coverage, hasAudio: info.hasAudio})}. The answer below is not proven to come from this clip.`);
  console.error(check.text);
  console.error(proof);
  return 3;
}

function buildPromptFromPack(pack) {
  return fs.readFileSync(pack.promptFile, 'utf8').trimEnd();
}

main(process.argv.slice(2)).then(
  (code) => process.exit(code),
  (e) => die(scrub(String(e?.message || e))),
);
