import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {buildApiBody, createEngine, PendingReply, pickEngine, replyText, retryDelaySeconds, scrub} from './gemini.mjs';

const KEY = 'AIzaSyFAKEFAKEFAKEFAKEFAKEFAKEFAKE12345';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'study-test-'));
const clip = path.join(tmp, 'c.mp4');
const wav = path.join(tmp, 'a.mp3');
test.before(() => {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=size=64x64:rate=24:duration=1', '-f', 'lavfi', '-i', 'sine=duration=1', '-shortest', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', clip]);
  fs.writeFileSync(wav, Buffer.from('fake audio bytes'));
});
test.after(() => fs.rmSync(tmp, {recursive: true, force: true}));

const parts = () => [
  {type: 'video', path: clip, fps: 24, resolution: 'medium', layers: ['frames', 'audio']},
  {type: 'audio', path: wav},
  {type: 'text', text: 'Describe it.'},
];

async function withServer(handler, fn) {
  const seen = [];
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (d) => (body += d));
    req.on('end', () => handler({req, res, body, n: seen.push({url: req.url, headers: req.headers, body}) }));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  try {
    return await fn(`http://127.0.0.1:${server.address().port}`, seen);
  } finally {
    server.close();
  }
}

const okReply = {status: 'completed', usage: {total_input_tokens: 1000, total_output_tokens: 50, total_thought_tokens: 10}, steps: [{type: 'thought'}, {type: 'model_output', content: [{type: 'text', text: 'hello'}]}]};

test('request shape: path, header key, media before text, fps and layers', async () => {
  await withServer(({res}) => {
    res.writeHead(200, {'content-type': 'application/json'});
    res.end(JSON.stringify(okReply));
  }, async (base, seen) => {
    const engine = createEngine({name: 'api', model: 'gemini-4-hydrogen', env: {GEMINI_API_KEY: KEY}, baseUrl: base, sleep: async () => {}});
    const text = await engine.ask({id: 'x', parts: parts(), schemaHint: 'JSON only.'});
    assert.equal(text, 'hello');
    assert.equal(seen.length, 1);
    const s = seen[0];
    assert.equal(s.url, '/v1beta/interactions');
    assert.equal(s.headers['x-goog-api-key'], KEY);
    assert.ok(!s.url.includes(KEY), 'key must not be in the URL');
    const b = JSON.parse(s.body);
    assert.equal(b.model, 'gemini-4-hydrogen');
    assert.deepEqual(b.input.map((i) => i.type), ['video', 'audio', 'text']);
    assert.equal(b.input[0].mime_type, 'video/mp4');
    assert.deepEqual(b.input[0].processing, {type: 'static', content_layers: ['frames', 'audio'], fps: 24});
    assert.equal(b.input[0].resolution, 'medium');
    assert.ok(b.input[0].data.length > 100);
    assert.match(b.input[2].text, /Describe it\.\n\nJSON only\./);
    assert.equal(b.store, false);
    assert.equal(engine.usage.input, 1000);
    assert.equal(engine.usage.output, 60);
  });
});

test('retries on 429 honouring the retry delay, then on 503, then succeeds', async () => {
  const waits = [];
  await withServer(({res, n}) => {
    if (n === 1) {
      res.writeHead(429, {'content-type': 'application/json'});
      res.end(JSON.stringify({error: {code: 429, details: [{retryDelay: '17s'}]}}));
    } else if (n === 2) {
      res.writeHead(503);
      res.end('busy');
    } else {
      res.writeHead(200, {'content-type': 'application/json'});
      res.end(JSON.stringify(okReply));
    }
  }, async (base, seen) => {
    const engine = createEngine({name: 'api', env: {GEMINI_API_KEY: KEY}, baseUrl: base, sleep: async (ms) => waits.push(ms)});
    assert.equal(await engine.ask({id: 'x', parts: parts()}), 'hello');
    assert.equal(seen.length, 3);
    assert.equal(waits[0], 17000);
    assert.ok(waits[1] >= 2000);
  });
});

test('gives up after repeated 429s and the error never contains the key', async () => {
  await withServer(({res, req}) => {
    res.writeHead(429, {'content-type': 'application/json'});
    res.end(JSON.stringify({error: `quota exceeded for key ${KEY} on ${req.url}`}));
  }, async (base, seen) => {
    const engine = createEngine({name: 'api', env: {GEMINI_API_KEY: KEY}, baseUrl: base, sleep: async () => {}});
    await assert.rejects(engine.ask({id: 'x', parts: parts()}), (e) => {
      assert.ok(!e.message.includes(KEY), e.message);
      assert.match(e.message, /429/);
      return true;
    });
    assert.equal(seen.length, 6);
  });
});

test('a 400 is not retried and its error hides the key too', async () => {
  const logged = [];
  await withServer(({res}) => {
    res.writeHead(400, {'content-type': 'application/json'});
    res.end(JSON.stringify({error: {message: `bad field, key=${KEY}`}}));
  }, async (base, seen) => {
    const engine = createEngine({name: 'api', env: {GEMINI_API_KEY: KEY}, baseUrl: base, sleep: async () => {}, say: (m) => logged.push(m)});
    await assert.rejects(engine.ask({id: 'x', parts: parts()}), (e) => {
      assert.ok(!e.message.includes(KEY));
      assert.equal(e.status, 400);
      return true;
    });
    assert.equal(seen.length, 1);
    assert.ok(!logged.join('\n').includes(KEY));
  });
});

test('the api engine needs the key in the environment, and says so without printing anything secret', () => {
  assert.throws(() => createEngine({name: 'api', env: {}}), /GEMINI_API_KEY is not set/);
});

test('engine choice: one key picks it, both keys split by job, no key picks antigravity or app', () => {
  assert.equal(pickEngine({GEMINI_API_KEY: 'k', PATH: ''}), 'gemini');
  assert.equal(pickEngine({OPENAI_API_KEY: 'k', PATH: ''}), 'astra');
  assert.equal(pickEngine({GEMINI_API_KEY: 'k', OPENAI_API_KEY: 'k', PATH: ''}, {job: 'study'}), 'gemini');
  assert.equal(pickEngine({GEMINI_API_KEY: 'k', OPENAI_API_KEY: 'k', PATH: ''}, {job: 'review'}), 'astra');
  assert.equal(pickEngine({GEMINI_API_KEY: 'k', OPENAI_API_KEY: 'k', PATH: ''}, {job: 'watch'}), 'astra');
  assert.equal(pickEngine({PATH: ''}), 'app');
  const bin = fs.mkdtempSync(path.join(tmp, 'bin-'));
  fs.writeFileSync(path.join(bin, process.platform === 'win32' ? 'agy.exe' : 'agy'), '');
  assert.equal(pickEngine({PATH: bin, Path: bin}), 'antigravity');
  assert.equal(createEngine({name: 'api', env: {GEMINI_API_KEY: KEY}, fetchImpl: async () => null}).name, 'gemini');
});

test('app engine writes a pack and asks for the reply file', async () => {
  const engine = createEngine({name: 'app', packDir: path.join(tmp, 'pack')});
  await assert.rejects(
    engine.ask({id: 'clip-01', label: 'clip 1', parts: parts(), replyFile: path.join(tmp, 'replies', 'clip-01.txt')}),
    (e) => {
      assert.ok(e instanceof PendingReply);
      const pack = fs.readFileSync(e.packFile, 'utf8');
      assert.match(pack, /c\.mp4/);
      assert.match(pack, /Describe it\./);
      assert.match(pack, /clip-01\.txt/);
      return true;
    },
  );
});

test('helpers: reply text, retry delay, scrub, inline size limit', () => {
  assert.equal(replyText(okReply), 'hello');
  assert.equal(replyText({steps: []}), '');
  assert.equal(retryDelaySeconds(new Headers({'retry-after': '9'}), ''), 9);
  assert.equal(retryDelaySeconds(new Headers(), '{"retryDelay": "3.5s"}'), 3.5);
  assert.equal(retryDelaySeconds(new Headers(), 'Please retry in 12s.'), 12);
  assert.equal(scrub(`a ${KEY} b`, KEY), 'a [key removed] b');
  assert.equal(scrub(`x AIza${'b'.repeat(30)} y`), 'x [key removed] y');
  assert.equal(scrub(`x sk-FAKEKEY123456 y`), 'x [key removed] y');
  const big = path.join(tmp, 'big.mp4');
  fs.closeSync(fs.openSync(big, 'w'));
  fs.truncateSync(big, 96 * 1024 * 1024);
  assert.throws(() => buildApiBody('m', [{type: 'video', path: big}, {type: 'text', text: 't'}]), /100 MB/);
});
