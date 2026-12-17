// `npm run capture -- play`: records an interaction script frame by frame. Virtual time gives every frame an exact
// budget, and --realtime falls back to the screencast API for pages that virtual time breaks.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {ROOT} from '../cli/lib.mjs';
import {launchBrowser, poll} from './cdp.mjs';
import {navigate} from './page.mjs';
import {writeCaptureEntry} from './store.mjs';
import {buildTimeline, parseScript, timelineJson} from './timeline.mjs';
import {encodeFrames, probeVideo} from './video.mjs';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Runs in the page. Resolves the centre of each selector in viewport CSS pixels.
function measureTargets(selectors) {
  const out = {};
  for (const selector of selectors) {
    try {
      const el = document.querySelector(selector);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 && r.height <= 0) continue;
      out[selector] = {x: r.left + r.width / 2, y: r.top + r.height / 2};
    } catch (e) {
      out[selector] = {error: `That CSS selector is not valid: ${e.message}`};
    }
  }
  return out;
}

function passwordGuard() {
  const el = document.activeElement;
  if (!el) return null;
  const ac = ((el.getAttribute && el.getAttribute('autocomplete')) || '').toLowerCase();
  if ((el.tagName === 'INPUT' && el.type === 'password') || /current-password|new-password/.test(ac)) {
    return 'Refusing to type into a password field. Use invented data on screen.';
  }
  return null;
}

function paymentClickGuard(selector) {
  const payWord = /\b(pay|payment|checkout|check out|purchase|buy now|place order|pay now|billing|card number)\b/i;
  const fields = (root) =>
    Array.from(root.querySelectorAll('input,select,textarea')).some((el) => {
      const ac = (el.getAttribute('autocomplete') || '').toLowerCase();
      const name = ((el.getAttribute('name') || '') + ' ' + (el.id || '')).toLowerCase();
      return ac.startsWith('cc-') || /(^|[^a-z])(card|cvv|cvc|ccnum|cc_num|creditcard|credit_card|expir|iban|payment)([^a-z]|$)/.test(name);
    });
  let el;
  try {
    el = document.querySelector(selector);
  } catch {
    return null;
  }
  if (!el) return null;
  const hit = el.closest('button,[role="button"],input[type="submit"],input[type="button"],a[href]') || el;
  const label = String(hit.innerText || hit.value || hit.getAttribute('aria-label') || '').trim();
  const isSubmit = hit.matches('button,input[type="submit"],input[type="button"],[role="button"],a[href]');
  const form = el.closest('form');
  if (form && isSubmit && (fields(form) || payWord.test(form.innerText || '')) && (fields(form) || payWord.test(label))) {
    return 'Refusing to submit a payment form. Use invented data and a test account.';
  }
  if (isSubmit && payWord.test(label)) {
    return 'Refusing to click a payment or checkout control. Use invented data and a test account.';
  }
  return null;
}

function paymentKeyGuard() {
  const payWord = /\b(pay|payment|checkout|check out|purchase|buy now|place order|pay now|billing|card number)\b/i;
  const fields = (root) =>
    Array.from(root.querySelectorAll('input,select,textarea')).some((el) => {
      const ac = (el.getAttribute('autocomplete') || '').toLowerCase();
      const name = ((el.getAttribute('name') || '') + ' ' + (el.id || '')).toLowerCase();
      return ac.startsWith('cc-') || /(^|[^a-z])(card|cvv|cvc|ccnum|cc_num|creditcard|credit_card|expir|iban|payment)([^a-z]|$)/.test(name);
    });
  const el = document.activeElement;
  if (!el) return null;
  const form = el.closest && el.closest('form');
  if (!form) return null;
  if (fields(form) || payWord.test(form.innerText || '')) {
    return 'Refusing to submit a payment form. Use invented data and a test account.';
  }
  return null;
}

const SPECIAL_KEYS = {
  Enter: {code: 'Enter', vk: 13, text: '\r'},
  Tab: {code: 'Tab', vk: 9},
  Escape: {code: 'Escape', vk: 27},
  Backspace: {code: 'Backspace', vk: 8},
  Delete: {code: 'Delete', vk: 46},
  ArrowLeft: {code: 'ArrowLeft', vk: 37},
  ArrowUp: {code: 'ArrowUp', vk: 38},
  ArrowRight: {code: 'ArrowRight', vk: 39},
  ArrowDown: {code: 'ArrowDown', vk: 40},
  Home: {code: 'Home', vk: 36},
  End: {code: 'End', vk: 35},
  ' ': {code: 'Space', vk: 32, text: ' '},
};

const pressKey = async (page, key) => {
  const special = SPECIAL_KEYS[key];
  let info = special;
  if (!info) {
    const isLetter = /^[a-zA-Z]$/.test(key);
    const isDigit = /^[0-9]$/.test(key);
    info = {code: isLetter ? `Key${key.toUpperCase()}` : isDigit ? `Digit${key}` : '', text: key};
  }
  const base = {key, code: info.code || '', windowsVirtualKeyCode: info.vk, nativeVirtualKeyCode: info.vk};
  if (info.text !== undefined) {
    await page.send('Input.dispatchKeyEvent', {type: 'keyDown', ...base, text: info.text, unmodifiedText: info.text});
  } else {
    await page.send('Input.dispatchKeyEvent', {type: 'rawKeyDown', ...base});
  }
  await page.send('Input.dispatchKeyEvent', {type: 'keyUp', ...base});
};

const mouseMove = (page, x, y) => page.send('Input.dispatchMouseEvent', {type: 'mouseMoved', x, y, button: 'none', buttons: 0});

// Runs in the page. Virtual time pauses the compositor that applies wheel input, so scrolling sets scrollTop or
// scrollBy directly on the nearest scrollable thing under the pointer.
function scrollAt(x, y, deltaY) {
  let node = document.elementFromPoint(x, y);
  while (node && node !== document.documentElement) {
    const cs = getComputedStyle(node);
    if (/(auto|scroll|overlay)/.test(cs.overflowY) && node.scrollHeight > node.clientHeight + 1) {
      const before = node.scrollTop;
      node.scrollTop = before + deltaY;
      if (node.scrollTop !== before) return true;
    }
    node = node.parentElement;
  }
  window.scrollBy(0, deltaY);
  return true;
}

const waitForSelector = async (page, selector, virtual) => {
  if (virtual) await page.send('Emulation.setVirtualTimePolicy', {policy: 'advance'}).catch(() => {});
  try {
    await poll(
      async () => {
        try {
          return await page.evaluate(`Boolean(document.querySelector(${JSON.stringify(selector)}))`);
        } catch {
          return false;
        }
      },
      30000,
      `Timed out after 30 s waiting for "${selector}".`,
    );
  } finally {
    if (virtual) await page.send('Emulation.setVirtualTimePolicy', {policy: 'pause'}).catch(() => {});
  }
};

const runAction = async (action, {page, virtual}) => {
  if (action.type === 'move') {
    await mouseMove(page, action.x, action.y);
  } else if (action.type === 'click') {
    const guard = await page.evaluate(`(${paymentClickGuard.toString()})(${JSON.stringify(action.selector)})`);
    if (guard) throw new Error(guard);
    await mouseMove(page, action.x, action.y);
    await page.send('Input.dispatchMouseEvent', {type: 'mousePressed', x: action.x, y: action.y, button: 'left', buttons: 1, clickCount: 1});
    await page.send('Input.dispatchMouseEvent', {type: 'mouseReleased', x: action.x, y: action.y, button: 'left', buttons: 0, clickCount: 1});
  } else if (action.type === 'type') {
    if (action.index === 0) {
      const guard = await page.evaluate(`(${passwordGuard.toString()})()`);
      if (guard) throw new Error(guard);
    }
    await pressKey(page, action.char);
  } else if (action.type === 'key') {
    if (action.key === 'Enter') {
      const guard = await page.evaluate(`(${paymentKeyGuard.toString()})()`);
      if (guard) throw new Error(guard);
    }
    await pressKey(page, action.key);
  } else if (action.type === 'scroll') {
    if (virtual) await page.evaluate(`(${scrollAt.toString()})(${action.x},${action.y},${action.deltaY})`);
    else await page.send('Input.dispatchMouseEvent', {type: 'mouseWheel', x: action.x, y: action.y, button: 'none', buttons: 0, deltaX: 0, deltaY: action.deltaY});
  } else if (action.type === 'waitFor') {
    await waitForSelector(page, action.selector, virtual);
  }
};

const capturePng = async (page) => {
  const {data} = await page.send('Page.captureScreenshot', {format: 'png', fromSurface: true, optimizeForSpeed: true}, 60000);
  return Buffer.from(data, 'base64');
};

const advanceVirtualTime = async (page, budget) => {
  const expired = page.waitFor('Emulation.virtualTimeBudgetExpired', 15000, 'Virtual time stopped answering. Try --realtime.');
  await page.send('Emulation.setVirtualTimePolicy', {policy: 'advance', budget, maxVirtualTimeTaskStarvationCount: 10000});
  await expired;
};

const recordVirtual = async (page, timeline, framesDir) => {
  try {
    await page.send('Emulation.setVirtualTimePolicy', {policy: 'pause'});
  } catch (e) {
    throw new Error(`Virtual time did not start: ${String(e.message).split('\n')[0]}. Try --realtime.`);
  }
  const budget = 1000 / timeline.fps;
  for (let f = 0; f < timeline.frames; f++) {
    for (const action of timeline.actions[f] ?? []) await runAction(action, {page, virtual: true});
    await advanceVirtualTime(page, budget);
    const png = await capturePng(page);
    fs.writeFileSync(path.join(framesDir, `${String(f).padStart(5, '0')}.png`), png);
  }
  for (let f = timeline.frames; f < timeline.actions.length; f++) {
    for (const action of timeline.actions[f] ?? []) await runAction(action, {page, virtual: true});
  }
};

const recordRealtime = async (page, timeline, framesDir) => {
  let latest = null;
  const off = page.on('Page.screencastFrame', (event) => {
    latest = event.data;
    page.send('Page.screencastFrameAck', {sessionId: event.sessionId}).catch(() => {});
  });
  await page.send('Page.startScreencast', {
    format: 'png',
    everyNthFrame: 1,
    maxWidth: Math.round(timeline.width * timeline.scale),
    maxHeight: Math.round(timeline.height * timeline.scale),
  });
  const frameMs = 1000 / timeline.fps;
  const started = Date.now();
  try {
    for (let f = 0; f < timeline.frames; f++) {
      for (const action of timeline.actions[f] ?? []) await runAction(action, {page, virtual: false});
      const wait = started + (f + 1) * frameMs - Date.now();
      if (wait > 0) await delay(wait);
      await poll(() => latest, 4000, 'The screencast did not send a frame. Try again without --realtime.');
      fs.writeFileSync(path.join(framesDir, `${String(f).padStart(5, '0')}.png`), Buffer.from(latest, 'base64'));
    }
    for (let f = timeline.frames; f < timeline.actions.length; f++) {
      for (const action of timeline.actions[f] ?? []) await runAction(action, {page, virtual: false});
    }
  } finally {
    off();
    await page.send('Page.stopScreencast').catch(() => {});
  }
};

export const runPlay = async ({scriptPath, film, root = ROOT, realtime = false}) => {
  let text;
  try {
    text = fs.readFileSync(scriptPath, 'utf8');
  } catch {
    throw new Error(`Could not read the script: ${scriptPath}`);
  }
  const script = parseScript(text);
  const outDir = path.join(root, 'public', film, 'captures');
  fs.mkdirSync(outDir, {recursive: true});
  const mp4File = path.join(outDir, `${script.name}.mp4`);
  const jsonFile = path.join(outDir, `${script.name}.json`);
  const framesDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-capture-frames-'));
  const browser = await launchBrowser({width: script.size[0], height: script.size[1], scale: script.scale, headless: true});
  try {
    await navigate(browser.page, script.url);
    const selectors = [...new Set(script.steps.flatMap((s) => (s.move ? [s.move] : s.click ? [s.click] : [])))];
    const targets = selectors.length ? await browser.page.evaluate(`(${measureTargets.toString()})(${JSON.stringify(selectors)})`) : {};
    for (const value of Object.values(targets)) {
      if (value && value.error) throw new Error(value.error);
    }
    const timeline = buildTimeline(script, targets);
    if (realtime) await recordRealtime(browser.page, timeline, framesDir);
    else await recordVirtual(browser.page, timeline, framesDir);
    encodeFrames(framesDir, timeline.fps, mp4File);
    const video = probeVideo(mp4File);
    const json = timelineJson(timeline);
    fs.writeFileSync(jsonFile, JSON.stringify(json, null, 2) + '\n');
    const entry = writeCaptureEntry(
      film,
      script.name,
      {
        file: `${film}/captures/${script.name}.mp4`,
        kind: 'play',
        width: video.width,
        height: video.height,
        fps: video.fps,
        frames: video.frames,
        duration: video.duration,
        json: `${film}/captures/${script.name}.json`,
      },
      root,
    );
    return {mp4File, jsonFile, timeline: json, video, entry};
  } finally {
    await browser.close();
    try {
      fs.rmSync(framesDir, {recursive: true, force: true, maxRetries: 4, retryDelay: 100});
    } catch {
      // temp frames left behind are harmless
    }
  }
};
