// The Astra (OpenAI Responses API) engine in client mode: the film never leaves the machine except for the frames
// and sound the model asks for through video_metadata_call and video_read_call.
import fs from 'node:fs';
import path from 'node:path';
import {postWithRetry, scrub} from './gemini.mjs';
import {probe, sleep as realSleep} from './lib.mjs';
import {
  coverage, decodeRead, ensureBlackVideo, MAX_INLINE_BYTES, recordRead, uncovered,
} from './reads.mjs';

export const ASTRA_BASE = 'https://api.openai.com';
export const ASTRA_MODEL = 'gpt-6.3-astra';
export const MAX_TURNS = 40;

const IMAGE_MIME = {'.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif'};
const imageMime = (f) => IMAGE_MIME[path.extname(f).toLowerCase()] || 'image/jpeg';

function rangeList(ranges) {
  const parts = ranges.map((g) => `${g.start.toFixed(3)}-${g.end.toFixed(3)} s`);
  return parts.length ? parts.join(', ') : 'none';
}

function astraOutputText(res) {
  const out = [];
  for (const item of res?.output || []) {
    if (item.type !== 'message') continue;
    for (const c of item.content || []) {
      if ((c.type === 'output_text' || c.type === 'text') && typeof c.text === 'string') out.push(c.text);
      else if (c.type === 'refusal' && typeof c.refusal === 'string') out.push(c.refusal);
    }
  }
  if (!out.length && typeof res?.output_text === 'string' && res.output_text) out.push(res.output_text);
  return out.join('\n').trim();
}

function cloneItem(item) {
  return JSON.parse(JSON.stringify(item));
}

function isShort(source, cov) {
  const asked = Number(source.fps);
  if (cov.picture < 0.98) return true;
  if (source.meta.has_audio && cov.sound < 0.98) return true;
  if (!(cov.fps >= asked * 0.8)) return true;
  return false;
}

function missingDetails(source, cov, log) {
  const entry = log[source.id] || {frames: [], audio: []};
  const duration = Number(source.meta.duration_seconds) || 0;
  const asked = Number(source.fps);
  const picture = uncovered(entry.frames || [], duration, 0.01);
  const sound = source.meta.has_audio ? uncovered(entry.audio || [], duration, 0.01) : [];
  const bits = [];
  if (picture.length) bits.push(`picture ${rangeList(picture)}`);
  if (sound.length) bits.push(`sound ${rangeList(sound)}`);
  if (!(cov.fps >= asked * 0.8)) bits.push(`${asked} fps frames (the lowest read was ${cov.fps || 0} fps)`);
  if (!bits.length) bits.push(`the whole clip at ${asked} fps`);
  return `${source.id}: ${bits.join('; ')}`;
}

async function prepareSources(mediaParts) {
  const sources = [];
  let nextId = 1;
  for (const part of mediaParts) {
    if (part.type === 'video') {
      const info = await probe(part.path);
      sources.push({
        id: `clip-${nextId++}`, kind: 'video', path: part.path, audioPath: null, part,
        meta: {duration_seconds: info.duration, width: info.width, height: info.height, source_fps: info.fps, has_audio: info.hasAudio},
        fps: part.fps != null ? Number(part.fps) : null, coverage: part.coverage || null,
      });
    } else if (part.type === 'audio') {
      const black = await ensureBlackVideo(part.path);
      sources.push({
        id: `clip-${nextId++}`, kind: 'audio', path: black.path, audioPath: part.path, part,
        meta: {duration_seconds: black.duration, width: 320, height: 180, source_fps: 1, has_audio: true},
        fps: null, coverage: null,
      });
    }
  }
  return sources;
}

/**
 * createAstraEngine({model, env, baseUrl, sleep, fetchImpl, effort, say})
 * Same shape as the gemini engine: {name:'astra', model, usage, concurrency, canSetFps, async ask(req)}.
 */
export function createAstraEngine({
  model = ASTRA_MODEL, env = process.env, baseUrl = ASTRA_BASE, sleep = realSleep, fetchImpl = globalThis.fetch,
  effort = 'medium', say, workDir,
} = {}) {
  const key = env.OPENAI_API_KEY;
  if (!key) throw new Error('OPENAI_API_KEY is not set (the astra engine reads it from the environment only)');
  const usage = {calls: 0, input: 0, cached: 0, output: 0};
  const engine = {
    name: 'astra', model, usage, concurrency: 2, canSetFps: true, lastCoverage: {}, lastLog: {},
    async ask(req) {
      const parts = req.parts || [];
      const media = parts.filter((p) => p.type !== 'text');
      const textParts = parts.filter((p) => p.type === 'text').map((p) => p.text);
      if (req.schemaHint) textParts.push(req.schemaHint);
      let text = textParts.join('\n\n');

      const sources = await prepareSources(media);
      const sourcesById = Object.fromEntries(sources.map((s) => [s.id, s]));
      const content = [];
      for (const part of media) {
        if (part.type === 'video' || part.type === 'audio') {
          const src = sources.find((s) => s.part === part);
          content.push({type: 'input_video_reference', execution: 'client', video_id: src.id});
        } else if (part.type === 'image') {
          const data = fs.readFileSync(part.path).toString('base64');
          content.push({type: 'input_image', image_url: `data:${imageMime(part.path)};base64,${data}`});
        } else throw new Error(`unknown part type ${part.type}`);
      }

      const fpsVideos = sources.filter((s) => s.kind === 'video' && Number.isFinite(s.fps) && s.fps > 0);
      if (fpsVideos.length) {
        const notes = fpsVideos.map((s) => {
          const name = sources.length > 1 ? `clip (video_id ${s.id})` : 'clip';
          return `Before answering, read the whole ${name} with video_read in consecutive ranges, frames${s.meta.has_audio ? ' and sound' : ''}, at ${s.fps} fps. Do not answer until you have read all of it.`;
        });
        text = [text, ...notes].filter(Boolean).join('\n\n');
      }
      content.push({type: 'input_text', text});
      const history = [{role: 'user', content}];

      const log = {};
      const enforced = sources.filter((s) => s.kind === 'video' && Number.isFinite(s.fps) && s.fps > 0 && s.coverage !== 'free');
      let turns = 0;
      let followUpSent = false;
      let inlineBytes = 0; // every turn sends the earlier reads again, so the limit is on their sum
      const url = `${String(baseUrl).replace(/\/$/, '')}/v1/responses`;
      const coverageMap = () => {
        const map = {};
        for (const s of sources) map[s.id] = coverage(log, s.meta.duration_seconds, s.id);
        return map;
      };
      const finishCoverage = () => {
        const map = coverageMap();
        engine.lastCoverage = map;
        engine.lastLog = log;
        return map;
      };
      const tools = sources.length ? [{type: 'video_read', execution: 'client'}] : undefined;

      while (true) {
        if (turns >= MAX_TURNS) throw new Error(`Astra did not finish within ${MAX_TURNS} turns.`);
        const body = {
          model,
          input: history,
          parallel_tool_calls: false,
          store: false,
          include: ['reasoning.encrypted_content'],
          reasoning: {effort},
          max_output_tokens: req.maxOutputTokens ?? 32768,
        };
        if (tools) body.tools = tools;
        const res = await postWithRetry({
          fetchImpl, url, headers: {'content-type': 'application/json', authorization: `Bearer ${key}`},
          payload: body, apiName: 'OpenAI API', key, sleep, say,
        });
        turns++;
        usage.calls++;
        usage.input += res?.usage?.input_tokens ?? 0;
        usage.cached += res?.usage?.input_tokens_details?.cached_tokens ?? 0;
        usage.output += res?.usage?.output_tokens ?? 0;
        if (res?.status !== 'completed') throw new Error(`Astra response did not complete (status: ${res?.status}).`);

        const output = Array.isArray(res.output) ? res.output : [];
        const calls = output.filter((item) => item.type === 'video_metadata_call' || item.type === 'video_read_call');

        if (!calls.length) {
          const answer = astraOutputText(res);
          if (!answer) throw new Error(`Astra returned no text (status ${res.status}).`);
          if (enforced.length) {
            const covMap = coverageMap();
            const short = enforced.map((s) => ({source: s, cov: covMap[s.id]})).filter((x) => isShort(x.source, x.cov));
            if (short.length) {
              if (!followUpSent) {
                const details = short.map((x) => missingDetails(x.source, x.cov, log)).join(' | ');
                for (const item of output) history.push(cloneItem(item));
                history.push({
                  role: 'user',
                  content: [{
                    type: 'input_text',
                    text: `Your reading is incomplete. Please read these missing parts with video_read, then give your complete answer again: ${details}`,
                  }],
                });
                followUpSent = true;
                continue;
              }
              finishCoverage();
              const details = short.map((x) => missingDetails(x.source, x.cov, log)).join(' | ');
              throw new Error(`Astra did not watch the whole clip: seconds never watched: ${details}.`);
            }
          }
          finishCoverage();
          return answer;
        }

        const seenIds = new Set();
        for (const call of calls) {
          const implicitClient = call.execution == null && (call.type === 'video_read_call' || call.type === 'video_metadata_call');
          if (call.video_id && !sourcesById[call.video_id]) {
            throw new Error('Astra asked for an unknown video reference.');
          }
          if ((call.execution !== 'client' && !implicitClient) || call.file_id != null || !call.call_id || !call.video_id || seenIds.has(call.call_id)) {
            throw new Error('Unexpected video call or unknown video reference.');
          }
          if (call.type === 'video_read_call' && call.status != null && call.status !== 'completed') {
            throw new Error('The video read call is incomplete.');
          }
          seenIds.add(call.call_id);
        }

        for (const item of output) {
          const replay = cloneItem(item);
          if (replay.type === 'video_read_call') replay.execution = 'client';
          else if (replay.type === 'video_metadata_call' && replay.execution == null) replay.execution = 'client';
          history.push(replay);
        }

        for (const call of calls) {
          const source = sourcesById[call.video_id];
          if (call.type === 'video_metadata_call') {
            history.push({
              type: 'video_metadata_call_output',
              execution: 'client',
              call_id: call.call_id,
              output: {...source.meta},
            });
          } else {
            const result = await decodeRead(source, call, {remaining: MAX_INLINE_BYTES - inlineBytes});
            if (result && typeof result === 'object') {
              for (const f of result.frames || []) inlineBytes += f.image_url.length;
              inlineBytes += result.audio?.audio_url?.length || 0;
            }
            if (result && typeof result === 'object') recordRead(log, source.id, call, result, source);
            history.push({
              type: 'video_read_call_output',
              execution: 'client',
              call_id: call.call_id,
              status: 'completed',
              output: result,
            });
          }
        }
      }
    },
  };
  return engine;
}

export {scrub};
