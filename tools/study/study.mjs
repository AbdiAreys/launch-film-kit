#!/usr/bin/env node
// npm run study -- <film> ref1.mp4 ref2.mp4 ref3.mp4 ref4.mp4 [options]; --help lists them.
// Measures each reference, has a video model watch and listen to it, checks the model against the measurements, compares the films,
// and writes films/<film>/reference-analysis.md. Raw material goes to out/<film>/study/ (never committed).
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {costOf, estimateStudy, fmtTokens, fmtUsd} from './cost.mjs';
import {createEngine, DEFAULT_MODELS, normalizeEngineName, pickEngine, scrub} from './gemini.mjs';
import {ensureDir, probe, slug, writeText} from './lib.mjs';
import {detectCuts, shotStats} from './measure.mjs';
import {planClips} from './clips.mjs';
import {Fatal, factsText, fillPrompt, getReply, movesText, processFilm, renderFilmSection, rowsWithoutTimestamp, sideBySide, demote} from './pipeline.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export function parseArgs(argv) {
  const o = {positional: [], flags: {}};
  const valued = new Set(['engine', 'model', 'fps', 'clip', 'only', 'resolution', 'thinking', 'video', 'round']);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      if (valued.has(k)) {
        if (i + 1 >= argv.length) throw new Error(`--${k} needs a value`);
        o.flags[k] = argv[++i];
      } else o.flags[k] = true;
    } else o.positional.push(a);
  }
  return o;
}

const WHY_FOUR =
  'Four references is the recommended number: one for pace (cut rhythm and shot length), one for type and interface, one for image and emotion, and one for sound or the direct rival in your category. Fewer leave gaps in the comparison; more repeat each other.';

function usage() {
  console.log(`npm run study -- <film> ref1.mp4 ref2.mp4 ref3.mp4 ref4.mp4 [options]

Measures each reference, has a video model watch and listen to it, checks the model against the measurements, compares
the films, and writes films/<film>/reference-analysis.md. It prints what the calls will cost before making any.

  --engine NAME      gemini, astra, antigravity or app (default: from the keys you have set, else app)
  --model ID         another model for that engine
  --fps N            frames a second the model sees, at most 24 (default 24)
  --clip N           seconds per clip, 2 to 60 (default 8; 30 with --engine app)
  --only NAME        one reference, by its file name without the extension
  --resolution R     low, medium or high (default medium)
  --thinking LEVEL   how long the model thinks (default medium)
  --blind            leave the measured cuts out of the prompt, so the model has to find them
  --dry-run          measure and print the estimate; call nothing
  --resume           carry on where the last run stopped (this is also what happens without it)
  --fresh            ask everything again

${WHY_FOUR}`);
}

function printEstimate(est, engineName, model, say) {
  say('\nEstimate (before any call is made):');
  est.steps.forEach((s) => say(`  ${s.name.padEnd(38)} ${String(s.calls).padStart(3)} calls  ~${fmtTokens(s.input)} in  ~${fmtTokens(s.output)} out`));
  say(`  total: ${est.calls} calls, ~${fmtTokens(est.inputTokens)} input and ~${fmtTokens(est.outputTokens)} output tokens`);
  if (engineName === 'gemini' || engineName === 'astra') say(`  cost on ${model}: about ${fmtUsd(est.usd)}`);
  else if (engineName === 'antigravity') say('  cost: no key, uses your Google account quota in the Antigravity CLI; the token figures above show how much of it');
  else say('  cost: your ChatGPT or Gemini app plan; nothing is billed by this tool');
}

export async function main(argv, {say = console.log, env = process.env} = {}) {
  const t0 = Date.now();
  const {positional, flags} = parseArgs(argv);
  if (flags.help || positional.length < 2) {
    usage();
    return positional.length < 2 && !flags.help ? 1 : 0;
  }
  const [filmName, ...files] = positional;
  if (!/^[a-z0-9][a-z0-9-]*$/i.test(filmName)) throw new Error(`film name "${filmName}" must be letters, digits and dashes (it becomes a folder name)`);
  if (files.length > 6) throw new Error(`${files.length} references given; 1 to 6 are accepted. ${WHY_FOUR}`);
  for (const f of files) if (!fs.existsSync(f)) throw new Error(`reference file not found: ${f}`);
  if (files.length !== 4) say(`Note: ${files.length} reference${files.length === 1 ? '' : 's'} given. ${WHY_FOUR}`);
  const opts = {
    blind: !!flags.blind, clip: Number(flags.clip ?? 8), fps: Math.min(24, Number(flags.fps ?? 24)), resolution: flags.resolution || 'medium',
  };
  if (!(opts.clip >= 2 && opts.clip <= 60)) throw new Error('--clip must be between 2 and 60 seconds');
  if (!(opts.fps > 0)) throw new Error('--fps must be above 0 and at most 24');
  const engineName = normalizeEngineName(flags.engine || pickEngine(env, {job: 'study'}));
  if (engineName === 'app' && flags.clip === undefined) opts.clip = 30;
  const model = flags.model || DEFAULT_MODELS[engineName];

  const outRoot = path.join(REPO, 'out', filmName, 'study');
  const filmsDir = path.join(REPO, 'films', filmName);
  const used = new Set();
  const refs = files.map((file, i) => {
    let name = slug(path.basename(file));
    while (used.has(name)) name += `-${i + 1}`;
    used.add(name);
    return {index: i + 1, name, file: path.resolve(file), dir: path.join(outRoot, name)};
  });
  let chosen = refs;
  if (flags.only) {
    chosen = refs.filter((r) => r.name === flags.only || String(r.index) === flags.only);
    if (!chosen.length) throw new Error(`--only ${flags.only}: no such reference. Names: ${refs.map((r) => r.name).join(', ')}`);
  }
  say(`Study "${filmName}": ${refs.length} reference(s), engine ${engineName}, model ${model}, ${opts.fps} fps, clips of about ${opts.clip} s${flags['dry-run'] ? ' (dry run)' : ''}`);

  // Quick look for the estimate: facts, cuts, clip plan. No model involved.
  const quick = [];
  for (const r of chosen) {
    const info = await probe(r.file);
    const cuts = await detectCuts(r.file);
    const plan = planClips(info.duration, cuts, opts.clip, info.fps);
    quick.push({name: r.name, duration: info.duration, clips: plan.length, info, cuts});
    if (flags['dry-run']) {
      const st = shotStats(cuts, info.duration);
      say(`  ${r.name}: ${info.width}x${info.height} ${info.fps.toFixed(2)} fps ${info.duration.toFixed(1)} s, ${cuts.length} cuts (avg shot ${st.averageShotLength.toFixed(2)} s), ${plan.length} clips of ${plan.map((c) => c.length.toFixed(1)).join(' / ')} s`);
      if (info.height < 1080) say(`    WARNING: under 1080p`);
      if (info.fps < 23.9) say(`    WARNING: under 24 fps`);
    }
  }
  const est = estimateStudy({films: quick, model, fps: opts.fps, clip: opts.clip, resolution: opts.resolution, compare: !flags.only, engine: engineName === 'astra' ? 'astra' : 'gemini'});
  printEstimate(est, engineName, model, say);
  if (flags['dry-run']) {
    if (engineName === 'gemini') say('\nA key is read from GEMINI_API_KEY only when a real run starts. Nothing was sent.');
    else if (engineName === 'astra') say('\nA key is read from OPENAI_API_KEY only when a real run starts. Nothing was sent.');
    else say('\nNothing was sent.');
    return 0;
  }

  ensureDir(outRoot);
  const engine = createEngine({name: engineName, model, workDir: outRoot, packDir: path.join(outRoot, 'app-pack'), env, thinkingLevel: flags.thinking || 'medium', effort: flags.thinking || 'medium', say});
  const ctx = {engine, say, fresh: !!flags.fresh, pending: [], failures: []};
  const states = [];
  try {
    for (const r of chosen) states.push(await processFilm(ctx, r, opts));
  } catch (e) {
    if (e instanceof Fatal) {
      say(`\nStopped: ${e.message}`);
      return 1;
    }
    throw e;
  }
  const report = () => {
    const u = engine.usage;
    if (engineName === 'gemini' || engineName === 'astra') say(`Real usage: ${u.calls} calls, ${u.input} input and ${u.output} output tokens, about ${fmtUsd(costOf(model, u.input, u.output, {cached: u.cached || 0}))}.`);
    else say(`Real usage: ${u.calls} calls, ${u.input || 'n/a'} tokens reported.`);
    say(`Run time ${((Date.now() - t0) / 60000).toFixed(1)} min.`);
  };
  if (states.some((s) => !s.done)) {
    summarisePending(ctx, outRoot, say);
    report();
    return ctx.pending.length || ctx.failures.length ? 2 : 0;
  }
  if (flags.only) {
    say('\n--only: the comparison and reference-analysis.md are written when every reference is done (run without --only).');
    report();
    return 0;
  }

  // Step 4: compare the films.
  say('\nStep 4: compare the films');
  const replyDir = ensureDir(path.join(outRoot, 'compare'));
  const filmsText = states
    .map((s) => `### ${s.film.name}\nMEASURED:\n${factsText(s.measure)}\n\nWRITE-UP:\n${s.filmText}\n\nSOUND:\n${(s.audioText || '').slice(0, 6000)}`)
    .join('\n\n');
  const vars = {count: states.length, films: filmsText, facts: states.map((s) => `### ${s.film.name}\n${factsText(s.measure)}`).join('\n\n'), moves: states.map((s) => `### ${s.film.name}\n${movesText(s.film.name, s.clipLogs)}`).join('\n\n')};
  const ask = (id, label, prompt) => getReply(ctx, replyDir, {id, label: `${filmName} ${label}`, parts: [{type: 'text', text: prompt}], maxOutputTokens: 32768});
  const principles = states.length >= 2 ? await ask('principles', 'comparison: principles', fillPrompt('compare-principles', vars)) : '_Needs two or more references._';
  const vocabulary = await ask('vocabulary', 'comparison: transition vocabulary', fillPrompt('compare-vocabulary', vars));
  const techniques = await ask('techniques', 'comparison: twenty techniques', fillPrompt('compare-techniques', vars));
  if (principles === null || vocabulary === null || techniques === null) {
    summarisePending(ctx, outRoot, say);
    report();
    return ctx.pending.length || ctx.failures.length ? 2 : 0;
  }

  const docFile = path.join(filmsDir, 'reference-analysis.md');
  const head = [
    `# Reference analysis: ${filmName}`,
    '',
    `Written by \`tools/study/study.mjs\` on ${new Date().toISOString().slice(0, 10)}: ${states.length} reference film(s), engine ${engineName}, model ${model}, ${opts.fps} fps sampling.`,
    '',
    '**How to read this.** Numbers marked "measured" come from software (ffmpeg and tools/sound/analyze.py) and always win. Everything else was written by a model that watched and listened, and it invents details: check any claim you rely on against the frame sheets linked in each film\'s section. The study never mentions the product being made; this document describes the references and nothing else.',
    '',
    '## Comparison',
    '',
    '### Side by side (measured, except the last column)',
    '',
    sideBySide(states),
    '',
    '### Shared principles, what is unique, never do, what not to copy',
    '',
    demote(principles, 3),
    '',
    '### Transition vocabulary (only these moves may be used in the new film)',
    '',
    demote(vocabulary, 3),
    '',
    '### The twenty most reusable techniques',
    '',
    demote(techniques, 3),
  ];
  const sections = states.map((s, i) => renderFilmSection(s, `Film ${i + 1}: ${s.film.name}`, docFile));
  writeText(docFile, head.join('\n') + '\n\n' + sections.join('\n\n') + '\n');
  const bad = rowsWithoutTimestamp(vocabulary);
  say(`\nWrote ${path.relative(REPO, docFile)}`);
  say(`Gate: transition vocabulary ${bad.length ? `HAS ${bad.length} ROW(S) WITHOUT A TIMESTAMP: ask again with --fresh or fix by hand` : 'has a timestamp in every row'}.`);
  states.forEach((s) => say(`Agreement ${s.film.name}: ${(s.agreement.score * 100).toFixed(0)}%${s.bpm ? `, tempo ${s.bpm.status}` : ''}`));
  if (ctx.failures.length) say(`${ctx.failures.length} call(s) failed: ${ctx.failures.map((f) => f.id).join(', ')}`);
  report();
  return bad.length ? 3 : 0;
}

function summarisePending(ctx, outRoot, say) {
  if (ctx.pending.length) {
    say(`\n${ctx.pending.length} prompt pack(s) written to ${path.relative(REPO, path.join(outRoot, 'app-pack'))}/ (attach the files each one names, paste, save the reply where it says), then run the same command again.`);
    ctx.pending.slice(0, 40).forEach((p) => say(`  ${path.basename(p.packFile)}  ->  ${path.relative(REPO, p.replyFile)}`));
  }
  if (ctx.failures.length) {
    say(`\n${ctx.failures.length} call(s) failed (replies already saved are kept; run the same command again to retry only these):`);
    ctx.failures.forEach((f) => say(`  ${f.id}: ${f.error}`));
  }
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
