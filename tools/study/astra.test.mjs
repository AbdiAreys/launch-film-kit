import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {createAstraEngine} from './astra.mjs';

const KEY = 'sk-FAKEKEY1234567890abcdef';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'astra-test-'));
const clip = path.join(tmp, 'clip.mp4');
const audio = path.join(tmp, 'sound.mp3');

test.before(() => {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=size=64x64:rate=10:duration=2', '-f', 'lavfi', '-i', 'sine=duration=2', '-shortest', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', clip]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'sine=duration=1', '-c:a', 'libmp3lame', audio]);
});
test.after(() => fs.rmSync(tmp, {recursive: true, force: true}));

const usage = (n = 1) => ({input_tokens: 100 + n, input_tokens_details: {cached_tokens: 10}, output_tokens: 5});
const metadata = (output) => ({status: 'completed', usage: usage(1), output});
const metaCall = (id = 'm1', videoId = 'clip-1') => ({type: 'video_metadata_call', execution: 'client', call_id: id, video_id: videoId});
const readCall = ({id = 'r1', videoId = 'clip-1', start = 0, end = 1, fps = 5, withExecution = true, preferences = {}} = {}) => ({
  type: 'video_read_call', ...(withExecution ? {execution: 'client'} : {}), call_id: id, video_id: videoId, status: 'completed',
  start_seconds: start, end_seconds: end, modalities: ['frames', 'audio'],
  frames: {fps, size: {width: 32, height: 32}, crop: {x: 0, y: 0, width: 64, height: 64}}, ...preferences,
});
const final = (text) => ({
  status: 'completed', usage: usage(2),
  output: [{type: 'message', role: 'assistant', content: [{type: 'output_text', text}]}],
});
const rows = (...items) => ({status: 'completed', usage: usage(items.length), output: items});

async function withServer(handler, fn) {
  const seen = [];
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (d) => (body += d));
    req.on('end', () => handler({req, res, body, n: seen.push({url: req.url, headers: req.headers, body})}));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  try {
    return await fn(`http://127.0.0.1:${server.address().port}`, seen);
  } finally {
    server.close();
  }
}

function send(res, obj, status = 200) {
  res.writeHead(status, {'content-type': 'application/json'});
  res.end(JSON.stringify(obj));
}

const videoParts = () => [
  {type: 'video', path: clip, fps: 5, resolution: 'medium', layers: ['frames', 'audio']},
  {type: 'text', text: 'Describe it.'},
];

function mkEngine(base, extra = {}) {
  return createAstraEngine({env: {OPENAI_API_KEY: KEY}, baseUrl: base, sleep: async () => {}, ...extra});
}

test('astra loop: request shape, metadata call, two reads, final answer and coverage', async () => {
  await withServer(({res, n}) => {
    if (n === 1) send(res, rows({type: 'reasoning', id: 'rs1', encrypted_content: 'secret'}, metaCall()));
    else if (n === 2) send(res, rows(readCall({id: 'r1', start: 0, end: 1})));
    else if (n === 3) send(res, rows(readCall({id: 'r2', start: 1, end: 2, withExecution: false})));
    else send(res, final('A test pattern.'));
  }, async (base, seen) => {
    const engine = mkEngine(base);
    const text = await engine.ask({id: 'x', parts: videoParts(), maxOutputTokens: 4096});
    assert.equal(text, 'A test pattern.');
    assert.equal(seen.length, 4);
    const first = seen[0];
    assert.equal(first.url, '/v1/responses');
    assert.equal(first.headers.authorization, `Bearer ${KEY}`);
    const b = JSON.parse(first.body);
    assert.equal(b.model, 'gpt-6.3-astra');
    assert.deepEqual(b.tools, [{type: 'video_read', execution: 'client'}]);
    assert.equal(b.parallel_tool_calls, false);
    assert.equal(b.store, false);
    assert.deepEqual(b.include, ['reasoning.encrypted_content']);
    assert.deepEqual(b.reasoning, {effort: 'medium'});
    assert.equal(b.max_output_tokens, 4096);
    assert.deepEqual(b.input[0].content[0], {type: 'input_video_reference', execution: 'client', video_id: 'clip-1'});
    assert.equal(b.input[0].content[1].type, 'input_text');
    assert.match(b.input[0].content[1].text, /Describe it\./);
    assert.match(b.input[0].content[1].text, /read the whole clip/i);
    assert.match(b.input[0].content[1].text, /5 fps/);

    // second request replays the metadata call before answering it
    const b2 = JSON.parse(seen[1].body);
    const types2 = b2.input.map((i) => i.type || i.role);
    assert.ok(types2.includes('reasoning'));
    const metaOut = b2.input.find((i) => i.type === 'video_metadata_call_output');
    assert.equal(metaOut.execution, 'client');
    assert.equal(metaOut.call_id, 'm1');
    assert.equal(metaOut.output.width, 64);
    assert.equal(metaOut.output.height, 64);
    assert.equal(metaOut.output.has_audio, true);
    assert.ok(Math.abs(metaOut.output.duration_seconds - 2) < 0.2);
    assert.ok(Math.abs(metaOut.output.source_fps - 10) < 0.1);

    // third request has the first read output and a replayed call with execution client
    const b3 = JSON.parse(seen[2].body);
    const readOut1 = b3.input.find((i) => i.type === 'video_read_call_output' && i.call_id === 'r1');
    assert.equal(readOut1.execution, 'client');
    assert.equal(readOut1.status, 'completed');
    assert.equal(readOut1.output.frames.length, 5);
    assert.equal(readOut1.output.frames[0].timestamp_seconds, 0);
    assert.ok(Math.abs(readOut1.output.frames[4].timestamp_seconds - 0.8) < 1e-6);
    assert.match(readOut1.output.frames[0].image_url, /^data:image\/jpeg;base64,/);
    assert.equal(readOut1.output.audio.start_seconds, 0);
    assert.match(readOut1.output.audio.audio_url, /^data:audio\/wav;base64,/);
    const replay1 = b3.input.find((i) => i.type === 'video_read_call' && i.call_id === 'r1');
    assert.equal(replay1.execution, 'client');

    // fourth request has the second read (whose response omitted execution) replayed as client
    const b4 = JSON.parse(seen[3].body);
    const replay2 = b4.input.find((i) => i.type === 'video_read_call' && i.call_id === 'r2');
    assert.equal(replay2.execution, 'client');
    const readOut2 = b4.input.find((i) => i.type === 'video_read_call_output' && i.call_id === 'r2');
    assert.ok(Math.abs(readOut2.output.frames[0].timestamp_seconds - 1) < 1e-6);
    assert.ok(readOut2.output.frames.every((f, i) => i === 0 || f.timestamp_seconds > readOut2.output.frames[i - 1].timestamp_seconds));

    assert.equal(engine.usage.calls, 4);
    assert.equal(engine.usage.input, 102 + 101 + 101 + 102);
    assert.equal(engine.usage.cached, 40);
    assert.equal(engine.usage.output, 20);
    const cov = engine.lastCoverage['clip-1'];
    assert.ok(cov.picture >= 0.98);
    assert.ok(cov.sound >= 0.98);
    assert.equal(cov.fps, 5);
  });
});

test('short coverage triggers one follow-up naming the missing range, then passes', async () => {
  await withServer(({res, n}) => {
    if (n === 1) send(res, rows(metaCall()));
    else if (n === 2) send(res, rows(readCall({id: 'r1', start: 0, end: 1})));
    else if (n === 3) send(res, final('first answer'));
    else if (n === 4) send(res, rows(readCall({id: 'r2', start: 1, end: 2})));
    else send(res, final('complete answer'));
  }, async (base, seen) => {
    const engine = mkEngine(base);
    const text = await engine.ask({id: 'short', parts: videoParts()});
    assert.equal(text, 'complete answer');
    assert.equal(seen.length, 5);
    const followBody = JSON.parse(seen[3].body);
    const last = followBody.input[followBody.input.length - 1];
    assert.equal(last.role, 'user');
    const note = last.content[0].text;
    assert.match(note, /1\.000-2\.000 s/);
    assert.match(note, /complete answer again/i);
    assert.ok(followBody.input.some((i) => i.type === 'message' && i.content?.[0]?.text === 'first answer'));
    assert.ok(engine.lastCoverage['clip-1'].picture >= 0.98);
    assert.ok(engine.lastCoverage['clip-1'].sound >= 0.98);
  });
});

test('still short after the follow-up throws and names the seconds never watched', async () => {
  await withServer(({res, n}) => {
    if (n === 1) send(res, rows(metaCall()));
    else if (n === 2) send(res, rows(readCall({id: 'r1', start: 0, end: 1})));
    else if (n === 3) send(res, final('first answer'));
    else send(res, final('second answer without reading the rest'));
  }, async (base, seen) => {
    const engine = mkEngine(base);
    await assert.rejects(engine.ask({id: 'still-short', parts: videoParts()}), (e) => {
      assert.match(e.message, /never watched/i);
      assert.match(e.message, /1\.000-2\.000 s/);
      return true;
    });
    assert.equal(seen.length, 4);
  });
});

test('unknown video id and bad calls are refused', async () => {
  await withServer(({res}) => send(res, rows(metaCall('m1', 'clip-9'))), async (base) => {
    const engine = mkEngine(base);
    await assert.rejects(engine.ask({id: 'unknown', parts: videoParts()}), /unknown video reference/i);
  });
  await withServer(({res}) => send(res, rows(readCall({id: 'r1', videoId: 'clip-7'}))), async (base) => {
    const engine = mkEngine(base);
    await assert.rejects(engine.ask({id: 'unknown2', parts: videoParts()}), /unknown video reference/i);
  });
  await withServer(({res}) => send(res, rows({...metaCall(), execution: 'server'})), async (base) => {
    const engine = mkEngine(base);
    await assert.rejects(engine.ask({id: 'bad-exec', parts: videoParts()}), /unexpected video call/i);
  });
});

test('key never appears in errors', async () => {
  await withServer(({res}) => {
    res.writeHead(400, {'content-type': 'application/json'});
    res.end(JSON.stringify({error: {message: `bad request with key ${KEY}`}}));
  }, async (base) => {
    const engine = mkEngine(base);
    await assert.rejects(engine.ask({id: 'bad', parts: videoParts()}), (e) => {
      assert.ok(!e.message.includes(KEY), e.message);
      assert.ok(!/sk-/.test(e.message), e.message);
      assert.equal(e.status, 400);
      assert.ok(e.message.length < 900);
      return true;
    });
  });
});

test('audio part becomes a video reference with has_audio metadata and a black picture', async () => {
  await withServer(({res, n}) => {
    if (n === 1) send(res, rows(metaCall('m1', 'clip-1')));
    else send(res, final('heard'));
  }, async (base, seen) => {
    const engine = mkEngine(base);
    const text = await engine.ask({id: 'audio', parts: [{type: 'audio', path: audio}, {type: 'text', text: 'What sound?'}]});
    assert.equal(text, 'heard');
    const b1 = JSON.parse(seen[0].body);
    assert.deepEqual(b1.tools, [{type: 'video_read', execution: 'client'}]);
    assert.deepEqual(b1.input[0].content[0], {type: 'input_video_reference', execution: 'client', video_id: 'clip-1'});
    const b2 = JSON.parse(seen[1].body);
    const metaOut = b2.input.find((i) => i.type === 'video_metadata_call_output');
    assert.equal(metaOut.output.has_audio, true);
    assert.equal(metaOut.output.width, 320);
    assert.equal(metaOut.output.height, 180);
    assert.equal(metaOut.output.source_fps, 1);
    assert.ok(fs.existsSync(path.join(tmp, 'sound.black.mp4')));
  });
});

test('text only request has no video tools', async () => {
  await withServer(({res}) => send(res, final('ok')), async (base, seen) => {
    const engine = mkEngine(base);
    assert.equal(await engine.ask({id: 't', parts: [{type: 'text', text: 'hi'}]}), 'ok');
    const b = JSON.parse(seen[0].body);
    assert.equal(b.tools, undefined);
  });
});

test('the astra engine needs OPENAI_API_KEY and says so without printing secrets', () => {
  assert.throws(() => createAstraEngine({env: {}}), /OPENAI_API_KEY is not set/);
});
