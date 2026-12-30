#!/usr/bin/env node
// npm run review -- <film> [options]; --help lists them.
// After a render, a video model watches and listens to the film the way the study watched the references, then acts as a blunt
// senior editor and music supervisor with films/<film>/reference-analysis.md as the standard and films/<film>/brief.md
// as the intent. Writes out/<film>/review/round-N.md. Every claim in it must be checked on frames before anyone acts.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {costOf, fmtUsd} from './cost.mjs';
import {createEngine, DEFAULT_MODELS, normalizeEngineName, pickEngine, scrub} from './gemini.mjs';
import {renderFor} from '../cli/lib.mjs';
import {parseTime, ensureDir, fmtTime, readText, writeText} from './lib.mjs';
import {extractAudio} from './clips.mjs';
import {Fatal, factsText, fillPrompt, getReply, logText, relLink, watchClips} from './pipeline.mjs';
import {parseArgs} from './study.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export function nextRound(dir) {
  const have = fs.existsSync(dir) ? fs.readdirSync(dir).map((f) => f.match(/^round-(\d+)\.md$/)).filter(Boolean).map((m) => Number(m[1])) : [];
  return have.length ? Math.max(...have) + 1 : 1;
}

/** Every distinct film time named in a review, in order: "1:04.2", "0:12", "12.5 s". */
export function namedTimes(text) {
  const out = new Set();
  for (const m of String(text).matchAll(/\b(\d{1,2}:\d{2}(?:\.\d+)?)\b|\b(\d{1,3}(?:\.\d+)?)\s*(?:s|sec|seconds)\b/gi)) {
    const t = parseTime(m[1] || m[2]);
    if (t != null) out.add(Math.round(t * 10) / 10);
  }
  return [...out].sort((a, b) => a - b);
}

/** Markdown lines linking each named time to its contact sheet and the frame sheet of the nearest cut (within 1.5 s). */
export function sheetLinks(times, measure, filmDir, docFile) {
  const rows = ['| time | contact sheet (2 frames a second) | nearest cut and its frame sheet |', '|---|---|---|'];
  for (const t of times) {
    if (t > measure.info.duration + 1) continue;
    const sheets = measure.contactSheets.map((f) => f.replace(/\\/g, '/'));
    const ci = Math.min(measure.contactSheets.length - 1, Math.floor(t / 40));
    const contact = sheets[ci] ? `[${sheets[ci]}](${relLink(docFile, path.join(filmDir, sheets[ci]))})` : '-';
    let best = null;
    for (const s of measure.frameSheets) if (best === null || Math.abs(s.time - t) < Math.abs(best.time - t)) best = s;
    const cut = best && Math.abs(best.time - t) <= 1.5 ? `[${fmtTime(best.time, 3)} f${best.frame}](${relLink(docFile, path.join(filmDir, best.file))})` : 'no cut within 1.5 s: use the contact sheet';
    rows.push(`| ${fmtTime(t, 1)} | ${contact} | ${cut} |`);
  }
  return rows.join('\n');
}

/** The sound-pass sections of the reference analysis, as the audio standard. */
export function referenceSound(analysis, cap = 9000) {
  const lines = String(analysis).split('\n');
  const blocks = [];
  let cur = null;
  let level = 0;
  for (const line of lines) {
    const h = line.match(/^(#{1,6})\s/);
    if (h && /Sound pass over the full audio/.test(line)) {
      cur = [];
      level = h[1].length;
      blocks.push(cur);
    } else if (h && cur && h[1].length <= level) cur = null;
    else if (cur) cur.push(line);
  }
  return (blocks.map((b) => b.join('\n').trim()).join('\n\n') || '(the reference analysis has no sound pass)').slice(0, cap);
}

export async function main(argv, {say = console.log, env = process.env} = {}) {
  const {positional, flags} = parseArgs(argv);
  if (flags.help || positional.length < 1) {
    console.log(`npm run review -- <film> [options]

Has a video model watch and listen to a render the way npm run study does with a reference, and writes what it found
to out/<film>/review/round-N.md. The standard is films/<film>/reference-analysis.md, which npm run study writes; without reference
films it is docs/pictures/level.md.

  --video PATH       the render to review (default: the newest in out/<film>/)
  --round N          the round to write (default: the next one)
  --engine NAME      gemini, astra, antigravity or app (default: from the keys you have set, else app)
  --model ID         another model for that engine
  --fps N            frames a second the model sees, at most 24 (default 24)
  --clip N           seconds per clip (default 8; 30 with --engine app)
  --resolution R     low, medium or high (default medium)
  --thinking LEVEL   how long the model thinks (default medium)
  --fresh            ask everything again`);
    return flags.help ? 0 : 1;
  }
  const filmName = positional[0];
  if (!/^[a-z0-9][a-z0-9-]*$/i.test(filmName)) throw new Error(`film name "${filmName}" must be letters, digits and dashes`);
  const analysisFile = path.join(REPO, 'films', filmName, 'reference-analysis.md');
  const treatmentFile = path.join(REPO, 'films', filmName, 'brief.md');
  // a film with no reference films is held to the kit's own standard
  const own = readText(analysisFile);
  const analysis = own || ['level', 'craft-sound'].map((d) => readText(path.join(REPO, 'docs', `${d}.md`))).join('\n\n');
  const standard = own ? `films/${filmName}/reference-analysis.md` : 'docs/pictures/level.md';
  const treatment = readText(treatmentFile, '(no brief.md for this film)');
  const video = flags.video ? path.resolve(flags.video) : renderFor(filmName);
  if (!video) throw new Error(`there is no render of ${filmName} in out/${filmName}/ yet. Run: npm run demo -- ${filmName}, or pass --video <file>`);
  if (!fs.existsSync(video)) throw new Error(`no such video: ${flags.video}`);
  const reviewDir = ensureDir(path.join(REPO, 'out', filmName, 'review'));
  const round = Number(flags.round || nextRound(reviewDir));
  const outFile = path.join(reviewDir, `round-${round}.md`);
  const opts = {clip: Number(flags.clip ?? 8), fps: Math.min(24, Number(flags.fps ?? 24)), resolution: flags.resolution || 'medium'};
  const engineName = normalizeEngineName(flags.engine || pickEngine(env, {job: 'review'}));
  if (engineName === 'app' && flags.clip === undefined) opts.clip = 30;
  const model = flags.model || DEFAULT_MODELS[engineName];
  say(`Review round ${round} of "${filmName}": ${path.basename(video)}, engine ${engineName}, model ${model}`);

  // The render is measured and watched exactly like a reference, in its own folder per round.
  const work = path.join(reviewDir, `round-${round}-work`);
  const engine = createEngine({name: engineName, model, workDir: work, packDir: path.join(work, 'app-pack'), env, thinkingLevel: flags.thinking || 'medium', effort: flags.thinking || 'medium', say});
  const ctx = {engine, say, fresh: !!flags.fresh, pending: [], failures: []};
  const film = {name: `${filmName}-render`, file: video, dir: work};
  let state;
  try {
    state = await watchClips(ctx, film, opts);
    if (state.clipsDone) {
      const m = state.measure;
      const replyDir = path.join(work, 'replies');
      say('Listening pass (whole audio)');
      const audioFile = await extractAudio(video, path.join(work, 'audio.mp3'));
      const events = [
        `cuts (s): ${m.cuts.map((c) => c.toFixed(2)).join(', ') || 'none'}`,
        ...state.clipLogs.flatMap((l) => l.text).sort((a, b) => a.in - b.in).map((t) => `${fmtTime(t.in, 2)} text arrives: "${t.words}"`),
      ].join('\n');
      const audioPrompt = fillPrompt('review-audio', {duration: m.info.duration.toFixed(1), reference_sound: referenceSound(analysis), treatment: treatment.slice(0, 20000), picture_events: events});
      state.audioText = await getReply(ctx, replyDir, {id: 'listen', label: `${filmName} listening review`, parts: [{type: 'audio', path: audioFile, label: 'the full soundtrack of the render'}, {type: 'text', text: audioPrompt}], maxOutputTokens: 16384});
      if (state.audioText !== null) {
        say('Editor pass (text)');
        const prompt = fillPrompt('review-editor', {facts: factsText(m), log: logText(state.clipLogs), audio: state.audioText, treatment: treatment.slice(0, 30000), analysis: analysis.slice(0, 300000)});
        state.editorText = await getReply(ctx, replyDir, {id: 'editor', label: `${filmName} editor review`, parts: [{type: 'text', text: prompt}], maxOutputTokens: 16384});
      }
    }
  } catch (e) {
    if (e instanceof Fatal) {
      say(`\nStopped: ${e.message}`);
      return 1;
    }
    throw e;
  }
  if (!state.editorText) {
    if (ctx.pending.length) {
      say(`\n${ctx.pending.length} prompt pack(s) written to ${path.relative(REPO, path.join(work, 'app-pack'))}/. Attach the files each names, paste, save the reply where it says, run the same command again.`);
      ctx.pending.forEach((p) => say(`  ${path.basename(p.packFile)}  ->  ${path.relative(REPO, p.replyFile)}`));
    }
    ctx.failures.forEach((f) => say(`  failed ${f.id}: ${f.error}`));
    return 2;
  }

  const m = state.measure;
  const named = namedTimes(state.editorText + '\n' + state.audioText);
  const doc = [
    `# Review round ${round}: ${filmName}`,
    '',
    '> **Check every claim on frames before anyone acts on it.** This review was written by a model (' + `${engineName}, ${model}` + '). It names real things and it also invents. Every timestamp below has frame sheets linked in the last section; look at them first. Measured numbers (cuts, loudness, tempo) win over anything the model says.',
    '',
    `Render: \`${path.basename(video)}\`, ${m.info.width}x${m.info.height}, ${m.info.fps.toFixed(3)} fps, ${m.info.duration.toFixed(2)} s. Standard: \`${standard}\`. Intent: \`films/${filmName}/brief.md\`.`,
    '',
    '## Measured',
    '',
    factsText(m),
    state.agreement ? `\nThe model's shot times agreed with the measured cuts ${(state.agreement.score * 100).toFixed(0)}% of the time (within 2 frames). Trust its timings no more than that.` : '',
    '',
    '## Editor review',
    '',
    state.editorText.replace(/^(#{1,6})\s/gm, (_, h) => '#'.repeat(Math.min(6, h.length + 1)) + ' '),
    '',
    '## Listening review',
    '',
    state.audioText.replace(/^(#{1,6})\s/gm, (_, h) => '#'.repeat(Math.min(6, h.length + 1)) + ' '),
    '',
    '## Frame sheets for every time named above',
    '',
    sheetLinks(named, m, work, outFile),
    '',
    `All cut sheets: ${m.frameSheets.map((s) => `[${fmtTime(s.time, 2)}](${relLink(outFile, path.join(work, s.file))})`).join(' · ')}`,
    '',
  ];
  writeText(outFile, doc.join('\n'));
  const u = engine.usage;
  say(`\nWrote ${path.relative(REPO, outFile)}`);
  say(
    engineName === 'gemini' || engineName === 'astra'
      ? `Real usage: ${u.calls} calls, ${u.input} in, ${u.output} out tokens, about ${fmtUsd(costOf(model, u.input, u.output, {cached: u.cached || 0}))}.`
      : `Real usage: ${u.calls} calls.`,
  );
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (e) => {
      console.error(`Error: ${scrub(String(e.message || e))}`);
      process.exit(1);
    },
  );
}
