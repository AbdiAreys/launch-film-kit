// A small Chrome DevTools Protocol client over Node's built-in WebSocket. It starts the headless browser that
// the films are drawn with, always with a fresh temporary profile, and removes the profile when it closes.
import {spawn, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {ensureBrowser} from '@remotion/renderer';
import {browserOptions} from '../cli/lib.mjs';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Resolves with whatever `check()` returns as soon as it is truthy, or rejects after `ms`. */
export const poll = async (check, ms, message) => {
  const end = Date.now() + ms;
  for (;;) {
    const value = await check();
    if (value) return value;
    if (Date.now() >= end) throw new Error(message);
    await delay(50);
  }
};

class CdpClient {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    this.closed = false;
    ws.addEventListener('message', (event) => {
      const raw = typeof event.data === 'string' ? event.data : Buffer.from(event.data).toString('utf8');
      let msg;
      try {
        msg = JSON.parse(raw);
      } catch {
        return;
      }
      if (msg.id) {
        const job = this.pending.get(msg.id);
        if (!job) return;
        this.pending.delete(msg.id);
        clearTimeout(job.timer);
        if (msg.error) job.reject(new Error(msg.error.message || 'The browser refused the request.'));
        else job.resolve(msg.result ?? {});
        return;
      }
      for (const fn of this.listeners.get(`${msg.sessionId ?? ''}|${msg.method}`) ?? []) fn(msg.params ?? {});
    });
    ws.addEventListener('close', () => {
      this.closed = true;
      for (const job of this.pending.values()) {
        clearTimeout(job.timer);
        job.reject(new Error('The browser connection closed.'));
      }
      this.pending.clear();
    });
    ws.addEventListener('error', () => {
      for (const job of this.pending.values()) {
        clearTimeout(job.timer);
        job.reject(new Error('The browser connection failed.'));
      }
      this.pending.clear();
    });
  }

  static connect(url) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(url);
      const timer = setTimeout(() => reject(new Error('The browser took too long to answer.')), 15000);
      ws.addEventListener('open', () => {
        clearTimeout(timer);
        resolve(new CdpClient(ws));
      });
      ws.addEventListener('error', () => {
        clearTimeout(timer);
        reject(new Error('Could not connect to the browser.'));
      });
    });
  }

  on(sessionId, method, fn) {
    const key = `${sessionId ?? ''}|${method}`;
    const list = this.listeners.get(key) ?? [];
    list.push(fn);
    this.listeners.set(key, list);
    return () => {
      const now = (this.listeners.get(key) ?? []).filter((x) => x !== fn);
      if (now.length) this.listeners.set(key, now);
      else this.listeners.delete(key);
    };
  }

  waitFor(sessionId, method, timeout = 30000, message = `The browser did not send ${method}.`) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        off();
        reject(new Error(message));
      }, timeout);
      const off = this.on(sessionId, method, (params) => {
        clearTimeout(timer);
        off();
        resolve(params);
      });
    });
  }

  send(method, params = {}, sessionId, timeout = 60000) {
    if (this.closed) return Promise.reject(new Error('The browser connection closed.'));
    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`The browser did not answer ${method}.`));
      }, timeout);
      this.pending.set(id, {resolve, reject, timer});
      const message = {id, method, params};
      if (sessionId) message.sessionId = sessionId;
      this.ws.send(JSON.stringify(message));
    });
  }

  dispose() {
    try {
      this.ws.close();
    } catch {
      // already closed
    }
  }
}

/** One attached page. Methods talk to that page only. */
export class Page {
  constructor(client, sessionId) {
    this.client = client;
    this.sessionId = sessionId;
  }

  send(method, params = {}, timeout) {
    return this.client.send(method, params, this.sessionId, timeout);
  }

  on(method, fn) {
    return this.client.on(this.sessionId, method, fn);
  }

  waitFor(method, timeout, message) {
    return this.client.waitFor(this.sessionId, method, timeout, message);
  }

  /** Runs JS in the page and returns its value. Expected page errors become plain messages. */
  async evaluate(expression, {awaitPromise = false} = {}) {
    const r = await this.send('Runtime.evaluate', {expression, awaitPromise, returnByValue: true});
    if (r.exceptionDetails) {
      const text = r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'Page script failed.';
      throw new Error(String(text).split('\n')[0]);
    }
    return r.result?.value;
  }
}

const waitForEndpoint = (proc, timeout = 30000) =>
  new Promise((resolve, reject) => {
    let output = '';
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error(`The browser did not start. ${output.trim().split('\n').slice(-1)[0] || ''}`.trim()));
    }, timeout);
    const cleanup = () => {
      clearTimeout(timer);
      proc.stderr?.off('data', onData);
      proc.stdout?.off('data', onData);
      proc.off('exit', onExit);
      proc.off('error', onError);
    };
    const onData = (chunk) => {
      output += chunk.toString('utf8');
      const match = output.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) {
        cleanup();
        resolve(match[1]);
      }
    };
    const onExit = (code) => {
      cleanup();
      reject(
        new Error(
          `The browser closed as soon as it started (code ${code}).` +
            (process.platform === 'linux'
              ? ' On Ubuntu 24 and later, AppArmor may block the sandbox: see docs/01-intake.md, "Capture on Linux".'
              : ''),
        ),
      );
    };
    const onError = (error) => {
      cleanup();
      reject(new Error(`Could not start the browser: ${error.message}`));
    };
    proc.stderr?.on('data', onData);
    proc.stdout?.on('data', onData);
    proc.once('exit', onExit);
    proc.once('error', onError);
  });

// a cloud machine may reach the internet only through one
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;

const browserArgs = (profileDir, width, height, scale, headless) => [
  ...(headless ? [`--headless=${headless}`] : []),
  // This browser opens pages from the internet, so the sandbox stays on. Chrome refuses to start with it only as
  // root on Linux (a container), which is the one place it is turned off.
  ...(process.platform === 'linux' && process.getuid?.() === 0 ? ['--no-sandbox', '--disable-setuid-sandbox'] : []),
  '--disable-dev-shm-usage',
  '--disable-background-networking',
  '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding',
  '--disable-backgrounding-occluded-windows',
  '--disable-extensions',
  '--disable-gpu',
  '--run-all-compositor-stages-before-draw',
  '--disable-sync',
  '--disable-popup-blocking',
  '--disable-hang-monitor',
  '--no-first-run',
  '--no-default-browser-check',
  proxy ? `--proxy-server=${proxy}` : '--no-proxy-server',
  '--mute-audio',
  '--hide-scrollbars',
  '--force-color-profile=srgb',
  '--font-render-hinting=none',
  '--password-store=basic',
  '--use-mock-keychain',
  '--disable-component-update',
  '--allow-pre-commit-input',
  `--force-device-scale-factor=${scale}`,
  `--window-size=${Math.round(width)},${Math.round(height)}`,
  '--remote-debugging-port=0',
  `--user-data-dir=${profileDir}`,
  'about:blank',
];

/**
 * Opens a headless browser with a fresh temporary profile and a page set to width x height at deviceScaleFactor.
 * `close()` is idempotent and always deletes the profile.
 */
export const launchBrowser = async ({width = 1600, height = 900, scale = 1, headless = true} = {}) => {
  const {browserExecutable = null, chromeMode = 'headless-shell'} = browserOptions();
  let status;
  try {
    status = await ensureBrowser({browserExecutable, chromeMode, logLevel: 'error'});
  } catch (e) {
    throw new Error(`Remotion's browser is not ready: ${String(e.message).split('\n')[0]}`);
  }
  if (!status?.path || status.type === 'no-browser') throw new Error("Remotion's browser is not installed. Run: npm run doctor");
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-capture-'));
  const proc = spawn(status.path, browserArgs(profileDir, width, height, scale, headless && (browserExecutable ? 'new' : 'old')), {stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true});
  let client = null;
  let closed = false;
  const cleanup = async () => {
    if (closed) return;
    closed = true;
    if (client) {
      try {
        await Promise.race([client.send('Browser.close', {}, undefined, 2000), delay(1500)]);
      } catch {
        // the browser may already be gone
      }
      client.dispose();
    }
    if (proc.exitCode === null) {
      await Promise.race([new Promise((resolve) => proc.once('exit', resolve)), delay(500)]);
      if (proc.exitCode === null) {
        try {
          proc.kill();
        } catch {
          // already dead
        }
        if (process.platform === 'win32') {
          try {
            spawnSync('taskkill', ['/pid', String(proc.pid), '/T', '/F'], {stdio: 'ignore', windowsHide: true});
          } catch {
            // nothing else to try
          }
        }
      }
    }
    await delay(100);
    try {
      fs.rmSync(profileDir, {recursive: true, force: true, maxRetries: 8, retryDelay: 150});
    } catch {
      // a fresh temp folder left behind by a locked file is harmless
    }
  };
  try {
    const endpoint = await waitForEndpoint(proc);
    client = await CdpClient.connect(endpoint);
    const {targetId} = await client.send('Target.createTarget', {url: 'about:blank'});
    if (!targetId) throw new Error('The browser did not open a page.');
    const {sessionId} = await client.send('Target.attachToTarget', {targetId, flatten: true});
    if (!sessionId) throw new Error('The browser did not attach to the page.');
    await client.send('Target.activateTarget', {targetId});
    const page = new Page(client, sessionId);
    await page.send('Page.enable');
    await page.send('Runtime.enable');
    await page.send('Network.enable');
    await page.send('Emulation.setDeviceMetricsOverride', {
      width: Math.round(width),
      height: Math.round(height),
      deviceScaleFactor: scale,
      mobile: false,
      screenWidth: Math.round(width),
      screenHeight: Math.round(height),
    });
    return {page, client, close: cleanup, profileDir, proc, executablePath: status.path};
  } catch (e) {
    await cleanup();
    throw e;
  }
};
