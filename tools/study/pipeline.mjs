// The per-film pipeline shared by study.mjs and review.mjs: measure, clip logs, sound pass, film pass, check, render.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  agreement, audioTable, checkBpm, countWords, motionTable, normalizeClipLog, parseBpm, parseJsonReply, shotBoundaries, shotTable, textTable,
} from './check.mjs';
import {clipName, cutClip, extractAudio, planClips} from './clips.mjs';
import {fmtTime, ensureDir, pool, probe, readJson, readText, writeJson, writeText} from './lib.mjs';
import {describeMeasure, makeClipSheets, measureFilm} from './measure.mjs';
import {PendingReply} from './gemini.mjs';
import {checkSlate, makeSlate, slateInstruction} from './slate.mjs';

const PROMPTS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'prompts');

export function fillPrompt(name, vars) {
  const text = fs.readFileSync(path.join(PROMPTS, `${name}.md`), 'utf8');
  return text.replace(/\{\{(\w+)\}\}/g, (_, k) => (vars[k] === undefined ? `{{${k}}}` : String(vars[k])));
}

export class Fatal extends Error {}

function slateProblem(chk) {
  if (!chk.saw) return 'the slate code was missing or wrong';
  if (chk.heard === false) return 'the beep count was wrong';
  return 'the slate check failed';
}

const SLATE_RETRY_HINT =
  'Your last reply did not prove you watched this clip to the end. Answer again and follow the slate instruction exactly: after your answer, on a last line of its own, write the SLATE line with the code you saw and the number of beeps you heard (or none).';

/**
 * ctx: {engine, say, fresh, pending: [], failures: []}.
 * Returns the reply text (with a checked SLATE line removed), or null when the reply is not there yet (app engine)
 * or the call failed (recorded in ctx.failures). When slate is given, a reply is checked before it is accepted or saved.
 */
export async function getReply(ctx, replyDir, {id, label, parts, schemaHint, maxOutputTokens, slate}) {
  const replyFile = path.join(replyDir, `${id}.txt`);
  if (!ctx.fresh) {
    const have = readText(replyFile);
    if (have && have.trim()) {
      if (!slate) return have;
      const chk = checkSlate(have, slate);
      if (chk.ok) return chk.text;
      const why = slateProblem(chk);
      if (ctx.engine.name === 'app') {
        const error = `reply file ${replyFile} is not from this clip (${why}); delete it or save the reply for this clip again`;
        ctx.failures.push({id, error});
        ctx.say(`    FAILED ${id}: ${error}`);
        return null;
      }
      fs.renameSync(replyFile, path.join(replyDir, `${id}.bad.txt`));
    }
  }
  const asks = slate && ctx.engine.name !== 'app' ? 2 : 1;
  for (let attempt = 1; attempt <= asks; attempt++) {
    const attemptLabel = attempt === 1 ? label : `${label} (second try)`;
    const attemptHint = attempt === 1 ? schemaHint : [schemaHint, SLATE_RETRY_HINT].filter(Boolean).join(' ');
    let text;
    try {
      text = await ctx.engine.ask({id, label: attemptLabel, parts, schemaHint: attemptHint, replyFile, maxOutputTokens});
    } catch (e) {
      if (e instanceof PendingReply) {
        ctx.pending.push(e);
        return null;
      }
      if (e.status && [400, 401, 403, 404].includes(e.status)) throw new Fatal(e.message);
      ctx.failures.push({id, error: e.message});
      ctx.say(`    FAILED ${id}: ${e.message}`);
      return null;
    }
    if (!slate) {
      writeText(replyFile, text);
      return text;
    }
    const chk = checkSlate(text, slate);
    if (chk.ok) {
      writeText(replyFile, text);
      return chk.text;
    }
    const why = slateProblem(chk);
    if (attempt < asks) {
      ctx.say(`    ${id}: the reply did not prove it watched the clip (${why}); asking again`);
      continue;
    }
    const error = `the model did not watch the clip (${why})`;
    ctx.failures.push({id, error});
    ctx.say(`    FAILED ${id}: ${error}`);
    return null;
  }
  return null;
}

const frameMs = (fps) => (1000 / fps).toFixed(1);

export function factsText(m) {
  const L = describeMeasure(m).map((x) => `- ${x}`);
  L.push(`- hard cuts at (s): ${m.cuts.map((c) => c.toFixed(2)).join(', ') || 'none'}`);
  return L.join('\n');
}

function trim(s, n = 170) {
  s = String(s || '').replace(/\s+/g, ' ').trim();
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}

export function logText(clipLogs) {
  const L = [];
  for (const log of clipLogs) {
    for (const s of log.shots) L.push([s.in, `${fmtTime(s.in, 2)}-${s.out == null ? '?' : fmtTime(s.out, 2)} SHOT: ${trim(s.on_screen)} | ${trim(s.framing, 80)} | ${trim(s.camera_move + ' ' + s.easing, 90)} | ${trim(s.light_materials, 90)} | exit: ${trim(s.exit, 90)}`]);
    for (const t of log.text) L.push([t.in, `${fmtTime(t.in, 2)}-${t.out == null ? '?' : fmtTime(t.out, 2)} TEXT "${trim(t.words, 80)}" ${trim(t.type_style, 80)} h=${t.height_pct ?? '?'}% in: ${trim(t.arrives, 60)} out: ${trim(t.leaves, 60)}`]);
    for (const p of log.palette.length ? [log.palette] : []) L.push([log.shots[0]?.in ?? 0, `${fmtTime(log.shots[0]?.in ?? 0, 2)} PALETTE ${p.join(' ')}`]);
  }
  return L.sort((a, b) => a[0] - b[0]).map((x) => x[1]).join('\n');
}

export function audioEventsText(clipLogs) {
  const L = clipLogs.flatMap((l) => l.audio).sort((a, b) => a.at - b.at).map((a) => `${fmtTime(a.at, 2)} (${a.duration ?? '?'} s) ${trim(a.sound, 110)} | ${trim(a.layers, 50)} | ${a.level} | on: ${trim(a.picture_event, 70)}`);
  return L.length ? L.join('\n') : '(none logged)';
}

export function movesText(name, clipLogs) {
  const L = [];
  for (const log of clipLogs) {
    for (const s of log.shots) if (s.exit) L.push([s.out ?? s.in, `${name} ${fmtTime(s.out ?? s.in, 2)} exit: ${trim(s.exit, 120)}`]);
    for (const m of log.motion) L.push([m.at, `${name} ${fmtTime(m.at, 2)} move: ${trim(m.what, 60)} ${trim(m.from, 40)} -> ${trim(m.to, 40)}, ${m.frames ?? '?'} frames, ${trim(m.easing, 50)}`]);
  }
  return L.sort((a, b) => a[0] - b[0]).map((x) => x[1]).join('\n');
}

/**
 * Steps 1 to 3 for one film: measure, clip logs from the model, check against the measurements.
 * film: {name, file, dir}. opts: {clip, fps, resolution}. state.clipsDone is true when every clip log is in.
 */
export async function watchClips(ctx, film, opts) {
  const {engine, say} = ctx;
  const replyDir = ensureDir(path.join(film.dir, opts.blind ? 'replies-blind' : 'replies'));
  say(`\n== ${film.name}: ${path.basename(film.file)}`);
  say('Step 1: measure');
  const measure = await measureFilm(film.file, film.dir, {say, sheets: true});
  const info = measure.info;
  const state = {film, measure, clips: [], clipLogs: [], done: false, clipsDone: false};
  for (const w of measure.warnings) say(`  WARNING: ${w}`);

  say(`Step 2: ${engine.name} watches`);
  const clips = planClips(info.duration, measure.cuts, opts.clip, info.fps);
  state.clips = clips;
  const sampleFps = Math.min(opts.fps, info.fps);
  const clipDir = ensureDir(path.join(film.dir, 'clips'));
  const useSlate = ['gemini', 'api', 'astra', 'app'].includes(engine.name);
  for (const c of clips) {
    const base = clipName(c);
    if (!useSlate) {
      c.file = path.join(clipDir, base + '.mp4');
      await cutClip(film.file, info, c, c.file);
      continue;
    }
    const slatedFile = path.join(clipDir, `${base}-slated.mp4`);
    const slateFile = path.join(clipDir, `${base}-slated.json`);
    const old = readJson(slateFile);
    const oldValid = old && typeof old.code === 'string' &&
      (info.hasAudio ? Number.isInteger(old.beeps) : old.beeps === null);
    if (!oldValid && fs.existsSync(slatedFile)) fs.rmSync(slatedFile, {force: true});
    let slate;
    if (oldValid) slate = {code: old.code, beeps: info.hasAudio ? old.beeps : null};
    else {
      const fresh = makeSlate();
      slate = {code: fresh.code, beeps: info.hasAudio ? fresh.beeps : null};
    }
    if (!fs.existsSync(slatedFile) || fs.statSync(slatedFile).size <= 1000) {
      await cutClip(film.file, info, c, slatedFile, {slate: {code: slate.code, beeps: slate.beeps}});
    }
    writeJson(slateFile, slate);
    c.file = slatedFile;
    c.slate = slate;
  }
  const results = await pool(clips, engine.concurrency, async (c) => {
    const id = `${clipName(c)}`;
    const vars = {
      clip_len: c.length.toFixed(2), fps: info.fps.toFixed(3), frame_ms: frameMs(info.fps), sample_fps: sampleFps,
      cuts: opts.blind ? 'NOT GIVEN (find every cut yourself)' : c.cuts.length ? c.cuts.map((t) => t.toFixed(2)).join(', ') : 'none',
      extra: '',
    };
    const parts = [{type: 'video', path: c.file, fps: sampleFps, resolution: opts.resolution, layers: info.hasAudio ? ['frames', 'audio'] : ['frames'], label: `the clip, ${c.length.toFixed(1)} s`}];
    if (!engine.canSetFps && engine.name !== 'app') {
      const sheets = await makeClipSheets(c.file, {fps: info.fps, duration: c.length}, path.join(film.dir, 'clips', `${clipName(c)}-sheets`));
      sheets.forEach((f, i) => parts.push({type: 'image', path: f, label: `contact sheet ${i + 1}: every second frame, in order, six per row; each cell shows frame number and time in the clip`}));
      vars.extra = `- You cannot set a frame rate, so you also get contact sheets of every second frame of the clip. Each cell is labelled with its frame number (fNNNNN, counted from the clip's first frame, 0) and its time in the clip. Use them to find cuts and to time moves exactly.\n`;
    }
    if (engine.audioSeparate && info.hasAudio) {
      // agy reads a video's frames but does not hear its audio track: give the clip's sound as its own file.
      const snd = await extractAudio(c.file, path.join(clipDir, clipName(c) + '.mp3'));
      parts.push({type: 'audio', path: snd, label: 'the sound of this clip, on the same time axis (time 0 = the clip start)'});
      vars.extra += '- You cannot hear the video file\'s own audio, so its sound is the separate audio file (same time axis). Fill "audio" from that file.\n';
    }
    const schemaHint = 'Reply with the JSON object only.';
    const clipPrompt = fillPrompt('clip', vars);
    parts.push({type: 'text', text: c.slate ? `${clipPrompt}\n\n${slateInstruction(c.slate)}` : clipPrompt});
    let text = await getReply(ctx, replyDir, {id, label: `${film.name} ${id}: ${fmtTime(c.start, 1)}-${fmtTime(c.end, 1)}`, parts, schemaHint, slate: c.slate});
    if (text === null) return null;
    try {
      return normalizeClipLog(parseJsonReply(text), c.start);
    } catch (e) {
      if (engine.name === 'app') {
        ctx.failures.push({id, error: `reply is not usable JSON (${e.message}); fix ${path.join(replyDir, id + '.txt')} or delete it to ask again`});
        return null;
      }
      say(`    ${id}: reply was not valid JSON (${e.message}); asking again`);
      fs.renameSync(path.join(replyDir, `${id}.txt`), path.join(replyDir, `${id}.bad.txt`));
      text = await getReply(ctx, replyDir, {
        id, label: `${film.name} ${id} (second try)`, parts, slate: c.slate,
        schemaHint: 'Your last reply could not be parsed. Reply with ONE valid JSON object only: no prose, no code fence, no comments, no trailing commas.',
      });
      try {
        return text === null ? null : normalizeClipLog(parseJsonReply(text), c.start);
      } catch (e2) {
        ctx.failures.push({id, error: `reply is not valid JSON twice (${e2.message})`});
        return null;
      }
    }
  });
  state.clipLogs = results;
  const missing = results.filter((r) => r === null).length;
  if (missing) {
    say(`  ${results.length - missing} of ${results.length} clips done; ${missing} still to do`);
    return state;
  }
  state.clipsDone = true;

  // Step 3: check the model against the measurements.
  const boundaries = shotBoundaries(results, clips, info.fps, measure.cuts);
  state.agreement = agreement(boundaries, measure.cuts, info.fps);
  say(`Step 3: check against measurements: shot-time agreement ${(state.agreement.score * 100).toFixed(0)}% (${state.agreement.matched} cuts confirmed, ${state.agreement.flagged.length} model shot starts off, ${state.agreement.missed.length} measured cuts missed)`);
  return state;
}

/** The whole study of one film: watchClips, then the sound pass and the film pass. state.done is true when the film pass is in. */
export async function processFilm(ctx, film, opts) {
  const state = await watchClips(ctx, film, opts);
  if (!state.clipsDone) return state;
  const {measure, clipLogs: results} = state;
  const info = measure.info;
  const replyDir = path.join(film.dir, opts.blind ? 'replies-blind' : 'replies');
  const {say} = ctx;

  // Sound pass over the whole audio.
  if (info.hasAudio) {
    say('Sound pass (full audio)');
    const audioFile = await extractAudio(film.file, path.join(film.dir, 'audio.mp3'));
    const text = fillPrompt('audio', {duration: info.duration.toFixed(1), clip_audio: audioEventsText(results)});
    state.audioText = await getReply(ctx, replyDir, {id: 'audio', label: `${film.name} sound pass`, parts: [{type: 'audio', path: audioFile, label: 'the full soundtrack'}, {type: 'text', text}], maxOutputTokens: 16384});
    if (state.audioText === null) return state;
    state.bpm = checkBpm(parseBpm(state.audioText), measure.music && !measure.music.unavailable ? measure.music.bpm : null);
    say(`  tempo check: ${state.bpm.status}: ${state.bpm.note}`);
  } else state.audioText = 'No audio track.';

  say('Film pass (text)');
  const filmPrompt = fillPrompt('film', {facts: factsText(measure), log: logText(results), audio: state.audioText});
  state.filmText = await getReply(ctx, replyDir, {id: 'film', label: `${film.name} film pass`, parts: [{type: 'text', text: filmPrompt}], maxOutputTokens: 16384});
  if (state.filmText === null) return state;
  state.logo = (state.filmText.match(/^\s*LOGO:\s*(.+)$/im) || [])[1] || 'not reported';
  state.done = true;
  writeJson(path.join(film.dir, 'state.json'), {agreement: state.agreement, bpm: state.bpm, logo: state.logo, clips: state.clips.map(({file, ...c}) => c)});
  return state;
}

export function relLink(fromFile, toFile) {
  return path.relative(path.dirname(fromFile), toFile).split(path.sep).join('/');
}

/** Markdown section for one film: measured facts first (they win), then the model's work, flagged. */
export function renderFilmSection(state, title, docFile) {
  const {film, measure: m, clips, clipLogs} = state;
  const L = [`## ${title}`, ''];
  L.push(`Source file: \`${path.basename(film.file)}\`. Raw clips, sheets and replies: \`${relLink(docFile, film.dir)}/\` (never committed).`, '');
  L.push('### Measured (these numbers win)', '');
  describeMeasure(m).forEach((x) => L.push(`- ${x}`));
  m.warnings.forEach((w) => L.push(`- **Warning:** ${w}`));
  L.push('', `Contact sheets (2 frames a second, time burnt in): ${m.contactSheets.map((f) => `[${f}](${relLink(docFile, path.join(film.dir, f))})`).join(', ')}`);
  L.push('', 'Hard cuts, each with a frame sheet (4 frames before, 4 from the cut, red border on the first frame of the new shot):', '');
  L.push(m.frameSheets.map((s) => `[${fmtTime(s.time, 3)} f${s.frame}](${relLink(docFile, path.join(film.dir, s.file))})`).join(' · ') || '_none_');
  if (m.silences?.length) {
    L.push('', '| silence from | to | length (s) |', '|---|---|---|', ...m.silences.map((s) => `| ${fmtTime(s.start, 2)} | ${fmtTime(s.end, 2)} | ${s.duration.toFixed(2)} |`));
  }
  if (state.agreement) {
    const a = state.agreement;
    L.push('', '### Model against measurements', '');
    L.push(`- Shot-time agreement: **${(a.score * 100).toFixed(0)}%** (${a.matched} measured cuts confirmed by a model shot start within 2 frames; ${a.flagged.length} model shot starts with no measured cut within 2 frames; ${a.missed.length} measured cuts the model missed).`);
    a.flagged.slice(0, 20).forEach((f) => L.push(`  - model shot start ${fmtTime(f.time, 3)}: ${f.nearestCut == null ? 'no measured cut' : `${f.offFrames >= 0 ? '+' : ''}${f.offFrames.toFixed(1)} frames from the cut at ${fmtTime(f.nearestCut, 3)}`}`));
    a.missed.slice(0, 20).forEach((c) => L.push(`  - measured cut at ${fmtTime(c, 3)} was not listed by the model`));
    if (state.bpm) L.push(`- Tempo: ${state.bpm.status}. ${state.bpm.note}.`);
    L.push('- Scene detection misses continuous zooms and match moves, so an "off" shot start may still be a real shot; check it on the frame sheet before relying on it.');
  }
  const sheetFor = (t) => {
    const s = m.frameSheets.find((x) => Math.abs(x.time - t) < 1e-6);
    return s ? relLink(docFile, path.join(film.dir, s.file)) : null;
  };
  if (state.filmText) L.push('', '### Write-up (model, from the logs below)', '', demote(state.filmText, 3));
  L.push('', '### Shot log (model, times snapped to measured cuts within 2 frames)', '', shotTable(clipLogs, clips, m.cuts, m.info.fps, sheetFor));
  L.push('', '### On-screen text (model)', '', textTable(clipLogs));
  L.push('', '### Motion moves (model)', '', motionTable(clipLogs));
  L.push('', '### Audible events by clip (model)', '', audioTable(clipLogs));
  if (state.audioText) L.push('', '### Sound pass over the full audio (model)', '', demote(state.audioText, 3));
  return L.join('\n');
}

/** Push every heading in a model's Markdown down so it nests under the section it sits in. */
export function demote(md, level) {
  return String(md).replace(/^(#{1,6})\s/gm, (_, h) => '#'.repeat(Math.min(6, h.length + level - 1)) + ' ');
}

export function sideBySide(states) {
  const head = '| film | length (s) | shots | avg shot (s) | words on screen | audible events | silences | LUFS / LRA | tempo (BPM) | cuts on beat | logo |';
  const sep = '|---|---|---|---|---|---|---|---|---|---|---|';
  const rows = states.map((s) => {
    const m = s.measure;
    const sil = m.silences || [];
    return `| ${s.film.name} | ${m.info.duration.toFixed(1)} | ${m.stats.shots} | ${m.stats.averageShotLength.toFixed(2)} | ${countWords(s.clipLogs)} | ${s.clipLogs.reduce((n, l) => n + l.audio.length, 0)} | ${sil.length} (${sil.reduce((n, x) => n + x.duration, 0).toFixed(1)} s) | ${m.loudness ? `${m.loudness.integrated} / ${m.loudness.range}` : '-'} | ${m.music && !m.music.unavailable ? m.music.bpm.toFixed(1) : '-'} | ${m.cutsOnBeats ? Math.round(m.cutsOnBeats.beatShare * 100) + '%' : '-'} | ${String(s.logo || '-').replace(/\|/g, '/').slice(0, 160)} |`;
  });
  return [head, sep, ...rows].join('\n');
}

/** Rows of the vocabulary table that have no timestamp: the gate says every entry has one. */
export function rowsWithoutTimestamp(md) {
  return String(md).split('\n').filter((l) => /^\|/.test(l) && !/^\|[\s:|-]+\|?$/.test(l) && !/\b\d{1,2}:\d{2}(\.\d+)?\b|\b\d+(\.\d+)?\s*s\b/.test(l)).slice(1);
}
